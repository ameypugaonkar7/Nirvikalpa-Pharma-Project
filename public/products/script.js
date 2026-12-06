import { callout, heading, productCard } from '../assets/pages.js';

export const content = Object.freeze({
  'products.eyebrow': 'Product portfolio',
  'products.title': 'Cosmetic active ingredients',
  'products.intro': 'Ingredients for brightening, hydration, antioxidant care and UV-filter formulations.',
  'products.docsTitle': 'Need a specification or sample COA?',
  'products.docsBody': "Tell us the ingredient you're interested in. Our team can share approved specifications, packaging information and a sample certificate of analysis when available.",
});

export function render(copy, products, available) {
  const status = available
    ? 'No products are listed here yet.'
    : 'The product catalogue is temporarily unavailable. Please contact our team.';

  return `<div class="wrap">
<section class="page-title">${heading('products', copy)}</section>
<section aria-label="Product catalogue">
<div class="catalogue-heading"><p class="entry-count">
${products.length} ${products.length === 1 ? 'ingredient' : 'ingredients'}
</p></div>
${products.length
      ? `<div class="catalogue">${products.map(productCard).join('')}</div>`
      : `<p class="muted">${status}</p>`}
</section>
<div class="product-docs">${callout(copy, 'products', 'Request product documents')}</div>
</div>`;
}
