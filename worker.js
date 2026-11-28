// Cloudflare Worker. Static pages are served from dist/ by Cloudflare; this script only handles /api/form,
// which receives the contact and referral forms and emails them to the practice via Resend (https://resend.com).
//
// Secrets to set in Cloudflare (Workers > emergency-dentist > Settings > Variables and secrets):
//   RESEND_API_KEY  your Resend API key
//   FORM_TO         where submissions go, e.g. reception@yourdomain.co.uk
//   FORM_FROM       a sender on a domain verified in Resend, e.g. website@yourdomain.co.uk

const FIELDS = {
  contact: { subject: 'Website message', required: ['name', 'email', 'message'],
    labels: { name: 'Name', email: 'Email', phone: 'Phone', message: 'Message' } },
  referral: { subject: 'Dentist referral', required: ['patient_name', 'patient_phone', 'dentist_name', 'dentist_phone', 'dentist_email', 'case_details'],
    labels: { patient_name: 'Patient name', patient_phone: 'Patient phone', patient_email: 'Patient email', patient_address: 'Patient address',
      dentist_name: 'Dentist name', dentist_phone: 'Dentist phone', dentist_email: 'Dentist email', dentist_address: 'Practice address', case_details: 'Case details' } },
};

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function handleForm(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  let data;
  try { data = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const form = FIELDS[data['form-name']];
  if (!form) return json({ error: 'Unknown form' }, 400);
  if (data['bot-field']) return json({ ok: true }); // honeypot filled in: quietly ignore spam bots

  const missing = form.required.filter(k => !String(data[k] ?? '').trim());
  if (missing.length) return json({ error: 'Missing fields', missing }, 400);
  const emails = Object.keys(form.labels).filter(k => k.includes('email') && data[k]);
  if (emails.some(k => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data[k]))) return json({ error: 'Invalid email' }, 400);

  const rows = Object.entries(form.labels).filter(([k]) => String(data[k] ?? '').trim())
    .map(([k, label]) => [label, String(data[k]).slice(0, 5000)]);
  const name = data.name || data.dentist_name;
  const replyTo = data.email || data.dentist_email;

  if (!env.RESEND_API_KEY || !env.FORM_TO || !env.FORM_FROM) return json({ error: 'Email not configured' }, 503);

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.FORM_FROM, to: env.FORM_TO.split(',').map(s => s.trim()), reply_to: replyTo,
      subject: `${form.subject} from ${name}`,
      text: rows.map(([l, v]) => `${l}: ${v}`).join('\n\n'),
      html: `<table cellpadding="8" style="font-family:sans-serif;font-size:15px">${rows.map(([l, v]) => `<tr><th align="left" valign="top" style="color:#545775">${esc(l)}</th><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`,
    }),
  });
  if (!res.ok) { console.log('Resend error', res.status, await res.text()); return json({ error: 'Could not send' }, 502); }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/form') return handleForm(request, env);
    return env.ASSETS.fetch(request);
  },
};
