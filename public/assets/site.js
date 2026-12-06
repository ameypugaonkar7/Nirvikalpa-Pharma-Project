import { contact, renderEnquiry, bindEnquiry } from './contact.js';
import { renderFooter } from './footer.js';
import { enquiryPath, esc, renderPage, renderProductDetail } from './pages.js';
import { bindProductDialog, bindProductImageFallback, productDialog, revealProductCoa } from './product-dialog.js';

const routes = [
  ['home', '/', 'Home'], ['about', '/about/', 'About Us'], ['products', '/products/', 'Products'],
  ['manufacturing', '/manufacturing/', 'Manufacturing'], ['research', '/research/', 'R&D'],
  ['quality', '/quality/', 'Quality'], ['contact', '/contact/', 'Contact']
];
const page = document.body.dataset.page;
const main = document.querySelector('#main');
const footer = document.querySelector('#site-footer');
document.querySelector('#site-header').innerHTML = `<div class="wrap header">
<a href="/" class="logo"><img src="/assets/artwork/logo.png" width="410" height="146" alt="Nirvikalpa Pharmachem Pvt. Ltd. Home"></a>
<button class="btn secondary menu" type="button" aria-controls="primary-nav" aria-expanded="false">Menu</button>
<nav class="nav" id="primary-nav" aria-label="Main navigation">
  ${routes.map(([id, path, label]) => `<a href="${path}"${id === page ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')}
  <a href="${enquiryPath}" class="btn primary"${page === 'enquiry' ? ' aria-current="page"' : ''}>Send enquiry</a>
</nav></div>`;
footer.innerHTML = renderFooter(routes, page);
const menu = document.querySelector('.menu');
menu.addEventListener('click', () => {
  const open = document.querySelector('#primary-nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});

async function json(url, timeout) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error('Content unavailable');
  return response.json();
}

async function start() {
  const productId = new URLSearchParams(location.search).get('product');
  if (page === 'contact' && (location.hash === '#enquiry' || productId !== null)) {
    location.replace(productId ? `${enquiryPath}?product=${encodeURIComponent(productId)}` : enquiryPath);
    return;
  }
  let data;
  let online = false;
  const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  try {
    data = await json('/api/content', 8500);
    if (!data.content || !Array.isArray(data.products)) throw new Error('Invalid content');
    online = true;
  } catch {
    try { data = await json('/assets/preview-content.json', 3000); }
    catch {
      main.innerHTML = '<p class="wrap loading">Website content is temporarily unavailable. Please try again later.</p>';
      return;
    }
    if (!preview) data.products = [];
  }
  const copy = key => esc(data.content[key]);
  const products = data.products.filter(p => p && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id));
  if ((page === 'home' || page === 'products') && products.some(p => p.imageUrl)) bindProductImageFallback(main);
  footer.innerHTML = renderFooter(routes, page, data.content);
  if (page === 'enquiry') {
    const canSubmit = online && data.enquiriesEnabled === true;
    main.innerHTML = renderEnquiry(copy, products, canSubmit, productId);
    bindEnquiry(canSubmit);
  } else if (page === 'contact') {
    main.innerHTML = contact(copy, data.content);
  } else if (page === 'products' && productId !== null) {
    const product = products.find(p => p.id === productId);
    if (product) document.title = `${product.name} | Nirvikalpa Pharmachem`;
    main.innerHTML = renderProductDetail(product, online || preview);
    if (product) void revealProductCoa(main);
  } else {
    const cataloguePage = page === 'home' || page === 'products';
    main.innerHTML = renderPage(page, copy, data.content, products, online || preview) + (cataloguePage ? productDialog : '');
    if (cataloguePage) bindProductDialog(main, products);
  }
  if (location.hash) {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }
    catch { /* Ignore malformed fragments. */ }
  }
}

start();