
export const enquiryPath = '/enquiry/';

const entities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

export const esc = value =>
  typeof value === 'string'
    ? value.replace(/[&<>"']/g, c => entities[c])
    : '';



export const number = i => String(i + 1).padStart(2, '0');

export const button = (text, link, style = 'primary') =>
  `<a class="btn ${esc(style)}" href="${esc(link)}">${esc(text)}</a>`;

export function heading(page, copy, intro = copy(`${page}.intro`)) {
  return `<p class="eyebrow">${copy(`${page}.eyebrow`)}</p>
<h1>${copy(`${page}.title`)}</h1>
<p class="intro">${intro}</p>`;
}

export function hero(page, copy) {
  const home = page === 'home';
  const about = page === 'about';
  const showImage = !['home', 'about', 'manufacturing', 'research', 'quality'].includes(page);
  const image = page === 'quality' ? 'quality.png' : `${page}.jpg`;
  const heroClass = home
    ? 'home'
    : about
      ? 'about-hero'
      : ['manufacturing', 'research', 'quality'].includes(page)
        ? page
        : '';

  const intro = about
    ? copy('about.overview').trim() || copy('home.intro')
    : undefined;

  return `<section class="wrap hero ${heroClass}">
<div>
${heading(page, copy, intro)}

${home ? `<div class="actions">
${button('Explore our products', '/products/')}
${button('Contact our team', '/contact/', 'secondary')}
</div>` : ''}

${about ? `<div class="actions">
${button('Contact our team', '/contact/')}
</div>` : ''}
</div>

${showImage ? `<figure>
<img src="/assets/artwork/${esc(image)}"
width="${image === 'quality.png' ? 1408 : 578}" height="${image === 'quality.png' ? 768 : 334}" alt="">
</figure>` : ''}
</section>`;
}

export function callout(copy, key, label) {
  return `<aside class="callout">
<div>
<h2>${copy(`${key}.docsTitle`)}</h2>
<p>${copy(`${key}.docsBody`)}</p>
</div>
${button(label, enquiryPath)}
</aside>`;
}

const driveImage = p =>
  typeof p.imageUrl === 'string' &&
  p.imageUrl.startsWith('https://drive.google.com/thumbnail?')
    ? p.imageUrl
    : '';

const driveCoa = p =>
  typeof p.coaUrl === 'string' &&
  p.coaUrl.startsWith('https://drive.google.com/file/d/')
    ? p.coaUrl
    : '';

function productImage(p, lazy = true) {
  const img = `<img class="product-image"${
    lazy ? ' loading="lazy"' : ''
  } width="582" height="141" alt=""`;

  const fallback = `${img} src="/assets/artwork/${esc(p.id)}.jpg" data-product-image>`;
  const placeholder = '<div class="product-image fallback-art" aria-hidden="true"></div>';

  const remote = driveImage(p);

  return remote
    ? `${img} src="${esc(remote)}" referrerpolicy="no-referrer" data-product-image><template>${fallback}<template>${placeholder}</template></template>`
    : `${fallback}<template>${placeholder}</template>`;
}

function formatFormula(value) {
  // Preserve notation such as charges, hydrates, and grouping as supplied.
  if (!/^(?:[A-Z][a-z]?[0-9]*)+$/.test(value)) {
    return value;
  }

  return value.replace(
    /[0-9]/g,
    digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]
  );
}

function productSpecs(p) {
  const formula = p.formula
    ? `<div>
        <dt class="label">Molecular formula</dt>
        <dd class="molecular-formula">${esc(formatFormula(p.formula))}</dd>
      </div>`
    : '';

  const specs = [
    ['CAS number', p.cas],
    ['Melting point', p.meltingPoint],
    [p.assayLabel || 'Assay', p.assay]
  ]
    .filter(([, value]) => value)
    .map(([key, value]) =>
      `<div>
        <dt class="label">${esc(key)}</dt>
        <dd>${esc(value)}</dd>
      </div>`
    )
    .join('');

  return formula + specs;
}

function productUses(p) {
  return [
    ['Function', p.function],
    ['Advantages', p.advantages],
    ['Applications', p.applications]
  ]
    .filter(([, value]) => value)
    .map(([key, value]) =>
      `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`
    )
    .join('');
}

const productEnquiry = p =>
  `${enquiryPath}?product=${encodeURIComponent(p.id)}`;

export function productCard(p) {
  const name = esc(p.name);
  const specs = productSpecs(p);
  const uses = productUses(p);

  return `<article class="product" id="${esc(p.id)}">
${productImage(p)}

<div class="product-info">
<p class="label">${esc(p.category)}</p>
<h3>${name}</h3>

<div class="product-actions">
<a class="card-link product-coa-link"
href="/products/?product=${encodeURIComponent(p.id)}"
data-product-id="${esc(p.id)}"
aria-haspopup="dialog"
aria-controls="product-dialog"
aria-label="COA &amp; details for ${name}">
COA &amp; details <span aria-hidden="true"></span>
</a>

<a class="card-link product-enquiry"
href="${productEnquiry(p)}"
aria-label="Enquire about ${name}">
<svg class="product-enquiry-icon" viewBox="0 0 24 24"
aria-hidden="true" focusable="false">
<path d="M20 11.5a2 2 0 0 1-2 2H9l-5 4V6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8 9h8"/>
</svg>
Enquire
</a>
</div>
</div>

<div class="product-info product-summary">
${specs ? `<dl class="specs">${specs}</dl>` : ''}
${uses ? `<dl class="details">${uses}</dl>` : ''}
${specs || uses ? '' : '<p class="muted">Contact us for available product information.</p>'}
</div>
</article>`;
}

export function renderProductDetail(p, available) {
  if (!p) {
    return `<section class="wrap page-title">
<h1>${available ? 'Product not found' : 'Product details temporarily unavailable'}</h1>
<p class="intro">${
      available
        ? 'This ingredient is not currently listed in our catalogue.'
        : 'Please try again later or contact our team.'
    }</p>
<div class="actions">
${button('View the catalogue', '/products/', 'secondary')}
${button('Contact our team', '/contact/')}
</div>
</section>`;
  }

  return `<div class="wrap">
<section class="page-title">
<a class="card-link" href="/products/#${encodeURIComponent(p.id)}">
Back to the catalogue
</a>
<p class="eyebrow product-detail-label">${esc(p.category) || 'Product details'}</p>
<h1>${esc(p.name)}</h1>
</section>

${productDetailGrid(p)}
</div>`;
}

export function renderProductDialogDetails(p) {
  const coaPreview = productCoaPreview(p);

  return `<p class="eyebrow">${esc(p.category) || 'Product details'}</p>
<h2 id="product-dialog-title">${esc(p.name)}</h2>
${productDetailGrid(p, 'h3')}
${coaPreview}`;
}

function productCoaPreview(p) {
  const coa = driveCoa(p);
  if (!coa) return '';

  const preview = coa.replace(/\/view(?=\?|$)/, '/preview');

  return `<section class="panel product-coa-preview-panel">
<h3>Certificate of Analysis preview</h3>
<iframe class="product-coa-preview"
src="${esc(preview)}"
title="${esc(p.name)} Certificate of Analysis preview"
loading="lazy"></iframe>
</section>`;
}

function productDetailGrid(p, headingTag = 'h2') {
  const specs = productSpecs(p);
  const uses = productUses(p);

  const figure = `<figure>${productImage(p, false)}</figure>`;

  const coa = driveCoa(p);

  const pdfLink = `<a href="${esc(
    coa || `/assets/coa/${encodeURIComponent(p.id)}.pdf`
  )}" target="_blank" rel="noopener noreferrer">
View COA (PDF, opens in a new tab)
</a>`;

  return `<div class="product-detail-grid">

${figure || uses ? `<div>
${figure}

${uses ? `<section class="panel">
<${headingTag}>Uses and benefits</${headingTag}>
<dl class="details">${uses}</dl>
</section>` : ''}
</div>` : ''}

<section class="panel">
<${headingTag}>Product specifications</${headingTag}>

${specs
      ? `<dl class="specs">${specs}</dl>`
      : '<p>No specifications are published for this ingredient yet.</p>'}

${coa ? '' : `<${headingTag} class="product-coa-title">
Certificate of Analysis (COA)
</${headingTag}>`}

${coa
      ? ''
      : '<p data-coa-request>Request a COA using the enquiry link below.</p>'}

<p data-coa-pdf hidden>${pdfLink}</p>

<div class="actions">
${button('Enquire about this product', productEnquiry(p))}
</div>
</section>

</div>`;
}

export function titledItems(lines) {
  return lines
    .map(line => {
      const divider = line.indexOf('|');

      return divider < 0
        ? [line, '']
        : [
            line.slice(0, divider).trim(),
            line.slice(divider + 1).trim()
          ];
    })
    .filter(([title]) => title);
}

