import { esc, hero, number } from '../assets/pages.js';

export const content = Object.freeze({
  'quality.eyebrow': 'Quality assurance',
  'quality.title': 'Quality is our\ncommitment.',
  'quality.intro': 'Quality checks are part of how we develop and manufacture our ingredients, from raw material evaluation to finished product testing.',
  'quality.sectionTitle': 'How we check quality',
  'quality.items': 'Raw material quality evaluation\nIn-process quality monitoring\nFinished product testing\nBatch traceability and documentation\nRegulatory and customer requirements',
});

const defaultSteps = [
  'Raw material quality evaluation',
  'In-process quality monitoring',
  'Finished product testing',
  'Batch traceability and documentation',
  'Regulatory and customer requirements'
];

const connector = `<svg class="quality-arrow" aria-hidden="true" focusable="false" viewBox="0 0 44 44">
<path d="M4 7C25 13 19 31 40 37M29 41l11-4-6-10"/>
</svg>`;

export function render(copy, raw) {
  const supplied = (raw['quality.items'] || '').split('\n').map(line => line.trim()).filter(Boolean);
  const steps = supplied.length ? supplied : defaultSteps;
  return `${hero('quality', copy)}
<section id="quality-process" class="wrap section">
<h2>${copy('quality.sectionTitle').trim() || 'How we check quality'}</h2>
<ol class="quality-steps" role="list">
${steps.map((step, i) => `<li class="quality-step">
<div class="quality-step-card"><h3>${esc(step)}</h3></div>
<div class="quality-step-marker" aria-hidden="true"><span class="quality-step-number">${number(i)}</span></div>
${i < steps.length - 1 ? connector : ''}
</li>`).join('')}
</ol>
</section>`;
}
