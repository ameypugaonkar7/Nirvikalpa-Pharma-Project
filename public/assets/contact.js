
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

  const maps = encodeURIComponent('19.538592437288585,75.38074077467658');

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
        <p class="muted">MIDC Paithan, Maharashtra</p>

        <iframe
          title="Google Maps: Paithan MIDC"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3760.0703642435997!2d75.38074077467658!3d19.538592437288585!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdb13fe278b987f%3A0xe11e714fb1c3134b!2sPaithan%20Midc!5e0!3m2!1sen!2sin!4v1796581625406!5m2!1sen!2sin"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin">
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

  const panel = document.querySelector('#enquiry');
  const fields = form.querySelector('fieldset');
  const status = document.querySelector('#enquiry-status');
  const submit = form.querySelector('button[type="submit"]');
  const submitLabel = submit.textContent.trim();
  const codeSelect = form.querySelector('[name="countryCode"]');
  const codeValue = form.querySelector('.phone-code-value');

  const say = (text, kind = '') => {
    status.textContent = text;
    status.className = kind ? `status ${kind}` : 'status';
  };

  const showCode = () => {
    codeValue.textContent = codeSelect.value || 'Other';
  };
  codeSelect.addEventListener('change', showCode);
  showCode();

  if (!enabled) {
    say('Enquiries are temporarily unavailable. Please contact our team directly.', 'error');
  }

  const showThanks = (name, email, reference, confirmationSent) => {
    panel.querySelector('.enquiry-success')?.remove();

    const box = document.createElement('div');
    box.className = 'enquiry-success';
    box.innerHTML = `
      <svg class="enquiry-success-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-7"/>
      </svg>
      <h2 tabindex="-1">Thank you, ${esc(name)}</h2>
      <p>We have received your enquiry and our team will get back to you shortly.</p>
      <p class="enquiry-reference">Reference <code>${esc(reference)}</code></p>
      <p class="muted">${
        confirmationSent
          ? `A confirmation email has been sent to ${esc(email)}. If you can't find it, check your spam folder.`
          : 'Your enquiry is saved. We could not confirm that a confirmation email was sent, but our team will contact you.'
      }</p>
      <div class="actions">
        <a class="btn primary" href="/products/">Explore our products</a>
        <button type="button" class="btn secondary" data-again>Send another enquiry</button>
      </div>`;

    panel.append(box);
    panel.classList.add('sent');
    box.querySelector('h2').focus();

    box.querySelector('[data-again]').addEventListener('click', () => {
      box.remove();
      panel.classList.remove('sent');
      say('');
      form.querySelector('[name="name"]').focus();
    });
  };

  let lastPayload = null;
  let requestId = null;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!enabled || fields.disabled) return;

    const { countryCode, ...payload } = Object.fromEntries(new FormData(form));

    if (!payload.name.trim() || !payload.message.trim()) {
      say('Enter your name and a message before sending.', 'error');
      return;
    }

    const phone = payload.phone.trim();
    if (phone && !countryCode && !phone.startsWith('+')) {
      say('Enter your full phone number starting with + and the country code, or select a country code.', 'error');
      return;
    }
    payload.phone = phone && !phone.startsWith('+') ? `${countryCode} ${phone}` : phone;

    if (JSON.stringify(payload) !== lastPayload) {
      requestId = crypto.randomUUID();
      lastPayload = JSON.stringify(payload);
    }

    fields.disabled = true;
    submit.textContent = 'Sending…';
    say('Sending your enquiry…', 'sending');

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId }),
        signal: AbortSignal.timeout(11000)
      });

      const result = await response.json();

      if (!response.ok || result.ok !== true || result.reference !== requestId) {
        say(
          result.message ||
            "We couldn't confirm your enquiry. Your details are still in the form, so you can try again or contact us directly.",
          'error'
        );
        return;
      }

      const name = payload.name.trim();
      const email = payload.email.trim();

      form.reset();
      showCode();
      lastPayload = null;
      requestId = null;
      say('');

      showThanks(name, email, result.reference, result.confirmationSent === true);

    } catch {
      say(
        "We couldn't confirm your enquiry. Your details are still in the form, so you can try again or contact us directly.",
        'error'
      );
    } finally {
      fields.disabled = false;
      submit.textContent = submitLabel;
    }
  });
}
