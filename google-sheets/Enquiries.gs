/**
 * Record website enquiry, prevent duplicates,
 * apply rate limits and send notification emails.
 */
function record_(book, enquiry, { admin, companyReplyTo } = {}) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return { ok: false, code: 'unavailable' };

  try {
    const sheet = book.getSheetByName('Enquiries');
    if (!sheet) return { ok: false, code: 'sheet_not_found' };

    const last = sheet.getLastRow();
    const reference = enquiry.requestId;
    if (!reference || !enquiry.email) return { ok: false, code: 'invalid_enquiry' };

    const fingerprint = Utilities.base64EncodeWebSafe(digest_(JSON.stringify(enquiry)));

    // Duplicate request check
    const match = last < 2 ? null : sheet.getRange(2, 2, last - 1, 1)
      .createTextFinder(reference).matchEntireCell(true).matchCase(true).findNext();

    if (match) {
      const [existing, , visitorStatus] = sheet.getRange(match.getRow(), 10, 1, 3).getDisplayValues()[0];
      return existing === fingerprint
        ? { ok: true, reference, confirmationSent: visitorStatus === 'sent' }
        : { ok: false, code: 'conflict' };
    }

    // Product check
    const product = enquiry.productId
      ? products_(book).find(row => row.id === enquiry.productId)
      : null;
    if (enquiry.productId && !product) return { ok: false, code: 'unknown_product' };

    // Rate limits
    if (!withinLimits_(sheet, last, enquiry.email, Date.now())) return { ok: false, code: 'limit' };

    const name = product?.name || 'General enquiry';
    const row = last + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);

    const { email, company, phone, productId, message } = enquiry;

    const cells = [
      new Date(), reference, enquiry.name, email, company || '', phone || '',
      productId || '', name, message || '', fingerprint,
      admin ? 'pending' : 'not configured', 'pending'
    ];

    sheet.getRange(row, 2, 1, cells.length - 1).setNumberFormat('@');
    sheet.getRange(row, 1, 1, cells.length).setValues([
      cells.map(cell => typeof cell === 'string' ? asText_(cell) : cell)
    ]);
    SpreadsheetApp.flush(); // Save the enquiry before sending any email.

    // Admin notification
    if (admin) {
      sendAndTrack_(sheet.getRange(row, 11), {
        to: admin,
        replyTo: email,
        ...buildAdminEmail_(enquiry, name, reference)
      });
    }

    // Visitor confirmation
    const confirmationSent = sendAndTrack_(sheet.getRange(row, 12), {
      to: email,
      ...(companyReplyTo ? { replyTo: companyReplyTo } : {}),
      ...buildVisitorEmail_(enquiry, name, reference)
    });

    return { ok: true, reference, confirmationSent };

  } catch (error) {
    console.error('Record enquiry error:', error && error.stack ? error.stack : error);
    return { ok: false, code: 'internal_error' };
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  }
}

/**
 * Limits: 40 enquiries per day, 12 per hour, 3 per email per day.
 */
function withinLimits_(sheet, last, email, now) {
  if (last < 2) return true;

  const count = Math.min(last - 1, 250);
  const rows = sheet.getRange(last - count + 1, 1, count, 4).getValues();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const clean = v => String(v).replace(/^'/, '').trim().toLowerCase();
  const target = clean(email);

  const recent = rows.filter(row => {
    if (!(row[0] instanceof Date)) return false;
    const elapsed = now - row[0].getTime();
    return elapsed >= 0 && elapsed < day;
  });

  const hourly = recent.filter(row => now - row[0].getTime() < hour).length;
  const sameEmail = recent.filter(row => clean(row[3]) === target).length;

  return recent.length < 40 && hourly < 12 && sameEmail < 3;
}

/**
 * Send an email and record the result in the sheet.
 */
function sendAndTrack_(cell, mail) {
  let state = 'sent';
  try {
    if (MailApp.getRemainingDailyQuota() < 1) {
      state = 'quota exceeded';
    } else {
      MailApp.sendEmail({ ...mail, name: BRAND.name });
    }
  } catch (error) {
    state = 'failed';
    console.error('Email sending error:', error);
  }

  try { cell.setValue(state); }
  catch (error) { console.error('Status update error:', error); }

  return state === 'sent';
}