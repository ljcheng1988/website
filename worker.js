/**
 * WAXSAM website: static assets + inquiry form endpoint.
 *
 * POST /api/inquiry accepts JSON or form-encoded data, validates it and
 * forwards the inquiry by email. Credentials are Cloudflare Worker secrets,
 * never committed to this repository:
 *   - Web3Forms: npx wrangler secret put WEB3FORMS_ACCESS_KEY
 *   - or Resend: npx wrangler secret put RESEND_API_KEY
 *                (optional MAIL_FROM and INQUIRY_TO vars/secrets)
 */

const MAX_BODY = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const hits = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function clean(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function allow(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) {
    for (const [key, times] of hits) {
      if (!times.some(t => now - t < RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== '/api/inquiry') {
      return env.ASSETS
        ? env.ASSETS.fetch(request)
        : new Response('Not found', { status: 404 });
    }

    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Use POST to send an inquiry.' }, 405);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!allow(ip)) {
      return json({ ok: false, error: 'Too many requests. Please try again later or message us on WhatsApp.' }, 429);
    }

    let raw;
    try {
      raw = await request.text();
    } catch {
      return json({ ok: false, error: 'Could not read the form.' }, 400);
    }
    if (raw.length > MAX_BODY) {
      return json({ ok: false, error: 'Message is too long.' }, 413);
    }

    let data;
    try {
      data = (request.headers.get('content-type') || '').includes('application/json')
        ? JSON.parse(raw)
        : Object.fromEntries(new URLSearchParams(raw));
    } catch {
      return json({ ok: false, error: 'Invalid form data.' }, 400);
    }

    // Hidden honeypot: silently accept bot submissions.
    if (clean(data.website, 200)) return json({ ok: true });

    const name = clean(data.name, 120);
    const email = clean(data.email, 180);
    const company = clean(data.company, 160);
    const interest = clean(data.interest, 160);
    const message = clean(data.message, 4000);

    if (!name || !isEmail(email) || !message) {
      return json({ ok: false, error: 'Please enter your name, a valid email and your message.' }, 400);
    }

    const subject = 'Website inquiry — ' + (interest || 'General') + ' — ' + name;
    const text = [
      'New inquiry from www.waxsam.com',
      '',
      'Name: ' + name,
      'Email: ' + email,
      'Company: ' + (company || '-'),
      'Interested in: ' + (interest || '-'),
      '',
      'Message:',
      message
    ].join('\n');

    try {
      if (env.WEB3FORMS_ACCESS_KEY) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: env.WEB3FORMS_ACCESS_KEY,
            subject: subject,
            from_name: 'WAXSAM Website',
            name: name,
            email: email,
            company: company || '-',
            interest: interest || '-',
            message: message
          })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.success) {
          const bodyText = await res.text().catch(() => '');
          return json({ ok: false, error: 'Delivery failed. Please message us on WhatsApp.', upstream: { status: res.status, body: bodyText.slice(0, 300), parsed: out } }, 502);
        }
      } else if (env.RESEND_API_KEY) {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + env.RESEND_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: env.MAIL_FROM || 'onboarding@resend.dev',
            to: [env.INQUIRY_TO || 'waxsam@outlook.com'],
            reply_to: email,
            subject: subject,
            text: text
          })
        });
        if (!res.ok) {
          return json({ ok: false, error: 'Delivery failed. Please message us on WhatsApp.' }, 502);
        }
      } else {
        return json({
          ok: false,
          error: 'The inquiry form is being configured. Please message us on WhatsApp in the meantime.'
        }, 503);
      }
      return json({ ok: true });
    } catch {
      return json({ ok: false, error: 'Delivery failed. Please message us on WhatsApp.' }, 502);
    }
  }
};
