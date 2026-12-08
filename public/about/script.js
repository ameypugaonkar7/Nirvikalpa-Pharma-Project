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

const hexBackdrop = `<svg class="ab-hex" viewBox="0 0 260 260" aria-hidden="true" focusable="false">
  <path d="M155 0l45 26v52l-45 26-45-26V26z"/>
  <path d="M110 78l45 26v52l-45 26-45-26v-52z"/>
  <path d="M155 156l45 26v52l-45 26-45-26v-52z"/>
</svg>`;

const heroHighlights = [
  {
    icon: '<path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"/>',
    value: '2023',
    label: 'Founded'
  },
  {
    icon: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/>',
    value: '25+ Years',
    label: 'Combined R&D & Regulatory Experience'
  },
  {
    icon: '<path d="M3 21h18M5 21V7l8-4v18m6 0V11l-6-4"/>',
    value: 'MIDC Paithan',
    label: 'Manufacturing Facility'
  }
];

const missionIcons = [
  '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/>',
  '<path d="M12 3 4 6.5v5.5c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V6.5L12 3Zm-3 9.5 2 2 4-4"/>',
  '<path d="M7 3h7l5 5v13H7V3Zm7 0v5h5M10 13h6m-6 4h6"/>',
  '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/>'
];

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

export function render(copy, raw) {
  const strengths = titledItems(aboutLines(raw['about.items']));
  const about = copy('about.intro').trim();
  const aboutDetails = copy('about.note').trim();
  const overview = copy('about.overview').trim() || copy('home.intro');

  const story = raw['about.story']?.trim() ||
    'Founded in early 2023 by two brothers with complementary experience in organic chemistry, research and development, quality and regulatory affairs.';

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

  const aboutTitle = copy('about.aboutTitle').trim() || 'About us';
  const storyTitle = copy('about.storyTitle').trim() || 'Our Story';
  const visionTitle = copy('about.visionTitle').trim() || 'Our Vision';
  const missionTitle = copy('about.missionTitle').trim() || 'Our Mission';
  const missionIntro = copy('about.missionIntro').trim() || 'The commitments that guide how we work with every client.';
  const whyTitle = copy('about.sectionTitle').trim() || 'Why Choose Us?';
  const whyIntro = copy('about.sectionIntro').trim() || 'What brands can count on when they work with us.';
  const industriesTitle = copy('about.industriesTitle').trim() || 'Industries We Serve';
  const industriesIntro = copy('about.industriesIntro').trim() || 'Our ingredients are the foundation for formulations across beauty and personal care.';

  return `<div class="wrap ab-page">

  <!-- HERO + QUICK HIGHLIGHTS -->
  <section class="ab-hero">
    ${hexBackdrop}
    <div class="ab-hero-copy">
      ${heading('about', copy, overview)}
    </div>

    <ul class="ab-hero-pills" role="list">
      ${heroHighlights.map(({ icon, value, label }) => `<li>
        ${aboutSvg(icon)}
        <div>
          <strong>${esc(value)}</strong>
          <span>${esc(label)}</span>
        </div>
      </li>`).join('')}
    </ul>
  </section>

  <!-- BENTO ROW 1: ABOUT & OUR STORY + OUR VISION -->
  ${(about || aboutDetails || story || vision) ? `<section class="ab-bento-top" aria-labelledby="ab-about-title">
    ${(about || aboutDetails || story) ? `<article class="ab-card ab-card-story">
      <div class="ab-card-kicker">Nirvikalpa Pharmachem Pvt. Ltd.</div>
      <h2 id="ab-about-title">${esc(aboutTitle)}</h2>
      ${about ? `<p class="ab-lead">${about}</p>` : ''}
      ${aboutDetails ? `<p class="ab-body-text">${aboutDetails}</p>` : ''}
      ${story ? `<div class="ab-story">
        <h3>${esc(storyTitle)}</h3>
        <p>${esc(story)}</p>
      </div>` : ''}
    </article>` : ''}

    <aside class="ab-card ab-card-vision" aria-labelledby="ab-vision-title">
      ${hexBackdrop}
      <div class="ab-vision-badge">
        ${aboutSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>')}
      </div>
      <h2 id="ab-vision-title">${esc(visionTitle)}</h2>
      <p class="ab-vision-text">${esc(vision)}</p>
    </aside>
  </section>` : ''}

  <!-- SECTION 2: OUR MISSION (4-COLUMN PILLARS) -->
  <section class="ab-section" aria-labelledby="ab-mission-title">
    <header class="ab-section-head">
      <h2 id="ab-mission-title">${esc(missionTitle)}</h2>
      <p>${esc(missionIntro)}</p>
    </header>

    <ol class="ab-mission-grid" role="list">
      ${mission.map((item, i) => `<li>
        <div class="ab-mission-top">
          ${aboutSvg(missionIcons[i % missionIcons.length])}
          <span class="ab-num" aria-hidden="true">${number(i)}</span>
        </div>
        <p>${esc(item)}</p>
      </li>`).join('')}
    </ol>
  </section>

  <!-- SECTION 3: WHY CHOOSE US? (2x2 BENTO GRID) -->
  ${strengths.length ? `<section class="ab-section" aria-labelledby="ab-why-title">
    <header class="ab-section-head">
      <h2 id="ab-why-title">${esc(whyTitle)}</h2>
      <p>${esc(whyIntro)}</p>
    </header>

    <ul class="ab-why-grid" role="list">
      ${strengths.map(([title, body]) => `<li>
        ${aboutIcon(title, strengthIcons)}
        <div class="ab-why-copy">
          <h3>${esc(title)}</h3>
          <p>${esc(body || aboutPick(title, strengthText))}</p>
        </div>
      </li>`).join('')}
    </ul>
  </section>` : ''}

  <!-- SECTION 4: INDUSTRIES WE SERVE (3-COLUMN SHOWCASE) -->
  <section class="ab-section" aria-labelledby="ab-industries-title">
    <header class="ab-section-head">
      <h2 id="ab-industries-title">${esc(industriesTitle)}</h2>
      <p>${esc(industriesIntro)}</p>
    </header>

    <ul class="ab-industries-grid" role="list">
      ${industries.map(([title, body]) => `<li>
        ${aboutIcon(title, industryIcons)}
        <div class="ab-ind-copy">
          <h3>${esc(title)}</h3>
          <p>${esc(body || aboutPick(title, industryText))}</p>
        </div>
      </li>`).join('')}
    </ul>
  </section>

  <!-- BOTTOM CTA BANNER -->
  <section class="ab-cta">
    ${hexBackdrop}
    <div class="ab-cta-copy">
      <h2>Looking for the right ingredient?</h2>
      <p>Tell us about your formulation and our team will get back to you.</p>
    </div>
    <div class="ab-cta-actions">
      ${button('Send an enquiry', enquiryPath, 'light')}
    </div>
  </section>

</div>`;
}