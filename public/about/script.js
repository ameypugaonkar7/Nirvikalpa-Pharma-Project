import { button, enquiryPath, esc, heading, number, titledItems } from '../assets/pages.js';

export const content = Object.freeze({
  'about.eyebrow': 'About us',
  'about.title': 'Pure ingredients.\nTrusted foundations.',
  'about.overview': 'Committed to crafting exceptionally pure and safe cosmetic ingredients for global beauty and personal care brands.',
  'about.intro': 'At Nirvikalpa Pharmachem Pvt. Ltd., we are committed to crafting exceptionally pure and safe cosmetic ingredients for global beauty and personal care brands. Strategically located in the industrial hub of MIDC Paithan, our facility is equipped with adequate manufacturing infrastructure and stringent quality controls to meet the international standards.',
  'about.aboutTitle': 'About us',
  'about.note': 'Our ingredients serve as the foundation for formulations in skincare, haircare, body care, and beauty products, empowering cosmetic creators with reliable, high-performance materials.',
  'about.storyTitle': 'Our Story',
  'about.story': 'Founded in early 2023 by two brothers with complementary experience in organic chemistry, research and development, quality and regulatory affairs.',
  'about.visionTitle': 'Our Vision',
  'about.vision': 'To be a global leader in purest form of cosmetic raw materials, recognized for innovation, consistency, and sustainability.',
  'about.missionTitle': 'Our Mission',
  'about.missionIntro': 'The commitments that guide how we work with every client.',
  'about.mission': 'To deliver high-purity, safe, and effective cosmetic ingredients\nTo support clients with custom solutions and technical expertise\nTo continually enhance process efficiency and regulatory compliance\nTo promote eco-friendly practices and responsible sourcing',
  'about.sectionTitle': 'Why Choose Us?',
  'about.sectionIntro': 'What brands can count on when they work with us.',
  'about.items': 'Unmatched Purity Standards\nOn-Time Delivery & Flexible Packaging\nEnvironmentally Responsible Practices\nRegulatory & Documentation Support',
  'about.industriesTitle': 'Industries We Serve',
  'about.industriesIntro': 'Our ingredients are the foundation for formulations across beauty and personal care.',
  'about.industries': 'Skincare and Personal Care\nHaircare and Salon Products\nNatural and Organic Cosmetics',
});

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

export function render(copy, raw) {
  const strengths = titledItems(aboutLines(raw['about.items']));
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

