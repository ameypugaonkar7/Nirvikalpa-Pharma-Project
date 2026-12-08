import { renderIndustrialPage } from '../assets/industrial-page.js';

export const content = Object.freeze({
  'manufacturing.eyebrow': 'Manufacturing',
  'manufacturing.title': 'Specialized equipment.\nPractical scale-up.',
  'manufacturing.intro': 'Our facility supports the development and manufacture of specialty chemical and cosmetic ingredients.',
  'manufacturing.sectionTitle': 'Equipment and laboratories',
  'manufacturing.items': 'Reaction systems | Stainless steel pressure reactor with hydrogenation provision, glass reactors and a hydrogenator.\nVacuum drying | Rotary cone vacuum dryer (RCVD) and vacuum tray dryer.\nSeparation | Industrial centrifuges for isolation and separation.\nPurification | Specialized processing and purification capabilities.\nR&D laboratory | Ingredient development and process optimization.\nAnalytical development | Analytical method development and validation for starting materials and finished products at In-house lab or Govt. approved Labs',
});

export function render(copy, raw) {
  return renderIndustrialPage('manufacturing', copy, raw);
}
