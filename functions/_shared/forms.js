export async function readFields(request, limit) {
  if (Number(request.headers.get('content-length')) > limit) throw new RangeError();
  if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get('content-type') ?? '')) throw new TypeError();
  const reader = request.body?.getReader();
  if (!reader) throw new TypeError();
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return new URLSearchParams(body + decoder.decode());
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new RangeError();
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function sendNotification(env, { recipient, email, subject, text }, send) {
  const response = await send('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.REQUEST_FROM_EMAIL, to: [recipient], reply_to: email, subject, text }),
  });
  if (!response.ok || !(await response.json()).id) throw new Error('Delivery not accepted');
}
