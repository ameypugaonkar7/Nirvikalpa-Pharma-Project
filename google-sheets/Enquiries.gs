
/**
 * Record website enquiry, prevent duplicates,
 * apply rate limits and send notification emails.
 */
function record_(book, enquiry, { admin, companyReplyTo } = {}) {
  const lock = LockService.getScriptLock();

  if (!lock.tryLock(3000)) {
    return { ok: false, code: 'unavailable' };
  }

  try {
    const sheet = book.getSheetByName('Enquiries');

    if (!sheet) {
      return { ok: false, code: 'sheet_not_found' };
    }

    const last = sheet.getLastRow();
    const reference = enquiry.requestId;

    if (!reference || !enquiry.email) {
      return { ok: false, code: 'invalid_enquiry' };
    }

    // Generate enquiry fingerprint
    const fingerprint = Utilities.base64EncodeWebSafe(
      digest_(JSON.stringify(enquiry))
    );

    // Check duplicate request ID
    const match = last < 2
      ? null
      : sheet.getRange(2, 2, last - 1, 1)
          .createTextFinder(reference)
          .matchEntireCell(true)
          .matchCase(true)
          .findNext();

    if (match) {
      const [existing, , visitorStatus] =
        sheet.getRange(match.getRow(), 10, 1, 3)
          .getDisplayValues()[0];

      return existing === fingerprint
        ? {
            ok: true,
            reference,
            confirmationSent: visitorStatus === 'sent'
          }
        : {
            ok: false,
            code: 'conflict'
          };
    }

    // Validate product
    const product = enquiry.productId
      ? products_(book).find(
          row => row.id === enquiry.productId
        )
      : null;

    if (enquiry.productId && !product) {
      return { ok: false, code: 'unknown_product' };
    }

    // Apply rate limits
    if (!withinLimits_(
      sheet,
      last,
      enquiry.email,
      Date.now()
    )) {
      return { ok: false, code: 'limit' };
    }

    const name = product?.name || 'General enquiry';
    const row = last + 1;

    // Ensure sufficient rows
    if (row > sheet.getMaxRows()) {
      sheet.insertRowsAfter(sheet.getMaxRows(), 100);
    }

    const {
      email,
      company,
      phone,
      productId,
      message
    } = enquiry;

    // Prepare spreadsheet data
    const cells = [
      new Date(),
      reference,
      enquiry.name,
      email,
      company || '',
      phone || '',
      productId || '',
      name,
      message || '',
      fingerprint,
      admin ? 'pending' : 'not configured',
      'pending'
    ];

    // Store enquiry
    sheet.getRange(row, 2, 1, cells.length - 1)
      .setNumberFormat('@');

    sheet.getRange(row, 1, 1, cells.length)
      .setValues([
        cells.map(cell =>
          typeof cell === 'string'
            ? asText_(cell)
            : cell
        )
      ]);

    // Save enquiry before sending emails
    SpreadsheetApp.flush();

    // --------------------------------
    // Admin notification email
    // --------------------------------

    const adminBody = [
      `Reference: ${reference}`,
      `Name: ${enquiry.name}`,
      `Email: ${email}`,
      `Company: ${company || 'Not provided'}`,
      `Phone: ${phone || 'Not provided'}`,
      `Product: ${name}`,
      '',
      'Message:',
      message || 'No message provided'
    ].join('\n');

    if (admin) {
      sendAndTrack_(
        sheet.getRange(row, 11),
        {
          to: admin,
          replyTo: email,
          subject: `New website enquiry (${reference})`,
          body: adminBody
        }
      );
    }

    // --------------------------------
    // Visitor confirmation email
    // --------------------------------

    const confirmationSent = sendAndTrack_(
      sheet.getRange(row, 12),
      {
        to: email,

        ...(companyReplyTo
          ? { replyTo: companyReplyTo }
          : {}),

        subject: 'Nirvikalpa Pharmachem enquiry received',

        body: `Thank you for contacting Nirvikalpa Pharmachem.

We have received your enquiry and our team will review it.

Reference: ${reference}

If you did not submit an enquiry, you can ignore this email.`
      }
    );

    return {
      ok: true,
      reference,
      confirmationSent
    };

  } catch (error) {
    console.error('Record enquiry error:', error);

    return {
      ok: false,
      code: 'internal_error'
    };

  } finally {
    try {
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
  }
}


/**
 * Rate limiting
 *
 * Maximum:
 * 40 enquiries per day
 * 12 enquiries per hour
 * 3 enquiries per email per day
 */
function withinLimits_(sheet, last, email, now) {
  if (last < 2) return true;

  const count = Math.min(last - 1, 250);

  const rows = sheet.getRange(
    last - count + 1,
    1,
    count,
    4
  ).getValues();

  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const normalizedEmail = String(email)
    .replace(/^'/, '')
    .trim()
    .toLowerCase();

  const recent = rows.filter(row => {
    if (!(row[0] instanceof Date)) return false;

    const elapsed = now - row[0].getTime();

    return elapsed >= 0 && elapsed < day;
  });

  const hourlyCount = recent.filter(row =>
    now - row[0].getTime() < hour
  ).length;

  const emailCount = recent.filter(row =>
    String(row[3])
      .replace(/^'/, '')
      .trim()
      .toLowerCase() === normalizedEmail
  ).length;

  return (
    recent.length < 40 &&
    hourlyCount < 12 &&
    emailCount < 3
  );
}


/**
 * Send email and update spreadsheet status.
 */
function sendAndTrack_(cell, mail) {
  let state = 'sent';

  try {
    if (MailApp.getRemainingDailyQuota() < 1) {
      state = 'quota exceeded';
    } else {
      MailApp.sendEmail({
        ...mail,
        name: 'Nirvikalpa Pharmachem'
      });
    }

  } catch (error) {
    state = 'failed';
    console.error('Email sending error:', error);
  }

  try {
    cell.setValue(state);
  } catch (error) {
    console.error('Email status update error:', error);
  }

  return state === 'sent';
}


/**
 * SHA-256 digest helper.
 */
function digest_(value) {
  return Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8
  );
}


/**
 * Protect spreadsheet cells from formula injection.
 */
function asText_(value) {
  const text = String(value);

  return /^[=+\-@\t\r]/.test(text)
    ? "'" + text
    : text;
}
