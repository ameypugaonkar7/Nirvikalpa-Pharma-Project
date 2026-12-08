import { callout, heading, productCard } from '../assets/pages.js';

export const content = Object.freeze({
  'products.eyebrow': 'Product portfolio',
  'products.title': 'Cosmetic active ingredients',
  'products.intro': 'Ingredients for brightening, hydration, antioxidant care and UV-filter formulations.',
  'products.docsTitle': 'Need a specification or sample COA?',
  'products.docsBody': "Tell us the ingredient you're interested in. Our team can share approved specifications, packaging information and a sample certificate of analysis when available.",
});

const esc = (v = '') =>
  String(v)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');

function toPdfPreviewUrl(url = '') {
  if (!url) return '';
  const m = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : url;
}

function bindToolbar(products) {
  queueMicrotask(() => {
    const main = document.getElementById('main');
    if (!main || main.dataset.toolbarBound === 'true') return;
    main.dataset.toolbarBound = 'true';

    const form = main.querySelector('#catalogue-search-form');
    const input = main.querySelector('#catalogue-search-input');
    const pills = Array.from(main.querySelectorAll('[data-cat]'));
    const cards = Array.from(main.querySelectorAll('.catalogue .product'));
    const countEl = main.querySelector('.entry-count');

    let activeCat = 'all';
    let query = '';

    const runFilter = () => {
      let shown = 0;
      cards.forEach((card, i) => {
        const p = products[i] || {};
        const cat = String(p.category || p.type || card.dataset.category || '').toLowerCase();
        const text = (card.textContent || '').toLowerCase();
        const okCat = activeCat === 'all' || cat === activeCat;
        const okQuery = !query || text.includes(query);
        const visible = okCat && okQuery;
        card.hidden = !visible;
        if (visible) shown++;
      });
      if (countEl) {
        countEl.textContent = `${shown} ${shown === 1 ? 'ingredient' : 'ingredients'}`;
      }
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeCat = pill.dataset.cat;
        pills.forEach((el) => el.classList.toggle('is-active', el === pill));
        runFilter();
      });
    });

    input?.addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      runFilter();
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      query = (input?.value || '').trim().toLowerCase();
      runFilter();
    });

    // Enhance COA iframe src inside .product-dialog if a product has a COA link
    main.addEventListener('click', (e) => {
      const card = e.target.closest('.catalogue .product');
      if (!card || e.target.closest('a')) return;
      const idx = cards.indexOf(card);
      const p = products[idx];
      const coaUrl = p?.coa || p?.coaUrl || p?.pdf || '';
      if (!coaUrl) return;

      requestAnimationFrame(() => {
        const frame = main.querySelector('.product-dialog .product-coa-preview');
        if (frame) frame.src = toPdfPreviewUrl(coaUrl);
      });
    });
  });
}

export function render(copy, products, available) {
  const status = available
    ? 'No products are listed here yet.'
    : 'The product catalogue is temporarily unavailable. Please contact our team.';

  const categories = Array.from(
    new Set(
      (products || [])
        .map((p) => (p && (p.category || p.type) ? String(p.category || p.type).trim() : ''))
        .filter(Boolean)
    )
  );

  if (products?.length) {
    bindToolbar(products);
  }

  return `<div class="wrap">
<section class="page-title">${heading('products', copy)}</section>
<section aria-label="Product catalogue">
${
    products?.length
      ? `<div class="catalogue-toolbar">
  <div class="filter-pills" role="group" aria-label="Filter ingredients">
    <button type="button" class="filter-pill is-active" data-cat="all">All</button>
    ${categories
      .map(
        (c) =>
          `<button type="button" class="filter-pill" data-cat="${esc(c.toLowerCase())}">${esc(c)}</button>`
      )
      .join('')}
  </div>
  <form id="catalogue-search-form" class="catalogue-search" role="search">
    <input id="catalogue-search-input" type="search" placeholder="Search" autocomplete="off" aria-label="Search">
    <button type="submit" class="catalogue-search-btn">Search</button>
  </form>
</div>`
      : ''
  }
<div class="catalogue-heading"><p class="entry-count">
${products.length} ${products.length === 1 ? 'ingredient' : 'ingredients'}
</p></div>
${
    products.length
      ? `<div class="catalogue">${products.map(productCard).join('')}</div>`
      : `<p class="muted">${status}</p>`
  }
</section>
<div class="product-docs">${callout(copy, 'products', 'Request product documents')}</div>
</div>`;
}