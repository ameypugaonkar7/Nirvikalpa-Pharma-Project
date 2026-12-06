const PRODUCT_MEDIA = ['imageUrl', 'coaUrl'];
const ENQUIRY_ADMIN_EMAIL_KEY = 'enquiry.adminEmail';
const HEADERS = {
  Content: ['key', 'value'],
  Products: ['id', 'name', 'category', 'published', 'featured', 'specsApproved', 'formula', 'cas',
    'meltingPoint', 'assayLabel', 'assay', 'function', 'advantages', 'applications'],
  Enquiries: ['receivedAt', 'reference', 'name', 'email', 'company', 'phone', 'productId', 'productName',
    'message', 'fingerprint', 'adminEmailStatus', 'visitorEmailStatus'],
  Seed: []
};
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
const FIELD_LENGTHS = { name: 100, email: 254, company: 120, phone: 40, message: 3000, productId: 64 };

// Run in the bound Apps Script editor, not via the web app.
function setupSheets() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open this script from Extensions > Apps Script in the private spreadsheet.');
  for (const [name, columns] of Object.entries(HEADERS)) {
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!columns.length) continue;
    const media = name === 'Products' ? PRODUCT_MEDIA : [];
    const width = columns.length + media.length;
    const maxColumns = sheet.getMaxColumns();
    if (maxColumns < width) sheet.insertColumnsAfter(maxColumns, width - maxColumns);
    const range = sheet.getRange(1, 1, 1, columns.length);
    if (!sheet.getLastRow()) sheet.getRange(1, 1, 1, width).setValues([[...columns, ...media]]);
    if (String(range.getDisplayValues()[0]) !== String(columns)) throw new Error('Unexpected columns in ' + name);
    if (media.length) {
      const mediaRange = sheet.getRange(1, columns.length + 1, 1, media.length);
      const existing = mediaRange.getDisplayValues()[0];
      const occupied = mediaRange.getFormulas()[0];
      if (media.some((key, i) => occupied[i] || (existing[i] ? existing[i] !== key
        : !sheet.getRange(1, columns.length + 1 + i, sheet.getLastRow()).isBlank()))) {
        throw new Error('Move any custom columns after coaUrl before adding the product media columns.');
      }
      mediaRange.setValues([media]);
    }
    sheet.setFrozenRows(1);
  }
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', book.getId());
}

// Paste the seed JSON into Seed!A1 (one cell or multiline in column A); run once to seed enquiry emails and products.
function seedFromSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const content = book.getSheetByName('Content');
  const products = book.getSheetByName('Products');
  if (content.getLastRow() !== 1 || products.getLastRow() !== 1) throw new Error('Seed only into empty Content and Products tabs.');
  const seed = readSeed_(book.getSheetByName('Seed'));
  const emailValue = typeof seed.content?.['contact.emails'] === 'string'
    ? seed.content['contact.emails']
    : '';
  const adminEmail = typeof seed.content?.[ENQUIRY_ADMIN_EMAIL_KEY] === 'string'
    ? seed.content[ENQUIRY_ADMIN_EMAIL_KEY]
    : '';
  const copy = [
    ['contact.emails', asText_(emailValue)],
    [ENQUIRY_ADMIN_EMAIL_KEY, asText_(adminEmail)]
  ];
  const rows = seed.products.map(product => [...HEADERS.Products, ...PRODUCT_MEDIA].map(key =>
    key === 'published' ? true : key === 'specsApproved' ? false : typeof product[key] === 'boolean' ? product
      [key] : asText_(product[key] || '')));
  content.getRange(2, 1, copy.length, 2).setNumberFormat('@').setValues(copy);
  products.getRange(2, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
}

function readSeed_(sheet) {
  const values = sheet.getDataRange().getDisplayValues();
  const source = values.map(row => row.join('\t')).join('\n').trim();
  try {
    const seed = JSON.parse(source);
    if (!seed || !Array.isArray(seed.products)) throw new Error('The JSON must contain a products array.');
    return seed;
  } catch (error) {
    throw new Error('Seed tab must contain the complete valid preview-content.json. Paste it into A1 or as consecutive lines in column A. ' + error.message);
  }
}

function doPost(e) {
  try {
    const body = e?.postData?.contents;
    if (!body || body.length > 24000) return json_({ ok: false, code: 'invalid' });
    const data = JSON.parse(body);
    const props = PropertiesService.getScriptProperties().getProperties();
    if (!secretMatches_(props.SHEETS_SHARED_SECRET, data?.secret)) return json_({ ok: false, code: 'unauthorized' });
    if (!props.SPREADSHEET_ID) return json_({ ok: false, code: 'unavailable' });
    const book = SpreadsheetApp.openById(props.SPREADSHEET_ID);
    if (data.action === 'content') {
      const content = publicContent_(book);
      return json_({ ok: true, content, products: products_(book), enquiriesEnabled: true });
    }
    if (data.action === 'enquiry') {
      const enquiry = normalize_(data.enquiry);
      if (!enquiry) return json_({ ok: false, code: 'invalid' });
      return json_(record_(book, enquiry, enquiryMailSettings_(content_(book))));
    }
    return json_({ ok: false, code: 'unavailable' });
  } catch (err) {
  console.error(err && err.stack ? err.stack : err);
  return json_({ ok: false, code: 'unavailable' });
}
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function digest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8);
}

function secretMatches_(stored, supplied) {
  if (!stored || stored.length < 32 || typeof supplied !== 'string' || supplied.length > 512) return false;
  const a = digest_(stored), b = digest_(supplied);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function rows_(sheet, width, cap) {
  const count = Math.min(sheet.getLastRow() - 1, cap);
  return count > 0 ? sheet.getRange(2, 1, count, width).getDisplayValues() : [];
}

function content_(book) {
  const content = Object.create(null);
  for (const [key, value] of rows_(book.getSheetByName('Content'), 2, 100)) {
    if (key) content[key.trim()] = value.slice(0, 4000);
  }
  return content;
}

function publicContent_(book) {
  const sheet = book.getSheetByName('Content');
  const lastRow = sheet.getLastRow();
  const content = { 'contact.emails': '' };
  if (lastRow < 2) return content;

  const match = sheet.getRange(2, 1, lastRow - 1, 1)
    .createTextFinder('contact.emails')
    .matchEntireCell(true)
    .findNext();
  if (match) {
    content['contact.emails'] = sheet.getRange(match.getRow(), 2)
      .getDisplayValue()
      .slice(0, 4000);
  }
  return content;
}

function enquiryMailSettings_(content) {
  const validAddress = value => value.length <= 254 && EMAIL.test(value);
  const admin = (content[ENQUIRY_ADMIN_EMAIL_KEY] || '').trim();
  const companyReplyTo = (content['contact.emails'] || '').split('\n').map(value => value.trim()).find
    (validAddress);
  return { admin: validAddress(admin) ? admin : '', companyReplyTo };
}

// Run in the editor to check the sheet and mail setup without writing or sending anything.
function checkEnquirySetup() {
  const props = PropertiesService.getScriptProperties().getProperties();
  const checks = { secretConfigured: (props.SHEETS_SHARED_SECRET || '').length >= 32,
    spreadsheetIdConfigured: Boolean(props.SPREADSHEET_ID), contentReadable: false, productsReadable:
    false,
    enquiriesTabPresent: false, adminEmailConfigured: false, companyReplyToConfigured: false,
    mailQuotaAvailable: false };
  let book;
  try { if (checks.spreadsheetIdConfigured) book = SpreadsheetApp.openById(props.SPREADSHEET_ID); } catch
  {/* Unreadable spreadsheet. */}
  if (book) {
    try {
      const settings = enquiryMailSettings_(content_(book));
      checks.contentReadable = true;
      checks.adminEmailConfigured = Boolean(settings.admin);
      checks.companyReplyToConfigured = Boolean(settings.companyReplyTo);
    } catch {/* Unreadable Content tab. */}
    try { checks.productsReadable = Array.isArray(products_(book)); } catch {/* Unreadable Products tab.
    */}
    checks.enquiriesTabPresent = Boolean(book.getSheetByName('Enquiries'));
  }
  try { checks.mailQuotaAvailable = MailApp.getRemainingDailyQuota() > 0; } catch {/* Mail not
  authorized. */}
  console.log(checks);
}

function products_(book) {
  const keys = HEADERS.Products;
  const sheet = book.getSheetByName('Products');
  const mediaCount = Math.min(PRODUCT_MEDIA.length, Math.max(0, sheet.getLastColumn() - keys.length));
  const mediaHeaders = mediaCount ? sheet.getRange(1, keys.length + 1, 1, mediaCount).getDisplayValues()
  [0] : [];
  const seen = new Set();
  return rows_(sheet, keys.length + mediaCount, 200).flatMap(row => {
    const out = Object.fromEntries(keys.map((key, i) => [key, row[i].trim()]));
    out.published = !/^false$/i.test(out.published);
    for (const key of ['featured', 'specsApproved']) out[key] = /^true$/i.test(out[key]);
    if (!out.published || !out.name || out.id.length > 64 || !ID.test(out.id) || seen.has(out.id)) return
    [];
    seen.add(out.id);
    if (!out.specsApproved) for (const key of ['cas', 'meltingPoint', 'assayLabel', 'assay']) delete out
    [key];
    PRODUCT_MEDIA.forEach((key, i) => {
      const value = row[keys.length + i]?.trim();
      if (mediaHeaders[i] === key && value && value.length <= 1024) out[key] = value;
    });
    return [out];
  });
}

function normalize_(input) {
  if (!input || typeof input.requestId !== 'string' || !UUID.test(input.requestId)) return null;
  const data = { requestId: input.requestId };
  for (const [key, max] of Object.entries(FIELD_LENGTHS)) {
    const value = input[key];
    if (typeof value !== 'string' || value.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))
      return null;
    if (key !== 'message' && /[\r\n\t]/.test(value)) return null;
    data[key] = value.trim();
  }
  data.email = data.email.toLowerCase();
  return data.name && data.message && EMAIL.test(data.email) && (!data.productId || ID.test(data.
  productId)) ? data : null;
}

function asText_(value) {
  return /^[\s\uFEFF]*[=+@'\-]/.test(value) ? "'" + value : value;
}

function checkSecret() {
  const s = PropertiesService.getScriptProperties().getProperty('SHEETS_SHARED_SECRET');
  console.log({ exists: s !== null, length: s ? s.length : 0, hasSpacesOrQuotes: /[\s"']/.test(s || '') });
}

function debugEnquiry() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const input = {
    requestId: 'ef4b44f5-1ce8-4e9b-ae6c-aad9aa0f20cb',
    name: 'dskfjs',
    email: 'chinmaypugaonkar@gmail.com',
    company: 'ABC',
    phone: '+91 9307741713',
    productId: 'kojic-acid-dipalmitate',
    message: 'Amey MSG'
  };

  console.log({
    emailAccepted: EMAIL.test(input.email),
    validationPassed: normalize_(input) !== null,
    productFound: products_(book).some(p => p.id === input.productId)
  });
}
