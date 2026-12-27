import { readFields, sendNotification } from '../_shared/forms.js';
import { contactMethods, earlyAccess, inquiryBudgets, inquiryServices, production, technology } from '../../src/inquiry.js';
import { assistantTasks, coverages, planOptions, timelines, validZip } from '../../src/quote.js';

const windowMs = 15 * 60 * 1000;
const replyHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const unavailable = 'Online project inquiries are temporarily unavailable. Please contact Nemunas by email or phone.';

export async function handleInquiry(request, env, { send = fetch, defer } = {}) {
  const url = new URL(request.url);
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const reply = (status, result) => {
    if (wantsJson) return Response.json(result, { status, headers: replyHeaders });
    // Native browser submissions contain no reflected customer input.
    const message = result.id ? 'Your inquiry was received.' : result.message;
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Project inquiry</title><main><h1>Project inquiry</h1><p>${message}</p><a href="/contact/">Return to contact</a></main></html>`, {
      status, headers: { ...replyHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" },
    });
  };

  if (request.method !== 'POST') return reply(405, { message: 'Use the contact form to send an inquiry.' });
  if (request.headers.get('origin') !== url.origin) return reply(403, { message: 'Please submit from the Nemunas website.' });
  let fields;
  try {
    fields = await readFields(request, 48000);
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400, {
      message: error instanceof RangeError ? 'Your submission is too large.' : 'Please submit a valid inquiry.',
    });
  }
  const read = key => (fields.get(key) ?? '').trim();
  if (read('_gotcha')) return reply(400, { message: 'The request could not be accepted.' });

  const service = read('service');
  const selected = inquiryServices.get(service);
  const name = read('name');
  const business = read('business');
  const email = read('email');
  const phone = read('phone');
  const method = read('method');
  // The early access list has no project to scope, so it asks for the trade instead.
  const joining = service === earlyAccess;
  const trade = joining ? read('trade') : '';
  const budget = joining ? '' : read('budget');
  const timeline = joining ? '' : read('timeline');
  const message = read('message');
  const privacy = read('privacy');
  const location = production.includes(service) ? read('location') : '';
  const deliverables = production.includes(service) ? read('deliverables') : '';
  const website = technology.includes(service) ? read('website-url') : '';
  const plan = service === 'website-development' ? read('plan') : '';
  const zip = service === 'it-solutions' ? read('zip') : '';
  const coverage = service === 'ai-receptionists' ? read('coverage') : '';
  const tasks = service === 'ai-receptionists' ? [...new Set(fields.getAll('tasks'))].sort() : [];
  const singleLine = (value, max) => value.length <= max && !/[\u0000-\u001f\u007f]/.test(value);
  const digits = phone.replace(/\D/g, '');
  let validWebsite = !website;
  if (website && singleLine(website, 500)) {
    try {
      const parsed = new URL(website);
      validWebsite = ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password;
    } catch { /* invalid URL */ }
  }
  const valid = {
    name: Boolean(name) && singleLine(name, 120),
    business: singleLine(business, 160),
    email: singleLine(email, 254) && /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email),
    phone: phone ? singleLine(phone, 32) && /^\+?[\d(). -]+$/.test(phone) && digits.length >= 7 && digits.length <= 15 : method !== 'Phone',
    method: contactMethods.includes(method),
    service: Boolean(selected),
    budget: joining || inquiryBudgets.includes(budget),
    timeline: joining || timelines.includes(timeline),
    trade: !joining || (Boolean(trade) && singleLine(trade, 120)),
    message: (joining || message.length >= 10) && message.length <= 5000 && !message.includes('\u0000'),
    privacy: privacy === 'yes',
    location: singleLine(location, 160),
    deliverables: singleLine(deliverables, 250),
    'website-url': validWebsite,
    plan: !plan || planOptions.includes(plan),
    zip: !zip || validZip.test(zip),
    coverage: !coverage || coverages.includes(coverage),
    tasks: tasks.every(task => assistantTasks.includes(task)),
  };
  const errors = Object.keys(valid).filter(key => !valid[key]).map(field => ({ field }));
  if (errors.length) return reply(422, { message: 'Review the highlighted fields and try again.', errors });

  const ip = request.headers.get('CF-Connecting-IP') || (url.hostname === 'localhost' ? 'local' : '');
  if (!env.INQUIRY_DB || !env.INQUIRY_TURNSTILE_SECRET_KEY || (env.INQUIRY_HASH_SECRET?.length ?? 0) < 32 || !ip) return reply(503, { message: unavailable });
  const token = read('cf-turnstile-response');
  if (!token || token.length > 2048) return reply(400, { message: 'Complete the spam check and try again.' });
  try {
    const verification = await send('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({ secret: env.INQUIRY_TURNSTILE_SECRET_KEY, response: token }),
    });
    if (!verification.ok) throw new Error('Turnstile unavailable');
    const result = await verification.json();
    if (!result.success || result.hostname !== url.hostname || result.action !== 'inquiry') {
      return reply(400, { message: 'The spam check expired or failed. Please try again.' });
    }
  } catch {
    return reply(503, { message: 'The spam check is temporarily unavailable. Please try again or contact us directly.' });
  }

  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs).toISOString();
  const id = crypto.randomUUID();
  const createdAt = now.toISOString();
  const details = {
    name, company: business, email, phone, contactMethod: method, service, budget, timeline, location, message,
    deliverables, website, plan, zip, coverage, tasks, ...(joining && { trade }),
  };
  const payload = JSON.stringify({ ...details, privacyAcknowledgedAt: createdAt });
  const notificationConfigured = Boolean(env.RESEND_API_KEY && env.REQUEST_FROM_EMAIL && env.INQUIRY_TO_EMAIL);
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(env.INQUIRY_HASH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const hash = async value => Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))),
      byte => byte.toString(16).padStart(2, '0')).join('');
    const [rateKey, fingerprint] = await Promise.all([
      hash(`rate:${ip}`), hash(`inquiry:${JSON.stringify(details)}`),
    ]);
    const saved = await env.INQUIRY_DB.prepare(`
      INSERT INTO inquiries (id, created_at, service, category, payload, fingerprint, rate_key, notification_status)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (
        SELECT 1 FROM inquiries WHERE fingerprint = ? AND rate_key = ? AND created_at >= ?
      ) AND (
        SELECT COUNT(*) FROM inquiries WHERE rate_key = ? AND created_at >= ?
      ) < 5
      RETURNING id
    `).bind(id, createdAt, service, selected.category, payload, fingerprint, rateKey,
      notificationConfigured ? 'pending' : 'unconfigured', fingerprint, rateKey, cutoff, rateKey, cutoff).first();
    if (!saved) {
      const prior = await env.INQUIRY_DB.prepare(`
        SELECT id FROM inquiries WHERE fingerprint = ? AND rate_key = ? AND created_at >= ?
        ORDER BY created_at DESC LIMIT 1
      `).bind(fingerprint, rateKey, cutoff).first();
      if (prior) return reply(200, { id: prior.id });
      return reply(429, { message: 'Too many inquiries were submitted. Please wait 15 minutes or contact us directly.' });
    }
  } catch {
    return reply(503, { message: unavailable });
  }

  if (notificationConfigured) {
    const notify = async () => {
      let status = 'failed';
      try {
        await sendNotification(env, {
          recipient: env.INQUIRY_TO_EMAIL,
          email,
          subject: `[NTS Inquiry] ${selected.category} — ${business || name}`,
          text: [
            `Inquiry ID: ${id}`, `Submitted (UTC): ${createdAt}`, `Name: ${name}`, `Company: ${business || '—'}`,
            `Email: ${email}`, `Phone: ${phone || '—'}`, `Service: ${selected.name}`,
            ...(joining ? [`Kind of business: ${trade}`] : [`Budget: ${budget}`, `Timeline: ${timeline}`]),
            `Location: ${location || zip || '—'}`, `Preferred contact: ${method}`,
            `Technical and production details: ${[website, plan, coverage, ...tasks, deliverables].filter(Boolean).join(' · ') || '—'}`,
            `${joining ? 'Would hand off first' : 'Project description'}:\n${message || '—'}`,
          ].join('\n'),
        }, send);
        status = 'accepted';
      } catch { /* Inquiry remains available in D1. */ }
      try {
        await env.INQUIRY_DB.prepare('UPDATE inquiries SET notification_status = ? WHERE id = ?').bind(status, id).run();
      } catch { /* A pending status can be reconciled by an administrator. */ }
    };
    const notification = notify();
    if (defer) defer(notification);
    else await notification;
  }

  return reply(201, { id });
}

export const onRequest = context => handleInquiry(context.request, context.env, {
  defer: promise => context.waitUntil(promise),
});
