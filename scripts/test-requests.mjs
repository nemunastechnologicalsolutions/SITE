import assert from 'node:assert/strict';
import { handleRequest, services } from '../functions/api/request-solution.js';
const base = { business: 'Local Test Business', email: 'owner@example.com', zip: '70501', scope: 'LOCAL TEST: Please disregard.', timing: 'Within a month' };
const env = { RESEND_API_KEY: 'test-only', REQUEST_FROM_EMAIL: 'NTS <requests@example.com>' };
const make = (values, origin = 'http://localhost:4321') => new Request('http://localhost:4321/api/request-solution', { method: 'POST', headers: { origin }, body: new URLSearchParams(values) });
for (const service of Object.keys(services)) {
  let received;
  const values = { ...base, service, ...(service === 'ai-phone' ? { coverage: 'Both', tasks: ['Answer common questions', 'Take messages', 'Route calls'] } : {}) };
  const data = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) for (const entry of Array.isArray(value) ? value : [value]) data.append(key, entry);
  const response = await handleRequest(make(data), env, async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails');
    received = JSON.parse(options.body);
    return Response.json({ id: 'local-test' });
  });
  assert.equal(response.status, 200);
  assert.deepEqual(received.to, ['nemunastechnologicalsolutions@gmail.com']);
  assert.equal(received.reply_to, base.email);
  for (const field of ['business', 'email', 'zip', 'scope', 'timing']) assert.ok(received.text.includes(base[field]));
  if (service === 'ai-phone') {
    assert.ok(received.text.includes('Call coverage: Both'));
    for (const task of values.tasks) assert.ok(received.text.includes(task));
  } else assert.ok(!received.text.includes('Call coverage'));
  console.log(`PASS: ${services[service]} received by mocked delivery transport with all details`);
}
const ai = { ...base, service: 'ai-phone', coverage: 'Both', tasks: 'Take messages' };
for (const values of [{ ...ai, coverage: '' }, { ...ai, tasks: '' }, { ...ai, zip: 'bad' }, { ...ai, service: 'unknown' }, { ...ai, email: 'bad' }, { ...ai, website: 'bot' }]) {
  assert.equal((await handleRequest(make(values), env, () => { throw Error('Must not send'); })).status, 400);
}
assert.equal((await handleRequest(make(ai), {})).status, 503);
assert.equal((await handleRequest(make(ai, 'https://other.example'), env)).status, 403);
assert.equal((await handleRequest(make(ai), env, async () => Response.json({ error: 'failure' }, { status: 500 }))).status, 502);
assert.equal((await handleRequest(make(ai), env, async () => { throw Error('network'); })).status, 502);
console.log('PASS: validation, origin protection, missing configuration, provider and network failures');
