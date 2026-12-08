import { esc, hero, number } from '../assets/pages.js';

export const content = Object.freeze({
  'quality.eyebrow': 'Quality assurance',
  'quality.title': 'Quality is our\ncommitment.',
  'quality.intro': 'Quality checks are part of how we develop and manufacture our ingredients, from raw material evaluation to finished product testing.',
  'quality.sectionTitle': 'How we check quality',
  'quality.sectionSubtitle': 'Our end-to-end quality assurance and validation lifecycle',
});

const qualityStages = [
  {
    title: 'Raw material quality evaluation',
    checks: [
      'Vendor traceability',
      'Identification testing',
      'Purity testing',
      'Visual inspection'
    ]
  },
  {
    title: 'In-process quality evaluation',
    checks: [
      'Visual inspection',
      'Purity testing',
      'Thin Layer chromatography',
      'Impurity testing'
    ]
  },
  {
    title: 'Finished product quality evaluation',
    checks: [
      'Visual inspection',
      'Identity testing',
      'Moisture /LOD evaluation',
      'Melting point determination',
      'Purity testing by HPLC / GC',
      'Impurity testing by HPLC / GC / TLC',
      'Microbial limit test evaluation',
      'Other material specific testing'
    ]
  },
  {
    title: 'Batch traceability and documentation',
    checks: []
  },
  {
    title: 'Regulatory and customer requirements',
    checks: []
  }
];

const stageIcons = [
  // 01: Raw Material
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21V11m0 0c0-4.4 3.6-8 8-8 0 4.4-3.6 8-8 8Zm0 2c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6Z"/></svg>`,
  // 02: In-Process Flask
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3h6m-4 0v5.5L5.4 18.2A2 2 0 0 0 7.1 21h9.8a2 2 0 0 0 1.7-2.8L13 8.5V3m-5.5 11h9"/></svg>`,
  // 03: Finished Product / Testing
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5h6m-6 8 2 2 4-4"/></svg>`,
  // 04: Batch Traceability
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Zm5.3-2.2L21 21M8 10.5h5M10.5 8v5"/></svg>`,
  // 05: Regulatory & Compliance
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3 4 6.5v5.5c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V6.5L12 3Zm-3 9.5 2 2 4-4"/></svg>`
];

export function render(copy) {
  const sectionTitle = copy('quality.sectionTitle').trim() || 'How we check quality';
  const sectionSubtitle = (copy('quality.sectionSubtitle') || '').trim();

  return `${hero('quality', copy)}
<section id="quality-process" class="wrap section">
  <header class="quality-section-head">
    <h2>${esc(sectionTitle)}</h2>
    ${sectionSubtitle ? `<p class="quality-section-sub">${esc(sectionSubtitle)}</p>` : ''}
  </header>

  <ol class="quality-steps" role="list">
    ${qualityStages.map(({ title, checks }, i) => `
    <li class="quality-step${checks.length ? '' : ' is-milestone'}" style="--step-index: ${i};">
      <div class="quality-step-marker" aria-hidden="true">
        <span class="quality-step-number">${number(i)}</span>
      </div>

      <article class="quality-step-card">
        <div class="quality-card-head">
          <span class="quality-card-icon" aria-hidden="true">${stageIcons[i] || stageIcons[0]}</span>
          <h3>${esc(title)}</h3>
        </div>

        ${checks.length
          ? `<ul class="quality-checks" role="list">${checks.map(check => `<li>${esc(check)}</li>`).join('')}</ul>`
          : ''}
      </article>
    </li>`).join('')}
  </ol>
</section>`;
}