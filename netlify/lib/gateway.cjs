const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
const fields = { name: 100, email: 254, company: 120, phone: 40, message: 3000, productId: 64 };

function reply(statusCode, data, headers = {}) {
  return { statusCode, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }, body: JSON.stringify(data) };
}

function config() {
  const secret = process.env.SHEETS_SHARED_SECRET;
  const url = process.env.SHEETS_WEB_APP_URL;
  if (!secret || secret.length < 32 || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url || '')) return null;
  return { url, secret };
}

async function callSheets(settings, action, enquiry) {
  const signal = AbortSignal.timeout(7800);
  let res = await fetch(settings.url, {
    method: 'POST', redirect: 'manual', signal, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: settings.secret, action, enquiry })
  });
  if (res.status === 302 || res.status === 303) {
    const target = new URL(res.headers.get('location'));
    if (target.origin !== 'https://script.googleusercontent.com' || target.pathname !== '/macros/echo') throw new Error('Invalid response redirect');
    res = await fetch(target, { redirect: 'error', signal });
  }
  if (!res.ok) throw new Error('Sheets unavailable');
  return res.json();
}

function driveLinks(value) {
  if (typeof value !== 'string' || value.length > 1024) return null;
  try {
    const url = new URL(value.trim());
    if (url.origin !== 'https://drive.google.com' || url.username || url.password) return null;
    const id = /^\/file\/d\/([\w-]{10,128})(?:\/(?:view|preview))?\/?$/.exec(url.pathname)?.[1]
      ?? (['/open', '/uc', '/thumbnail'].includes(url.pathname) ? url.searchParams.get('id') : null);
    if (!id || !/^[\w-]{10,128}$/.test(id)) return null;
    const key = url.searchParams.get('resourcekey');
    if (key !== null && !/^[\w-]{1,128}$/.test(key)) return null;
    const image = new URL('/thumbnail', url.origin);
    image.searchParams.set('id', id);
    image.searchParams.set('sz', 'w1200');
    const viewer = new URL(`/file/d/${id}/view`, url.origin);
    if (key) {
      image.searchParams.set('resourcekey', key);
      viewer.searchParams.set('resourcekey', key);
    }
    return { image: image.href, viewer: viewer.href };
  } catch { return null; }
}

function imageLink(value) {
  const drive = driveLinks(value);
  if (drive) return drive.image;
  if (typeof value !== 'string' || value.length > 1024) return '';
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    return url.href;
  } catch { return ''; }
}

function publicData(data) {
  if (!data?.ok || !data.content || Array.isArray(data.content) || !Array.isArray(data.products)) throw new Error('Invalid content response');
  const content = {
    'contact.emails': typeof data.content['contact.emails'] === 'string'
      ? data.content['contact.emails'].slice(0, 4000)
      : ''
  };
  const limited = (row, key, size) => typeof row[key] === 'string' ? row[key].slice(0, size).trim() : '';
  const seen = new Set();
  const products = [];
  for (const row of data.products.slice(0, 200)) {
    if (!row || row.published !== true || typeof row.id !== 'string' || row.id.length > 64 || !idPattern.test(row.id) || seen.has(row.id)) continue;
    const name = limited(row, 'name', 140);
    if (!name) continue;
    seen.add(row.id);
    const product = { id: row.id, name, category: limited(row, 'category', 80), featured: row.featured === true };
    for (const key of ['formula', 'function', 'advantages', 'applications']) product[key] = limited(row, key, 500);
    const image = imageLink(row.imageUrl);
    const coa = driveLinks(row.coaUrl);
    if (image) product.imageUrl = image;
    if (coa) product.coaUrl = coa.viewer;
    if (row.specsApproved === true) {
      for (const key of ['cas', 'meltingPoint', 'assayLabel', 'assay']) product[key] = limited(row, key, 100);
    }
    products.push(product);
  }
  const allowedStatuses = new Set([
    'admin_email_missing_or_invalid',
    'company_email_missing_or_invalid',
    'company_sender_not_configured_for_script_account',
    'ready'
  ]);
  return {
    content,
    products,
    enquiriesEnabled: data.enquiriesEnabled === true,
    enquiriesStatus: allowedStatuses.has(data.enquiriesStatus) ? data.enquiriesStatus : 'unknown'
  };
}

function normalizeEnquiry(data) {
  if (!data || typeof data.requestId !== 'string' || !uuidPattern.test(data.requestId) || (data.website !== undefined && data.website !== '')) return null;
  const enquiry = { requestId: data.requestId };
  for (const [key, max] of Object.entries(fields)) {
    const value = data[key] ?? '';
    if (typeof value !== 'string' || value.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return null;
    enquiry[key] = value.trim();
  }
  enquiry.email = enquiry.email.toLowerCase();
  if (!enquiry.name || !enquiry.message || !emailPattern.test(enquiry.email) || (enquiry.productId && !idPattern.test(enquiry.productId))) return null;
  return enquiry;
}

module.exports = { callSheets, config, normalizeEnquiry, publicData, reply };
