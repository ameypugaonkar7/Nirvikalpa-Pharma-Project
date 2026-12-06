
import { esc, heading } from './pages.js';

const defaultDialCode = '+91';

const dialCodes = [
  ['India', '+91'], ['Australia', '+61'], ['Bangladesh', '+880'],
  ['China', '+86'], ['France', '+33'], ['Germany', '+49'],
  ['Indonesia', '+62'], ['Japan', '+81'], ['Malaysia', '+60'],
  ['Nepal', '+977'], ['Saudi Arabia', '+966'], ['Singapore', '+65'],
  ['South Africa', '+27'], ['South Korea', '+82'],
  ['Sri Lanka', '+94'], ['UAE', '+971'], ['UK', '+44'],
  ['US / Canada', '+1']
];

function links(value, scheme, validate, normalize = v => v) {
  return (value || '')
    .split('\n')
    .map(v => v.trim())
    .filter(Boolean)
    .map(v => {
      const target = normalize(v);

      return validate.test(target)
        ? `<a href="${scheme}:${esc(target)}">${esc(v)}</a>`
        : esc(v);
    })
    .join('<br>');
}

export function contactLinks(raw) {
  return {
    phones: links(
      raw['contact.phones'],
      'tel',
      /^\+?[0-9]{7,16}$/,
      value => value.replace(/[\s().-]/g, '')
    ),
    emails: links(
      raw['contact.emails'],
      'mailto',
      /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i
    )
  };
}

export function contact(copy, raw) {
  const { phones, emails } = contactLinks(raw);

  const address =
    raw['contact.address']?.trim() || 'B-63 MIDC Paithan';

  const maps = encodeURIComponent(
    address.replace(/\s*\n\s*/g, ', ')
  );

  return `<div class="wrap contact-page">
    <section class="page-title">
      ${heading('contact', copy)}
    </section>

    <div class="contact-grid">
      <section class="panel contact-details">
        <p class="eyebrow">Nirvikalpa Pharmachem Pvt. Ltd.</p>
        <h2>Speak with our team</h2>

        <dl>
          <div>
            <dt class="label">Contact person</dt>
            <dd>${copy('contact.person')}</dd>
          </div>

          <div>
            <dt class="label">Phone</dt>
            <dd>${phones}</dd>
          </div>

          <div>
            <dt class="label">Email</dt>
            <dd>${emails}</dd>
          </div>

          <div>
            <dt class="label">Address</dt>
            <dd>${copy('contact.address')}</dd>
          </div>
        </dl>

        <a class="card-link"
           href="https://www.google.com/maps/dir/?api=1&amp;destination=${maps}">
          Get directions
        </a>
      </section>

      <section class="panel contact-map">
        <h2>Our location</h2>
        <p class="muted">Area map of MIDC Paithan</p>

        <iframe
          title="OpenStreetMap: MIDC Paithan area"
          src="https://www.openstreetmap.org/export/embed.html?bbox=75.365,19.530,75.407,19.565&amp;layer=mapnik"
          loading="lazy"
          referrerpolicy="no-referrer">
        </iframe>
      </section>
    </div>
  </div>`;
}

export function renderEnquiry(copy, products, enabled, selected) {
  return `<div class="wrap enquiry-page">
    <section class="page-title">
      <p class="eyebrow">Product and general enquiries</p>
      <h1>Send an enquiry</h1>
      <p class="intro">
        Tell us what you need, or
        <a href="/contact/">contact our team</a> directly.
      </p>
    </section>

    <section id="enquiry" class="panel enquiry-panel"
             aria-label="Enquiry form">

      <p class="muted">Fields marked * are required.</p>

      <form id="enquiry-form" method="post" action="/api/enquiry">
        <fieldset class="fields">
          <legend class="trap">Enquiry details</legend>

          <div class="form-grid">

            <label>
              Name *
              <input name="name" autocomplete="name"
                     required maxlength="100"
                     placeholder="Your name">
            </label>

            <label>
              Email *
              <input name="email" type="email"
                     autocomplete="email" required
                     maxlength="254"
                     placeholder="you@company.com">
            </label>

            <label>
              Company
              <input name="company" autocomplete="organization"
                     maxlength="120"
                     placeholder="Company name">
            </label>

            <div class="phone-fields">
              <label for="enquiry-phone">Phone (optional)</label>

              <div class="phone-control">
                <div class="phone-code">
                  <span class="phone-code-value" aria-hidden="true">
                    ${defaultDialCode}
                  </span>

                  <select name="countryCode"
                          aria-label="Country calling code"
                          autocomplete="tel-country-code">

                    ${dialCodes.map(([country, code]) =>
                      `<option value="${code}"${
                        code === defaultDialCode ? ' selected' : ''
                      }>${country} (${code})</option>`
                    ).join('')}

                    <option value="">Other (enter + code)</option>
                  </select>
                </div>

                <input id="enquiry-phone" name="phone"
                       type="tel" autocomplete="tel-national"
                       maxlength="35"
                       placeholder="Phone number">
              </div>
            </div>

            <label class="wide">
              Product of interest
              <select name="productId">
                <option value="">General enquiry</option>

                ${products.map(p =>
                  `<option value="${esc(p.id)}"${
                    p.id === selected ? ' selected' : ''
                  }>${esc(p.name)}</option>`
                ).join('')}
              </select>
            </label>

            <label class="wide">
              Message *
              <textarea name="message" required rows="4"
                        maxlength="3000"
                        placeholder="How can we help?"></textarea>
            </label>

            <label class="trap" aria-hidden="true">
              Leave this blank
              <input name="website" tabindex="-1"
                     autocomplete="off" maxlength="200">
            </label>

          </div>

          <button type="submit" class="btn primary"${
            enabled ? '' : ' disabled'
          }>
            Send enquiry
          </button>
        </fieldset>

        <p class="muted">${copy('contact.privacy')}</p>
        <p id="enquiry-status" class="status" role="status"></p>
      </form>
    </section>
  </div>`;
}

export function bindEnquiry(enabled) {
  const form = document.querySelector('#enquiry-form');

  if (!form) return;

  const fields = form.querySelector('fieldset');
  const status = document.querySelector('#enquiry-status');
  const codeSelect = form.querySelector('[name="countryCode"]');
  const codeValue = form.querySelector('.phone-code-value');

  const showCode = () => {
    codeValue.textContent = codeSelect.value || 'Other';
  };

  codeSelect.addEventListener('change', showCode);
  showCode();

  let lastPayload = null;
  let requestId = null;

  form.addEventListener('submit', async event => {
    event.preventDefault();

    if (!enabled || fields.disabled) return;

    const { countryCode, ...payload } =
      Object.fromEntries(new FormData(form));

    if (!payload.name.trim() || !payload.message.trim()) {
      status.textContent =
        'Enter your name and a message before sending.';
      return;
    }

    const phone = payload.phone.trim();

    if (phone && !countryCode && !phone.startsWith('+')) {
      status.textContent =
        'Enter your full phone number starting with + and the country code, or select a country code.';
      return;
    }

    payload.phone =
      phone && !phone.startsWith('+')
        ? `${countryCode} ${phone}`
        : phone;

    if (JSON.stringify(payload) !== lastPayload) {
      requestId = crypto.randomUUID();
      lastPayload = JSON.stringify(payload);
    }

    fields.disabled = true;
    status.textContent = 'Sending your enquiry';

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...payload,
          requestId
        }),
        signal: AbortSignal.timeout(11000)
      });

      const result = await response.json();

      if (
        !response.ok ||
        result.ok !== true ||
        result.reference !== requestId
      ) {
        status.textContent =
          result.message ||
          'We couldn\'t confirm your enquiry. Retry without changing the form, or contact us directly.';
        return;
      }

      form.reset();
      showCode();

      lastPayload = null;
      requestId = null;

      status.textContent =
        `Thanks, your enquiry has been received. Reference: ${result.reference}.` +
        (
          result.confirmationSent
            ? ' We\'ve sent a confirmation email.'
            : ' We couldn\'t confirm that a confirmation email was sent.'
        );

    } catch {
      status.textContent =
        'We couldn\'t confirm your enquiry. Retry without changing the form, or contact us directly.';

    } finally {
      fields.disabled = false;
    }
  });
}
