import { hero, productCard } from './assets/pages.js';

export const content = Object.freeze({
  'home.eyebrow': 'Specialty cosmetic ingredients',
  'home.title': 'Innovating specialty\ningredients for a\nbetter tomorrow.',
  'home.intro': 'We develop and manufacture specialty ingredients for personal care, cosmetics and pharmaceuticals from our facility in Paithan, Maharashtra.',
  'home.featureTitle': 'Featured ingredients',
});

export function render(copy, products) {
  const featured = products.filter(product => product.featured === true).slice(0, 3);
  return `${hero('home', copy)}
${featured.length ? `<section class="wrap section">
<p class="eyebrow">The product edit</p>
<div class="section-heading">
<h2>${copy('home.featureTitle')}</h2>
<a href="/products/">View all products</a>
</div>
<div class="catalogue">${featured.map(productCard).join('')}</div>
</section>` : ''}`;
}
