import { renderIndustrialPage } from '../assets/industrial-page.js';

export const content = Object.freeze({
  'research.eyebrow': 'Research & development',
  'research.title': 'Innovation through\nresearch.',
  'research.intro': 'We develop specialty ingredients, improve manufacturing processes and create new solutions for cosmetic and personal care formulations.',
  'research.sectionTitle': 'Research focus areas',
  'research.items': 'Cosmetic actives | Development of ingredients for cosmetic formulations.\nEncapsulation | Encapsulation and controlled delivery technologies.\nWater-soluble systems | Active ingredient systems for aqueous formulations.\nProcess scale-up | Process optimization with manufacturing in mind.\nAnalytical development | Analytical methods and product quality development.',
});

export function render(copy, raw) {
  return renderIndustrialPage('research', copy, raw);
}
