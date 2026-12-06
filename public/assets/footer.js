
import { contactLinks } from './contact.js';
import { enquiryPath, esc } from './pages.js';

export function renderFooter(routes, page, content = {}) {
  const { phones, emails } = contactLinks(content);
  const address = esc(content['contact.address']);

  return `<div class="wrap foot">
    <div class="foot-grid">

      <div class="foot-brand">
        <a href="/" class="foot-logo">
          <img
            src="/assets/artwork/logo.png"
            width="410"
            height="146"
            alt="Nirvikalpa Pharmachem Pvt. Ltd. Home">
        </a>
        <p>Specialty ingredients for personal care, cosmetics and pharmaceuticals.</p>
      </div>

      <nav class="foot-nav" aria-labelledby="foot-pages">
        <h2 id="foot-pages">Explore</h2>
        <ul>
          ${routes.map(([id, path, label]) =>
            `<li>
              <a href="${esc(path)}"${
                id === page ? ' aria-current="page"' : ''
              }>${esc(label)}</a>
            </li>`
          ).join('')}
        </ul>
      </nav>

      <div class="foot-contact">
        <h2>Get in touch</h2>
        <address>
          ${address ? `<p class="foot-address">${address}</p>` : ''}
          ${phones ? `<p>${phones}</p>` : ''}
          ${emails ? `<p>${emails}</p>` : ''}
        </address>

        <a class="foot-enquiry"
           href="${esc(enquiryPath)}"${
             page === 'enquiry' ? ' aria-current="page"' : ''
           }>
          Send an enquiry
        </a>
      </div>

    </div>

    <p class="foot-bottom">
      © ${new Date().getFullYear()} Nirvikalpa Pharmachem Pvt. Ltd.
    </p>
  </div>`;
}
