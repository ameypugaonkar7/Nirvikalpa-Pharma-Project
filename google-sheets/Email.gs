const BRAND = {
  name: 'Nirvikalpa Pharmachem Pvt. Ltd.',
  color: '#075888',
  website: '',               // e.g. 'https://yourdomain.com'
  email: 'info@nirvikalpharmachem.com',
  phone: '+91 89991 44379  |  +91 91585 00050',
  address: 'B-63, MIDC Paithan\nChhatrapati Sambhajinagar, Maharashtra\nIndia - 421148'
};

function escapeHtml_(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function multiline_(value) {
  return escapeHtml_(value).replace(/\r?\n/g, '<br>');
}

function logoBlob_() {
  try {
    // Set LOGO_FILE_ID to the Google Drive file ID for the email logo image.
    const id = PropertiesService.getScriptProperties().getProperty('LOGO_FILE_ID');
    return id ? DriveApp.getFileById(id).getBlob() : null;
  } catch (err) {
    console.error('Logo not loaded: ' + err);
    return null;
  }
}

function layout_(heading, bodyHtml, hasLogo) {
  const contact = [
    BRAND.address && multiline_(BRAND.address),
    BRAND.phone && 'Phone: ' + escapeHtml_(BRAND.phone),
    BRAND.email && 'Email: ' + escapeHtml_(BRAND.email),
    BRAND.website && escapeHtml_(BRAND.website)
  ].filter(Boolean).join('<br>');

  return `
<div style="background:#f3f5f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0"
         style="max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e3e7ea;">
    <tr><td style="background:${BRAND.color};padding:20px 28px;color:#ffffff;">
      <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:.85;">${escapeHtml_(BRAND.name)}</div>
      <div style="font-size:20px;font-weight:bold;margin-top:4px;">${escapeHtml_(heading)}</div>
    </td></tr>
    <tr><td style="padding:28px;font-size:14px;line-height:1.6;color:#222222;">
      ${bodyHtml}
    </td></tr>
    <tr><td style="padding:20px 28px;border-top:1px solid #e3e7ea;background:#fafbfc;font-size:12px;line-height:1.6;color:#666666;">
      <strong style="color:#222222;font-size:13px;">${escapeHtml_(BRAND.name)}</strong><br>
      ${contact}
      ${hasLogo ? '<div style="margin-top:16px;padding-top:14px;border-top:1px solid #e3e7ea;"><img src="cid:logo" alt="' + escapeHtml_(BRAND.name) + '" width="170" style="display:block;width:170px;max-width:100%;height:auto;border:0;"></div>' : ''}
    </td></tr>
  </table>
</div>`;
}

function detailRow_(label, valueHtml) {
  return `<tr>
    <td style="padding:8px 12px;width:120px;color:#666666;border-bottom:1px solid #eef0f2;vertical-align:top;">${label}</td>
    <td style="padding:8px 12px;color:#222222;border-bottom:1px solid #eef0f2;">${valueHtml}</td>
  </tr>`;
}

function messageBox_(message) {
  return `<div style="background:#f6f8f9;border-left:4px solid ${BRAND.color};padding:12px 16px;margin:8px 0 0;">${multiline_(message || 'No message provided')}</div>`;
}

function brandSignOff_() {
  return [BRAND.name, BRAND.address, BRAND.phone, BRAND.email, BRAND.website].filter(Boolean).join('\n');
}

// ---------- Email to the visitor ----------
function buildVisitorEmail_(enquiry, productName, reference) {
  const logo = logoBlob_();

  const html = layout_('We have received your enquiry', `
    <p style="margin:0 0 14px;">Dear ${escapeHtml_(enquiry.name)},</p>
    <p style="margin:0 0 14px;">Thank you for contacting ${escapeHtml_(BRAND.name)}. Our team will review your enquiry and get back to you shortly.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eef0f2;border-radius:6px;margin:18px 0;">
      ${detailRow_('Reference', '<span style="font-family:Consolas,monospace;font-size:12px;">' + escapeHtml_(reference) + '</span>')}
      ${detailRow_('Product', escapeHtml_(productName))}
    </table>
    <div style="font-weight:bold;margin-top:18px;">Your message</div>
    ${messageBox_(enquiry.message)}
    <p style="margin:22px 0 0;">Regards,<br><strong>${escapeHtml_(BRAND.name)}</strong></p>
    <p style="margin:18px 0 0;font-size:12px;color:#888888;">If you did not submit this enquiry, you can ignore this email.</p>
  `, !!logo);

  const text = [
    `Dear ${enquiry.name},`, '',
    `Thank you for contacting ${BRAND.name}. Our team will review your enquiry and get back to you shortly.`, '',
    `Reference: ${reference}`,
    `Product: ${productName}`, '',
    'Your message:', enquiry.message || 'No message provided', '',
    'Regards,', brandSignOff_(), '',
    'If you did not submit this enquiry, you can ignore this email.'
  ].join('\n');

  return {
    subject: `${BRAND.name} enquiry received`,
    body: text,
    htmlBody: html,
    ...(logo ? { inlineImages: { logo } } : {})
  };
}

// ---------- Email to the admin ----------
function buildAdminEmail_(enquiry, productName, reference) {
  const logo = logoBlob_();
  const received = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a') + ' IST';
  const mailto = 'mailto:' + encodeURIComponent(enquiry.email) +
    '?subject=' + encodeURIComponent('Re: Your enquiry to ' + BRAND.name);

  const html = layout_('New website enquiry', `
    <p style="margin:0 0 14px;">A new enquiry was submitted on the website.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eef0f2;border-radius:6px;">
      ${detailRow_('Name', '<strong>' + escapeHtml_(enquiry.name) + '</strong>')}
      ${detailRow_('Email', '<a href="' + mailto + '" style="color:' + BRAND.color + ';">' + escapeHtml_(enquiry.email) + '</a>')}
      ${detailRow_('Phone', enquiry.phone ? escapeHtml_(enquiry.phone) : '<span style="color:#999999;">Not provided</span>')}
      ${detailRow_('Company', enquiry.company ? escapeHtml_(enquiry.company) : '<span style="color:#999999;">Not provided</span>')}
      ${detailRow_('Product', escapeHtml_(productName))}
      ${detailRow_('Received', escapeHtml_(received))}
      ${detailRow_('Reference', '<span style="font-family:Consolas,monospace;font-size:12px;">' + escapeHtml_(reference) + '</span>')}
    </table>
    <div style="font-weight:bold;margin-top:20px;">Message</div>
    ${messageBox_(enquiry.message)}
    <p style="margin:24px 0 0;">
      <a href="${mailto}" style="display:inline-block;background:${BRAND.color};color:#ffffff;text-decoration:none;padding:10px 22px;border-radius:5px;font-weight:bold;">Reply to ${escapeHtml_(enquiry.name)}</a>
    </p>
    <p style="margin:16px 0 0;font-size:12px;color:#888888;">You can also press Reply in your mail app. It goes to the customer.</p>
  `, !!logo);

  const text = [
    'New website enquiry', '',
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone || 'Not provided'}`,
    `Company: ${enquiry.company || 'Not provided'}`,
    `Product: ${productName}`,
    `Received: ${received}`,
    `Reference: ${reference}`, '',
    'Message:', enquiry.message || 'No message provided', '',
    brandSignOff_()
  ].join('\n');

  return {
    subject: `New enquiry: ${productName} from ${enquiry.name}`,
    body: text,
    htmlBody: html,
    ...(logo ? { inlineImages: { logo } } : {})
  };
}

// Run from the editor: sends both sample emails to the address below.
function testEmails() {
  const to = 'ameypugaonkar96@gmail.com';
  const enquiry = {
    name: 'Test User', email: to, company: 'ABC Pharma', phone: '+91 98765 43210',
    message: 'Please share the price and COA for Kojic Acid Dipalmitate.\nRequired quantity: 25 kg.'
  };
  const ref = '3f2b8c14-9a6d-4e57-b1c2-8d4f6a7e9b10';
  MailApp.sendEmail({ to, name: BRAND.name, ...buildVisitorEmail_(enquiry, 'Kojic Acid Dipalmitate', ref) });
  MailApp.sendEmail({ to, name: BRAND.name, ...buildAdminEmail_(enquiry, 'Kojic Acid Dipalmitate', ref) });
}
