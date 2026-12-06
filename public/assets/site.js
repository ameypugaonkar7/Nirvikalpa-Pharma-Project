import { bindEnquiry } from './contact.js';
import { renderFooter } from './footer.js';
import { pageContent } from './page-content.js';
import { enquiryPath, esc, renderProductDetail } from './pages.js';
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
  let online = false;
  const data = {
    content: { ...pageContent },
    products: [],
    enquiriesEnabled: false
  };

  try {
    const remote = await json('/api/content', 8500);
    if (!remote.content || !Array.isArray(remote.products)) throw new Error('Invalid content');
    if (typeof remote.content['contact.emails'] === 'string') {
      data.content['contact.emails'] = remote.content['contact.emails'];
    }
    data.products = remote.products;
    data.enquiriesEnabled = remote.enquiriesEnabled === true;
    online = true;
  } catch { /* Keep page copy in code when the Sheet API is unavailable. */ }

  const copy = key => esc(data.content[key]);
  const products = data.products.filter(p => p && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id));
  const renderer = await import(page === 'home' ? '../index.js' : `../${page}/script.js`);
  if ((page === 'home' || page === 'products') && products.length) bindProductImageFallback(main);
  footer.innerHTML = renderFooter(routes, page, data.content);
  if (page === 'enquiry') {
    const canSubmit = online && data.enquiriesEnabled;
    main.innerHTML = renderer.render(copy, products, canSubmit, productId);
    bindEnquiry(canSubmit);
  } else if (page === 'contact') {
    main.innerHTML = renderer.render(copy, data.content);
  } else if (page === 'products' && productId !== null) {
    const product = products.find(p => p.id === productId);
    if (product) document.title = `${product.name} | Nirvikalpa Pharmachem`;
    main.innerHTML = renderProductDetail(product, online);
    if (product) void revealProductCoa(main);
  } else {
    const cataloguePage = page === 'home' || page === 'products';
    const rendered = page === 'home'
      ? renderer.render(copy, products)
      : page === 'products'
        ? renderer.render(copy, products, online)
        : renderer.render(copy, data.content);
    main.innerHTML = rendered + (cataloguePage ? productDialog : '');
    if (cataloguePage) bindProductDialog(main, products);
  }
  if (location.hash) {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }
    catch { /* Ignore malformed fragments. */ }
  }
}

start().finally(finishLoading);
