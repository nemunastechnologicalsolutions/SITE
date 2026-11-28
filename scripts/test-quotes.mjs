import assert from 'node:assert/strict';
import { handleQuote } from '../functions/api/request-quote.js';
import { onRequest as handleEvents } from '../functions/api/events.js';

const origin = 'https://nemunasts.com';
const points = [];
const env = {
  TURNSTILE_SECRET_KEY: 'unit-test', RESEND_API_KEY: 'unit-test',
  REQUEST_FROM_EMAIL: 'sender@example.com', REQUEST_TO_EMAIL: 'recipient@example.com',
  NTS_ANALYTICS: { writeDataPoint: point => points.push(point) },
};
const data = {
  name: 'Example Name', business: 'Example Business', email: 'sample@example.com',
  phone: '(318) 555-0101', service: 'website-development', budget: 'Need guidance',
  date: '2027-02-28', description: 'We need a responsive website.', privacy: 'yes',
  plan: 'professional', 'cf-turnstile-response': 'unit-test', utm_source: 'linkedin',
  utm_campaign: 'commercial_launch', utm_content: 'sample@example.com',
};
const request = (path, body, headers = {}) => new Request(origin + path, {
  method: 'POST', body: new URLSearchParams(body), headers: { Origin: origin, Accept: 'application/json', ...headers },
});
const quote = (updates = {}, headers) => request('/api/request-quote', { ...data, ...updates }, headers);
const forbid = () => assert.fail('Providers must not be called');
for (const [changes, status] of [
  [{ name: '' }, 400], [{ email: 'no-domain' }, 400], [{ phone: 'abc' }, 400],
  [{ privacy: '' }, 400], [{ date: '2027-02-30' }, 400], [{ service: 'constructor' }, 400],
  [{ website: 'filled' }, 400], [{ 'cf-turnstile-response': '' }, 400], [{ description: 'x'.repeat(41000) }, 413],
]) assert.equal((await handleQuote(quote(changes), env, forbid)).status, status);
assert.equal((await handleQuote(quote({}, { Origin: 'https://example.com' }), env, forbid)).status, 403);
assert.equal((await handleQuote(quote(), {}, forbid)).status, 503);
assert.equal((await handleQuote(quote(), env, async () => Response.json({ success: true, hostname: 'other.example.com', action: 'quote' }))).status, 400);
assert.equal((await handleQuote(quote(), env, async () => Response.json({ success: true, hostname: 'nemunasts.com', action: 'other' }))).status, 400);
assert.equal((await handleQuote(quote(), env, async () => Response.json({ success: false }))).status, 400);
assert.equal((await handleQuote(quote(), env, async () => new Response(null, { status: 503 }))).status, 503);

const verify = Response.json({ success: true, hostname: 'nemunasts.com', action: 'quote' });
let calls = 0;
const accepted = await handleQuote(quote(), env, async (url, config) => {
  calls++;
  if (calls === 1) {
    assert.match(url, /\/siteverify$/);
    assert.equal(config.body.get('secret'), env.TURNSTILE_SECRET_KEY);
    return verify.clone();
  }
  assert.equal(url, 'https://api.resend.com/emails');
  const message = JSON.parse(config.body);
  assert.deepEqual(message.to, [env.REQUEST_TO_EMAIL]);
  assert.equal(message.reply_to, data.email);
  assert.match(message.text, /Package interest: professional/);
  return Response.json({ id: 'accepted' });
});
assert.equal(calls, 2);
assert.equal(accepted.status, 200);
assert.match((await accepted.json()).message, /submitted/);
assert.deepEqual(points[0].blobs, ['quote_accepted', 'website-development', 'linkedin', '', 'commercial_launch', '', '']);
const rejection = await handleQuote(quote(), env, async url => url.endsWith('/siteverify') ? verify.clone() : Response.json({ id: '' }, { status: 200 }));
assert.equal(rejection.status, 502);
assert.equal(points.length, 1);

const nativeResponse = await handleQuote(quote({ email: '' }, { Accept: 'text/html' }), env, forbid);
assert.equal(nativeResponse.status, 400);
assert.match(await nativeResponse.text(), /Email address/);

assert.equal((await handleEvents({ request: request('/api/events', { event: 'service_cta', path: '/services/website-development/' }), env })).status, 204);
assert.equal((await handleEvents({ request: request('/api/events', { event: 'quote_accepted', path: '/services/' }), env })).status, 400);
assert.equal(points.length, 2);
console.log('PASS: Quote validation, Turnstile, configurable delivery, provider failure, HTML fallback, and analytics.');

for (const [changes, field] of [
  [{ plan: 'invalid' }, 'plan'],
  [{ service: 'it-solutions', zip: '318' }, 'zip'],
  [{ service: 'ai-receptionists', tasks: 'Route calls' }, 'coverage'],
  [{ service: 'ai-receptionists', coverage: 'Both' }, 'tasks'],
  [{ service: 'other' }, 'other'],
]) {
  const result = await handleQuote(quote(changes), env, forbid);
  assert.equal(result.status, 400);
  assert.ok((await result.json()).errors.includes(field));
}

for (const [changes, expected] of [
  [{ service: 'ai-receptionists', coverage: 'Both', tasks: 'Route calls' }, 'Receptionist tasks: Route calls'],
  [{ service: 'it-solutions', zip: '71101' }, 'Installation ZIP code: 71101'],
  [{ service: 'other', other: 'Help selecting a scheduling tool' }, 'Other service or need: Help selecting a scheduling tool'],
]) {
  const result = await handleQuote(quote(changes), env, async (url, config) => {
    if (url.endsWith('/siteverify')) return verify.clone();
    const notification = JSON.parse(config.body);
    assert.ok(notification.text.includes(expected));
    assert.ok(!notification.text.includes('Package interest:'));
    return Response.json({ id: 'accepted' });
  });
  assert.equal(result.status, 200);
}
console.log('PASS: Service-specific choices are validated and included in notifications.');

const browserConversion = request('/api/events', {
  event: 'quote_accepted', path: '/request-a-quote/', service: 'other', utm_source: 'qa',
});
assert.equal((await handleEvents({ request: browserConversion.clone(), env })).status, 204);
assert.deepEqual(points.at(-1).blobs, ['quote_accepted', 'other', 'qa', '', '', '', '']);
const priorCount = points.length;
const optedOut = new Request(browserConversion, { headers: { ...Object.fromEntries(browserConversion.headers), 'sec-gpc': '1' } });
assert.equal((await handleEvents({ request: optedOut, env })).status, 204);
assert.equal(points.length, priorCount);
console.log('PASS: Browser conversion analytics validates the service and honors privacy signals.');
