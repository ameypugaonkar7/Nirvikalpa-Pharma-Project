import { renderProductDialogDetails } from './pages.js';

export const productDialog = `<dialog class="product-dialog" id="product-dialog" aria-labelledby="product-dialog-title">
  <form method="dialog" class="product-dialog-close"><button class="btn secondary" autofocus>Close</button></form>
  <div class="product-dialog-body"></div>
</dialog>`;

export async function revealProductCoa(root) {
  const pdf = root.querySelector('[data-coa-pdf]');
  if (!pdf) return;
  const request = root.querySelector('[data-coa-request]');
  const url = pdf.querySelector('a').getAttribute('href');
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(5000) });
    // A hosting fallback can return HTML with status 200 for a missing file.
    if (response.ok && /^application\/pdf(?:\s*;|$)/i.test(response.headers.get('Content-Type') || '')) {
      pdf.hidden = false;
      request.hidden = true;
    }
  } catch { /* Leave the enquiry option visible if the file check fails. */ }
}

export function bindProductImageFallback(main) {
  main.addEventListener('error', ({ target }) => {
    if (!target.matches?.('img[data-product-image]')) return;
    const fallback = target.nextElementSibling;
    if (fallback?.tagName === 'TEMPLATE') target.replaceWith(fallback.content.cloneNode(true));
  }, true);
}

export function bindProductDialog(main, products) {
  const dialog = main.querySelector('#product-dialog');
  if (typeof dialog?.showModal !== 'function') return;
  const body = dialog.querySelector('.product-dialog-body');
  let trigger;
  dialog.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
  main.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[data-product-id]');
    if (!link) return;
    const product = products.find(p => p.id === link.dataset.productId);
    if (!product) return;
    body.innerHTML = renderProductDialogDetails(product);
    trigger = link;
    dialog.showModal();
    dialog.scrollTop = 0;
    event.preventDefault();
    void revealProductCoa(body);
  });
}
