import { esc, hero, number, titledItems } from './pages.js';

export function renderIndustrialPage(page, copy, raw) {
  const items = (raw[`${page}.items`] || '').split('\n').map(line => line.trim()).filter(Boolean);
  const modifier = page === 'research' ? 'research-focus' : 'manufacturing-focus';
  return `${hero(page, copy)}
<section class="wrap section ${modifier}">
<h2>${copy(`${page}.sectionTitle`)}</h2>
<ol class="numbered">
${titledItems(items).map(([title, body], i) => `<li>
<span class="label" aria-hidden="true">${number(i)}</span>
<h3>${esc(title)}</h3>${body ? `<p>${esc(body)}</p>` : ''}
</li>`).join('')}
</ol>
${raw[`${page}.note`] ? `<p class="callout">${copy(`${page}.note`)}</p>` : ''}
</section>`;
}
