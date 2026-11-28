import { sendNotification } from '../_shared/forms.js';
import { ntsEmail } from '../../src/contact.js';

export const services = { website: 'Website project', installation: 'On-site IT installation', 'ai-phone': 'Set up AI phone answering', other: 'Other' };
const coverages = ['After hours', 'When the team is busy', 'Both'];
const allowedTasks = ['Answer common questions', 'Take messages', 'Route calls'];
const reply = (status, message) => Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function handleRequest(request, env, send = fetch) {
  if (request.method !== 'POST') return reply(405, 'Use POST to submit a request.');
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply(403, 'Please submit from the NTS website.');
  if (Number(request.headers.get('content-length')) > 20000) return reply(413, 'Your request is too long.');
  let data;
  try {
    const body = await request.text();
    if (body.length > 20000) return reply(413, 'Your request is too long.');
    data = await new Request(request.url, { method: 'POST', headers: { 'content-type': request.headers.get('content-type') || '' }, body }).formData();
  } catch { return reply(400, 'Please submit a valid form.'); }
  if (data.get('website')) return reply(400, 'Your request could not be accepted. Please email NTS.');
  const read = key => typeof data.get(key) === 'string' ? data.get(key).trim() : '';
  const business = read('business'), email = read('email'), zip = read('zip'), service = read('service'), scope = read('scope'), timing = read('timing');
  if (!business || business.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || /[\r\n]/.test(email) || !/^\d{5}(-\d{4})?$/.test(zip) || !Object.hasOwn(services, service) || !scope || scope.length > 5000 || !timing || timing.length > 200) return reply(400, 'Please check your business name, email, ZIP code, service, scope, and timing.');
  const coverage = read('coverage'), tasks = [...new Set(data.getAll('tasks'))];
  if (service === 'ai-phone' && (!coverages.includes(coverage) || !tasks.length || tasks.some(task => !allowedTasks.includes(task)))) return reply(400, 'Choose call coverage and at least one assistant task.');
  if (!env.RESEND_API_KEY || !env.REQUEST_FROM_EMAIL) return reply(503, `Online requests are not connected yet. Please email ${ntsEmail}.`);
  const text = [`Business: ${business}`, `Email: ${email}`, `ZIP code: ${zip}`, `Service: ${services[service]}`, `Scope: ${scope}`, `Desired timing: ${timing}`];
  if (service === 'ai-phone') text.push(`Call coverage: ${coverage}`, `Assistant tasks: ${tasks.join(', ')}`);
  try {
    await sendNotification(env, { recipient: ntsEmail, email, subject: `NTS solution request: ${services[service]}`, text: text.join('\n\n') }, send);
    return reply(200, 'Your request has been submitted to NTS. Thank you — we’ll reply by email.');
  } catch { return reply(502, `Your request could not be sent. Please try again or email ${ntsEmail}.`); }
}
export const onRequest = ({ request, env }) => handleRequest(request, env);
