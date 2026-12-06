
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

const aboutLines = value =>
  (value || '').split('\n').map(line => line.trim()).filter(Boolean);

const iconFallback = '<path d="m12 4 8 8-8 8-8-8 8-8Z"/>';

const aboutSvg = path =>
  `<svg class="ab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;

const strengthIcons = [
  [/purity|chem|quality|research/i,
    '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/>'],
  [/deliver|packag|logistic|manufactur/i,
    '<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>'],
  [/environment|eco|sustain|green/i,
    '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/>'],
  [/regulat|document|complian|support/i,
    '<path d="M7 3h7l5 5v13H7V3Zm7 0v5h5M10 13h6m-6 4h6"/>']
];

const strengthText = [
  [/purity/i, 'Exceptionally pure, safe ingredients made under stringent quality controls.'],
  [/deliver|packag/i, 'Dependable delivery schedules and packaging options to fit your needs.'],
  [/environment|eco|sustain/i, 'Eco-friendly practices and responsible sourcing in how we work.'],
  [/regulat|document/i, 'Regulatory and documentation support for your formulations.']
];

const industryIcons = [
  [/skin|personal/i,
    '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>'],
  [/natural|organic/i,
    '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/>'],
  [/hair|salon/i,
    '<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z"/>']
];

const industryText = [
  [/skin|personal/i, 'Ingredients for skincare and personal care formulations.'],
  [/hair|salon/i, 'Materials for haircare and salon product formulations.'],
  [/natural|organic/i, 'High-purity materials for natural and organic cosmetics.']
];

const aboutPick = (title, list, index = 1) =>
  list.find(([pattern]) => pattern.test(title))?.[index] || '';

const aboutIcon = (title, icons) => aboutSvg(aboutPick(title, icons) || iconFallback);

function aboutSection(id, title, intro, body, modifier = '') {
  return `<section class="ab-split${modifier}" aria-labelledby="${id}">
<div class="ab-split-head">
<h2 id="${id}">${title}</h2>
${intro ? `<p>${intro}</p>` : ''}
</div>
<div class="ab-split-body">
${body}
</div>
</section>`;
}

function renderAbout(copy, strengths, raw) {
  const about = copy('about.intro').trim();
  const aboutDetails = copy('about.note').trim();
  const overview = copy('about.overview').trim() || copy('home.intro');

  const story = raw['about.story']?.trim() ||
    'Founded in early 2023 by two brothers with complementary experience in organic chemistry, research and development, quality and regulatory affairs of over 25 years. Our aim is to bridge the gap between promising chemistry and commercially viable manufacturing.';

  const vision = raw['about.vision']?.trim() ||
    'To be a global leader in purest form of cosmetic raw materials, recognized for innovation, consistency, and sustainability.';

  const missionLines = aboutLines(raw['about.mission']);
  const mission = missionLines.length ? missionLines : [
    'To deliver high-purity, safe, and effective cosmetic ingredients',
    'To support clients with custom solutions and technical expertise',
    'To continually enhance process efficiency and regulatory compliance',
    'To promote eco-friendly practices and responsible sourcing'
  ];

  const industryLines = aboutLines(raw['about.industries']);
  const industries = titledItems(industryLines.length ? industryLines : [
    'Skincare and Personal Care',
    'Haircare and Salon Products',
    'Natural and Organic Cosmetics'
  ]);

  const aboutBody = `${about ? `<p class="ab-lead">${about}</p>` : ''}
${aboutDetails ? `<p>${aboutDetails}</p>` : ''}
${story ? `<div class="ab-story">
<h3>${copy('about.storyTitle').trim() || 'Our story'}</h3>
<p>${esc(story)}</p>
</div>` : ''}`;

  const visionBody = `<svg class="ab-hex" viewBox="0 0 260 260" aria-hidden="true" focusable="false">
<path d="M155 0l45 26v52l-45 26-45-26V26z"/>
<path d="M110 78l45 26v52l-45 26-45-26v-52z"/>
<path d="M155 156l45 26v52l-45 26-45-26v-52z"/>
</svg>
<p class="ab-vision-text">${esc(vision)}</p>`;

  const missionBody = `<ol class="ab-steps" role="list">
${mission.map((item, i) => `<li>
<span class="ab-num" aria-hidden="true">${number(i)}</span>
<p>${esc(item)}</p>
</li>`).join('')}
</ol>`;

  const strengthsBody = `<ul class="ab-why" role="list">
${strengths.map(([title, body]) => `<li>
${aboutIcon(title, strengthIcons)}
<h3>${esc(title)}</h3>
<p>${esc(body || aboutPick(title, strengthText))}</p>
</li>`).join('')}
</ul>`;

  const industriesBody = `<ul class="ab-industries" role="list">
${industries.map(([title, body]) => `<li>
${aboutIcon(title, industryIcons)}
<div>
<h3>${esc(title)}</h3>
<p>${esc(body || aboutPick(title, industryText))}</p>
</div>
</li>`).join('')}
</ul>`;

  return `<div class="wrap ab-page">

<section class="ab-hero">
<div class="ab-hero-copy">
${heading('about', copy, overview)}
</div>
</section>

${about || aboutDetails || story
    ? aboutSection('ab-about-title', copy('about.aboutTitle').trim() || 'About us',
        'Nirvikalpa Pharmachem Pvt. Ltd.', aboutBody)
    : ''}

${aboutSection('ab-vision-title', copy('about.visionTitle').trim() || 'Our vision',
    'Where we are headed.', visionBody, ' ab-dark')}

${aboutSection('ab-mission-title', copy('about.missionTitle').trim() || 'Our mission',
    copy('about.missionIntro').trim() || 'The commitments that guide how we work with every client.',
    missionBody)}

${strengths.length
    ? aboutSection('ab-why-title', copy('about.sectionTitle').trim() || 'Why choose us',
        copy('about.sectionIntro').trim() || 'What brands can count on when they work with us.',
        strengthsBody, ' ab-dark')
    : ''}

${aboutSection('ab-industries-title', copy('about.industriesTitle').trim() || 'Industries we serve',
    copy('about.industriesIntro').trim() || 'Our ingredients are the foundation for formulations across beauty and personal care.',
    industriesBody)}

<section class="ab-cta">
<div>
<h2>Looking for the right ingredient?</h2>
<p>Tell us about your formulation and our team will get back to you.</p>
</div>
${button('Send an enquiry', enquiryPath, 'light')}
</section>

</div>`;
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

${featured.length ? `<section class="wrap section">
<p class="eyebrow">The product edit</p>

<div class="section-heading">
<h2>${copy('home.featureTitle')}</h2>
<a href="/products/">View all products</a>
</div>

<div class="catalogue">${featured.map(productCard).join('')}</div>

</section>` : ''}`;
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
    return renderAbout(copy, titledItems(items), raw);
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

</section>`;
  }

  return `${hero(page, copy)}

<section class="wrap section${page === 'research' ? ' research-focus' : page === 'manufacturing' ? ' manufacturing-focus' : ''}">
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
