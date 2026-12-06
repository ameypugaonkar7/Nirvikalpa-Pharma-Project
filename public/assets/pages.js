
const artwork = new Set([
  'kojic-acid-dipalmitate',
  'curcumin',
  'tetrahydrocurcumin',
  'kojic-acid',
  'hydroxyethyl-urea',
  'benzophenone-3',
  'benzophenone-4'
]);

const qualitySteps = [
  ['raw-materials', 'Raw material quality evaluation'],
  ['in-process', 'In-process quality monitoring'],
  ['finished-product', 'Finished product testing'],
  ['traceability', 'Batch traceability and documentation'],
  ['requirements', 'Regulatory and customer requirements']
];

const qualityConnector = `<svg class="quality-arrow" aria-hidden="true" focusable="false" viewBox="0 0 44 44">
  <path d="M4 7C25 13 19 31 40 37M29 41l11-4-6-10"/>
</svg>`;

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

const number = i => String(i + 1).padStart(2, '0');

const button = (text, link, style = 'primary') =>
  `<a class="btn ${esc(style)}" href="${esc(link)}">${esc(text)}</a>`;

export function heading(page, copy, intro = copy(`${page}.intro`)) {
  return `<p class="eyebrow">${copy(`${page}.eyebrow`)}</p>
<h1>${copy(`${page}.title`)}</h1>
<p class="intro">${intro}</p>`;
}

function hero(page, copy) {
  const home = page === 'home';
  const about = page === 'about';

  const intro = about
    ? copy('about.overview').trim() || copy('home.intro')
    : undefined;

  return `<section class="wrap hero ${home ? 'home' : about ? 'about-hero' : ''}">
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

<figure>
<img src="/assets/artwork/${esc(page)}.${home ? 'png' : 'jpg'}"
width="578" height="${home ? 471 : 334}" alt="">
</figure>
</section>`;
}

function callout(copy, key, label) {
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

  const fallback = artwork.has(p.id)
    ? `${img} src="/assets/artwork/${esc(p.id)}.jpg">`
    : '<div class="product-image fallback-art" aria-hidden="true"></div>';

  const remote = driveImage(p);

  return remote
    ? `${img} src="${esc(remote)}" referrerpolicy="no-referrer" data-drive-image><template>${fallback}</template>`
    : fallback;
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

function productCard(p) {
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
  return `<p class="eyebrow">${esc(p.category) || 'Product details'}</p>
<h2 id="product-dialog-title">${esc(p.name)}</h2>
${productDetailGrid(p, 'h3')}`;
}

function productDetailGrid(p, headingTag = 'h2') {
  const specs = productSpecs(p);
  const uses = productUses(p);

  const figure = driveImage(p) || artwork.has(p.id)
    ? `<figure>${productImage(p, false)}</figure>`
    : '';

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

<${headingTag} class="product-coa-title">
Certificate of Analysis (COA)
</${headingTag}>

${coa
      ? `<p>${pdfLink}</p>`
      : '<p data-coa-request>Request a COA using the enquiry link below.</p>'}

<p data-coa-pdf hidden>${pdfLink}</p>

<div class="actions">
${button('Enquire about this product', productEnquiry(p))}
</div>
</section>

</div>`;
}

function titledItems(lines) {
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

const strengthIcons = new Map([
  [
    'chemistry',
    '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/>'
  ],
  [
    'manufacturing',
    '<path d="M3 21V9l6 3V8l6 4V4h6v17H3Zm4-4h2m3 0h2m3 0h1"/>'
  ],
  [
    'quality',
    '<path d="m12 3 7 3v5c0 4-3 7-7 10-4-3-7-6-7-10V6l7-3Zm-3 9 2 2 4-4"/>'
  ]
]);

function strengthItem(title) {
  const key = title.toLowerCase();
  const icon = strengthIcons.get(key);

  return `<li>
<svg class="strength-icon"
data-icon="${icon ? key : 'strength'}"
viewBox="0 0 24 24"
aria-hidden="true"
focusable="false">
${icon || '<path d="m12 4 8 8-8 8-8-8 8-8Z"/>'}
</svg>
<span>${esc(title)}</span>
</li>`;
}

function renderAbout(copy, strengths) {
  const story = copy('about.intro').trim();
  const purpose = copy('about.note').trim();
  const overview = copy('about.overview').trim() || copy('home.intro');

  return `<section class="wrap about-layout">
<div class="about-main">
${heading('about', copy, overview)}
${story || purpose
      ? `<section class="about-story">
<h2>Our story</h2>
${story ? `<p>${story}</p>` : ''}
${purpose ? `<p>${purpose}</p>` : ''}
</section>`
      : ''}
</div>

<div class="about-side">
<figure class="about-figure">
<img src="/assets/artwork/about.jpg" width="578" height="334" alt="">
</figure>
${strengths.length
      ? `<section class="about-strengths">
<h2>${copy('about.sectionTitle').trim() || 'Our strengths'}</h2>
<ul role="list">
${strengths.map(([title]) => strengthItem(title)).join('')}
</ul>
</section>`
      : ''}
</div>
</section>`;
}

export function renderPage(page, copy, raw, products, available) {
  const status = available
    ? 'No products are listed here yet.'
    : 'The product catalogue is temporarily unavailable. Please contact our team.';

  if (page === 'home') {
    const featured = products
      .filter(p => p.featured === true)
      .slice(0, 3);

    return `${hero(page, copy)}

<section class="wrap section">
<p class="eyebrow">The product edit</p>

<div class="section-heading">
<h2>${copy('home.featureTitle')}</h2>
<a href="/products/">View all products</a>
</div>

${featured.length
        ? `<div class="catalogue">${featured.map(productCard).join('')}</div>`
        : `<p class="muted">${status}</p>`}

</section>`;
  }

  if (page === 'products') {
    return `<div class="wrap">

<section class="page-title">
${heading(page, copy)}
</section>

<section aria-label="Product catalogue">
<div class="catalogue-heading">
<p class="entry-count">
${products.length}
${products.length === 1 ? 'ingredient' : 'ingredients'}
</p>
</div>

${products.length
        ? `<div class="catalogue">${products.map(productCard).join('')}</div>`
        : `<p class="muted">${status}</p>`}

</section>

<div class="product-docs">
${callout(copy, 'products', 'Request product documents')}
</div>

</div>`;
  }

  const items = (raw[`${page}.items`] || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  if (page === 'about') {
    return renderAbout(copy, titledItems(items));
  }

  if (page === 'quality') {
    const steps = items.length
      ? items
      : qualitySteps.map(([, title]) => title);

    return `${hero(page, copy)}

<section id="quality-process" class="wrap section">
<h2>${copy('quality.sectionTitle').trim() || 'How we check quality'}</h2>

<ol class="quality-steps" role="list">
${steps.map((line, i) => {
        const illustration = qualitySteps.find(
          ([, label]) => label === line
        )?.[0];

        const connector =
          i < steps.length - 1 ? qualityConnector : '';

        return `<li class="quality-step">

<div class="quality-step-card">
${illustration
            ? `<img src="/assets/artwork/quality-${illustration}.svg"
width="360" height="200" alt="">`
            : ''}

<h3>${esc(line)}</h3>
</div>

<div class="quality-step-marker" aria-hidden="true">
<span class="quality-step-number">${number(i)}</span>
</div>

${connector}
</li>`;
      }).join('')}
</ol>

${raw['quality.certTitle']
        ? `<aside class="panel quality-certification">
<p class="eyebrow">Certification</p>
<h3>${copy('quality.certTitle')}</h3>
<p>${copy('quality.certBody')}</p>
</aside>`
        : ''}

</section>`;
  }

  return `${hero(page, copy)}

<section class="wrap section${page === 'research' ? ' research-focus' : ''}">
<h2>${copy(`${page}.sectionTitle`)}</h2>

<ol class="numbered">
${titledItems(items).map(([title, body], i) =>
      `<li>
<span class="label" aria-hidden="true">${number(i)}</span>
<h3>${esc(title)}</h3>
${body ? `<p>${esc(body)}</p>` : ''}
</li>`
    ).join('')}
</ol>

${raw[`${page}.note`]
      ? `<p class="callout">${copy(`${page}.note`)}</p>`
      : ''}

</section>`;
}
