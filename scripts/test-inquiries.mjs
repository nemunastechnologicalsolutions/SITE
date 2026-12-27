import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handleInquiry } from '../functions/api/inquiries.js';
import { requestedService } from '../src/inquiry.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../migrations/0001_inquiries.sql', import.meta.url), 'utf8'));
const binding = {
  prepare(sql) {
    return { bind(...params) {
      return {
        first: async () => db.prepare(sql).get(...params),
        run: async () => db.prepare(sql).run(...params),
      };
    } };
  },
};
const env = {
  INQUIRY_DB: binding, INQUIRY_HASH_SECRET: 'local-test-value-32-characters-long',
  INQUIRY_TURNSTILE_SECRET_KEY: 'test-key', INQUIRY_TO_EMAIL: 'inbox@example.test',
  REQUEST_FROM_EMAIL: 'notify@example.test', RESEND_API_KEY: 'test-mail-key',
};
const valid = {
  name: 'Test Customer', email: 'customer@example.test', service: 'combined',
  method: 'Email', budget: 'Not yet determined', timeline: 'Within 1 month', message: 'Test website and interior photography.',
  privacy: 'yes', location: 'Test location', 'website-url': 'https://example.test', 'cf-turnstile-response': 'mocked',
};
const origin = 'https://nemunasts.com';
const request = (changes = {}, headers = {}) => new Request(origin + '/api/inquiries', {
  method: 'POST', headers: { Origin: origin, Accept: 'application/json', 'CF-Connecting-IP': '192.0.2.12', ...headers },
  body: new URLSearchParams({ ...valid, ...changes }),
});
const noNetwork = () => assert.fail('Unexpected provider call');
const verify = () => Response.json({ success: true, hostname: 'nemunasts.com', action: 'inquiry' });
const deliveries = [];
const send = async (url, options) => {
  if (url.endsWith('/siteverify')) return verify();
  assert.equal(url, 'https://api.resend.com/emails');
  deliveries.push(JSON.parse(options.body));
  return Response.json({ id: 'mocked-delivery' });
};

for (const [updates, key] of [
  [{ email: 'invalid' }, 'email'], [{ name: '' }, 'name'], [{ privacy: '' }, 'privacy'],
  [{ service: '__proto__' }, 'service'], [{ budget: 'invalid' }, 'budget'],
  [{ phone: '', method: 'Phone' }, 'phone'], [{ name: 'A\r\nBcc: example' }, 'name'],
  [{ 'website-url': 'javascript:alert(1)' }, 'website-url'], [{ message: 'x'.repeat(5001) }, 'message'],
]) {
  const response = await handleInquiry(request(updates), env, { send: noNetwork });
  assert.equal(response.status, 422);
  assert.ok((await response.json()).errors.some(({ field }) => field === key));
}
assert.equal((await handleInquiry(request({ message: 'x'.repeat(50000) }), env, { send: noNetwork })).status, 413);
assert.equal((await handleInquiry(request({ _gotcha: 'spam' }), env, { send: noNetwork })).status, 400);
assert.equal((await handleInquiry(request({}, { Origin: 'https://example.test' }), env, { send: noNetwork })).status, 403);
assert.equal((await handleInquiry(request(), {}, { send: noNetwork })).status, 503);
assert.equal((await handleInquiry(request({ 'cf-turnstile-response': '' }), env, { send: noNetwork })).status, 400);
assert.equal((await handleInquiry(request(), env, { send: async () => Response.json({ success: true, hostname: 'other.example', action: 'inquiry' }) })).status, 400);
assert.equal((await handleInquiry(request(), env, { send: async () => new Response(null, { status: 503 }) })).status, 503);
assert.equal((await handleInquiry(request(), { ...env, INQUIRY_DB: { prepare() { throw Error(); } } }, { send })).status, 503);

const simultaneous = await Promise.all([handleInquiry(request(), env, { send }), handleInquiry(request(), env, { send })]);
assert.deepEqual(simultaneous.map(response => response.status).sort(), [200, 201]);
const results = await Promise.all(simultaneous.map(response => response.json()));
assert.equal(results[0].id, results[1].id);
assert.equal(deliveries.length, 1);
assert.equal(deliveries[0].reply_to, valid.email);
assert.match(deliveries[0].subject, /^\[NTS Inquiry\] Other projects — Test Customer$/);
assert.match(deliveries[0].text, new RegExp(results[0].id));
const saved = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(results[0].id);
assert.equal(saved.stage, 'new');
assert.equal(saved.notification_status, 'accepted');
assert.equal(saved.rate_key.length, 64);
assert.ok(!JSON.stringify(saved).includes('192.0.2.12'));
assert.equal(JSON.parse(saved.payload).location, valid.location);

for (let index = 0; index < 4; index++) assert.equal((await handleInquiry(request({ message: `Distinct test inquiry ${index}` }), env, { send })).status, 201);
assert.equal((await handleInquiry(request({ message: 'Sixth distinct test inquiry' }), env, { send })).status, 429);
const failedEmail = await handleInquiry(request({ message: 'Saved despite notification failure' }, { 'CF-Connecting-IP': '192.0.2.13' }), env, {
  send: async url => url.endsWith('/siteverify') ? verify() : new Response(null, { status: 503 }),
});
assert.equal(failedEmail.status, 201);
assert.equal(db.prepare('SELECT notification_status FROM inquiries WHERE id = ?').get((await failedEmail.json()).id).notification_status, 'failed');
assert.equal((await handleInquiry(new Request(origin + '/api/inquiries'), env, { send: noNetwork })).status, 405);

const join = { service: 'business-os', trade: 'Heating and air', budget: '', timeline: '', message: '' };
const from = { 'CF-Connecting-IP': '192.0.2.14' };
assert.equal((await handleInquiry(request({ ...join, trade: '' }, from), env, { send: noNetwork })).status, 422);
const joined = await handleInquiry(request(join, from), env, { send });
assert.equal(joined.status, 201);
assert.equal(JSON.parse(db.prepare('SELECT payload FROM inquiries WHERE id = ?').get((await joined.json()).id).payload).trade, join.trade);
assert.match(deliveries.at(-1).text, /Kind of business: Heating and air/);
assert.equal((await handleInquiry(request({ budget: '', message: '' }, from), env, { send: noNetwork })).status, 422);

assert.equal(requestedService('website'), 'website-development');
assert.equal(requestedService('automation'), 'business-automation');
assert.equal(requestedService('property-media'), 'property-photography');
assert.equal(requestedService('combined'), 'combined');
assert.equal(requestedService('photography'), 'photography');
assert.equal(requestedService('videography'), 'videography');
assert.equal(requestedService('__proto__'), '');
assert.equal(requestedService('<script>'), '');
console.log('PASS: inquiry validation, request limits, spam rejection, fail-closed configuration, SQL persistence, duplicate safety, rate limiting, notification formatting and failure, and allowlisted service selection.');
