const { callSheets, config, normalizeEnquiry, reply } = require('../lib/gateway.cjs');

const unavailable = 'We couldn\'t confirm your enquiry. Retry without changing the form, or contact us directly.';

exports.handler = async event => {
  if (event.httpMethod !== 'POST') return reply(405, { message: 'Method not allowed.' }, { Allow: 'POST' });
  const headers = event.headers || {};
  try {
    if (headers.origin !== new URL(event.rawUrl).origin) return reply(403, { message: 'Please send your enquiry from the website.' });
  } catch { return reply(403, { message: 'Please send your enquiry from the website.' }); }
  if (!/^application\/json(?:\s*;|$)/i.test(headers['content-type'] || '')) return reply(415, { message: 'Expected JSON.' });
  if (typeof event.body !== 'string' || event.isBase64Encoded || Buffer.byteLength(event.body) > 20000) return reply(413, { message: 'Enquiry is too long.' });
  let enquiry;
  try { enquiry = normalizeEnquiry(JSON.parse(event.body)); } catch { /* Malformed JSON. */ }
  if (!enquiry) return reply(400, { message: 'Please check your name, email, product selection and message.' });
  const settings = config();
  try {
    if (settings) {
      const result = await callSheets(settings, 'enquiry', enquiry);
      if (result.code === 'unknown_product') return reply(400, { message: 'This product is no longer listed. Reload the page or select General enquiry.' });
      if (result.code === 'limit') return reply(429, { message: 'The enquiry limit has been reached. Please try later or contact us directly.' });
      if (result.code === 'conflict') return reply(409, { message: 'This reference already exists. Reload the page before starting a new enquiry.' });
      if (result.ok === true && result.reference === enquiry.requestId) {
        return reply(200, { ok: true, reference: result.reference, confirmationSent: result.confirmationSent === true });
      }
    }
  } catch { /* Never expose upstream responses or configuration. */ }
  return reply(503, { message: unavailable });
};