import { ntsEmail } from '../../src/contact.js';
import { assistantTasks, budgets, coverages, fieldLabels, planOptions, serviceOptions, validZip } from '../../src/quote.js';
import { readFields, sendNotification } from '../_shared/forms.js';
import { track } from '../_shared/analytics.js';

export async function handleQuote(request, env, send = fetch) {
  const url = new URL(request.url);
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  function reply(status, message, errors = []) {
    if (request.headers.get('accept')?.includes('application/json')) {
      return Response.json({ message, errors }, { status, headers });
    }
    const details = errors.map(key => '<li>' + fieldLabels[key] + '</li>').join('');
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Consultation request</title><main><h1>Consultation request</h1><p>${message}</p>${details ? '<ul>' + details + '</ul>' : ''}<p><a href="/request-a-quote/">Return to the consultation form</a></p></main></html>`, {
      status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" },
    });
  }

  if (request.method !== 'POST') return reply(405, 'Use the consultation form to send a request.');
  if (request.headers.get('origin') !== url.origin) return reply(403, 'Please submit from the Nemunas website.');
  let data;
  try {
    data = await readFields(request, 40000);
  } catch (error) {
    return error instanceof RangeError ? reply(413, 'Your request is too long.') : reply(400, 'Please submit a valid form.');
  }

  const read = key => (data.get(key) ?? '').trim();
  if (read('website')) return reply(400, 'Your request could not be accepted.');
  const name = read('name');
  const business = read('business');
  const email = read('email');
  const phone = read('phone');
  const service = serviceOptions.find(([slug]) => slug === read('service'));
  const plan = read('plan');
  const zip = read('zip');
  const coverage = read('coverage');
  const tasks = [...new Set(data.getAll('tasks'))];
  const other = read('other');
  const budget = read('budget');
  const date = read('date');
  const description = read('description');
  const privacy = read('privacy');
  const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
  const digits = phone.replace(/\D/g, '');
  const valid = {
    name: name.length > 0 && name.length <= 120,
    business: business.length > 0 && business.length <= 160,
    email: email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    phone: phone.length <= 32 && /^\+?[\d(). -]+$/.test(phone) && digits.length >= 7 && digits.length <= 15,
    service: Boolean(service),
    plan: service?.[0] !== 'website-development' || !plan || planOptions.includes(plan),
    zip: service?.[0] !== 'it-solutions' || !zip || validZip.test(zip),
    coverage: service?.[0] !== 'ai-receptionists' || coverages.includes(coverage),
    tasks: service?.[0] !== 'ai-receptionists' || (tasks.length > 0 && tasks.every(task => assistantTasks.includes(task))),
    other: service?.[0] !== 'other' || (other.length > 0 && other.length <= 200),
    budget: budgets.includes(budget),
    date: !date || (Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date && date >= '1900-01-01'),
    description: description.length >= 10 && description.length <= 5000,
    privacy: privacy === 'yes',
  };
  const errors = Object.keys(valid).filter(key => !valid[key]);
  if (errors.length) return reply(400, 'Please review the highlighted fields.', errors);

  if (!env.RESEND_API_KEY || !env.REQUEST_FROM_EMAIL || !env.TURNSTILE_SECRET_KEY) {
    return reply(503, `Online requests are temporarily unavailable. Please email ${ntsEmail}.`);
  }
  const token = read('cf-turnstile-response');
  if (!token || token.length > 2048) return reply(400, 'Complete the spam check and try again.');
  try {
    const verification = await send('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
    });
    if (!verification.ok) throw new Error('Verification unavailable');
    const result = await verification.json();
    if (!result.success || result.hostname !== url.hostname || result.action !== 'quote') {
      return reply(400, 'The spam check expired or failed. Please try it again.');
    }
  } catch {
    return reply(503, 'The spam check is temporarily unavailable. Please try again shortly.');
  }

  const details = [
    `Full name: ${name}`, `Business: ${business}`, `Email: ${email}`, `Telephone: ${phone}`,
    `Service: ${service[1]}`, `Estimated budget: ${budget}`, `Desired completion date: ${date || 'Flexible'}`,
    'Privacy acknowledgment: Yes',
  ];
  if (service[0] === 'website-development' && planOptions.includes(plan)) details.push(`Package interest: ${plan}`);
  if (service[0] === 'it-solutions' && zip) details.push(`Installation ZIP code: ${zip}`);
  if (service[0] === 'ai-receptionists') {
    details.push(`Call coverage: ${coverage}`, `Receptionist tasks: ${tasks.join(', ')}`);
  }
  if (service[0] === 'other') details.push(`Other service or need: ${other}`);
  details.push(`Project description: ${description}`);
  try {
    await sendNotification(env, {
      recipient: env.REQUEST_TO_EMAIL || ntsEmail,
      email, subject: `NTS consultation: ${service[1]}`, text: details.join('\n\n'),
    }, send);
  } catch {
    return reply(502, `We couldn’t send your request. Please try again or email ${ntsEmail}.`);
  }
  if (request.headers.get('sec-gpc') !== '1' && request.headers.get('dnt') !== '1') {
    track(env, 'quote_accepted', service[0], data);
  }
  return reply(200, 'Your consultation request was submitted. We’ll reply by email.');
}

export const onRequest = ({ request, env }) => handleQuote(request, env);
