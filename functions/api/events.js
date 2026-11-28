import { readFields } from '../_shared/forms.js';
import { track } from '../_shared/analytics.js';
import { services } from '../../src/services.js';

const publicPaths = new Set([
  '/', '/about/', '/contact/', '/portfolio/', '/services/', '/ventures/', '/request-a-quote/',
  '/privacy-policy/', '/terms-of-service/', ...services.map(({ slug }) => `/services/${slug}/`),
  ...['avenor', 'veyra', 'wearesane'].map(slug => `/ventures/${slug}/`),
]);

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (!env.NTS_ANALYTICS) return new Response(null, { status: 204 });
  try {
    const fields = await readFields(request, 2048);
    const path = fields.get('path');
    const event = fields.get('event');
    if (!publicPaths.has(path) || !(event === 'page_view' || (event === 'service_cta' && path.startsWith('/services/')))) {
      return new Response(null, { status: 400 });
    }
    track(env, event, path, fields);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
