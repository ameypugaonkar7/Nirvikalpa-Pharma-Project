import { contact, renderEnquiry, bindEnquiry } from './contact.js';
import { renderFooter } from './footer.js';
import { enquiryPath, esc, renderPage, renderProductDetail } from './pages.js';
import { bindProductDialog, bindProductImageFallback, productDialog, revealProductCoa } from './product-dialog.js';

const loader = document.createElement('div');
loader.id = 'loader';
loader.setAttribute('role', 'status');
loader.setAttribute('aria-label', 'Loading');
loader.innerHTML = `
  <img class="loader-logo" src="/assets/artwork/logo.png" width="410" height="146" alt="">
  <svg class="loader-mol" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <path d="M60 26L89.4 43L89.4 77L60 94L30.6 77L30.6 43Z" fill="#e8f2fb"/>
    <path class="lm-draw" pathLength="100" d="M60 26L89.4 43L89.4 77L60 94L30.6 77L30.6 43Z" fill="none" stroke="#075888" stroke-width="2.5" stroke-linejoin="round"/>
    <path class="lm-draw" pathLength="100" d="M89.4 43L108 32" fill="none" stroke="#075888" stroke-width="2.5" stroke-linecap="round"/>
    <circle class="lm-atom" cx="60" cy="26" r="5" fill="#123456" style="animation-delay:.1s"/>
    <circle class="lm-atom" cx="89.4" cy="43" r="5" fill="#075888" style="animation-delay:.25s"/>
    <circle class="lm-atom" cx="89.4" cy="77" r="5" fill="#123456" style="animation-delay:.4s"/>
    <circle class="lm-atom" cx="60" cy="94" r="5" fill="#075888" style="animation-delay:.55s"/>
    <circle class="lm-atom" cx="30.6" cy="77" r="5" fill="#123456" style="animation-delay:.7s"/>
    <circle class="lm-atom" cx="30.6" cy="43" r="5" fill="#075888" style="animation-delay:.85s"/>
    <circle class="lm-atom" cx="108" cy="32" r="4" fill="#277bbb" style="animation-delay:1s"/>
    <circle r="3.5" fill="#277bbb">
      <animateMotion dur="2.4s" repeatCount="indefinite" path="M60 26L89.4 43L89.4 77L60 94L30.6 77L30.6 43Z"/>
    </circle>
  </svg>`;
document.body.prepend(loader);
const loaderStart = performance.now();

function finishLoading() {
  const wait = Math.max(0, 700 - (performance.now() - loaderStart));
  setTimeout(() => {
    document.body.classList.add('ready');
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 500);
  }, wait);
}

const routes = [
  ['home', '/', 'Home'], ['about', '/about/', 'About Us'], ['products', '/products/', 'Products'],
  ['manufacturing', '/manufacturing/', 'Manufacturing'], ['research', '/research/', 'R&D'],
  ['quality', '/quality/', 'Quality'], ['contact', '/contact/', 'Contact']
];
const page = document.body.dataset.page;
const main = document.querySelector('#main');
const footer = document.querySelector('#site-footer');
document.querySelector('#site-header').innerHTML = `<div class="wrap header">
<a href="/" class="logo"><img src="/assets/artwork/transparentLogo.png" width="410" height="146" alt="Nirvikalpa Pharmachem Pvt. Ltd. Home"></a>
<button class="btn secondary menu" type="button" aria-controls="primary-nav" aria-expanded="false">Menu</button>
<nav class="nav" id="primary-nav" aria-label="Main navigation">
  ${routes.map(([id, path, label]) => `<a href="${path}"${id === page ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')}
  <a href="${enquiryPath}" class="btn primary"${page === 'enquiry' ? ' aria-current="page"' : ''}>Send enquiry</a>
</nav></div>`;
footer.innerHTML = renderFooter(routes, page);
const siteHeader = document.querySelector('#site-header');
const updateHeaderSize = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', updateHeaderSize, { passive: true });
updateHeaderSize();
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

start().finally(finishLoading);
