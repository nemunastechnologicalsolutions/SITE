import { readFields } from '../_shared/forms.js';
import { track } from '../_shared/analytics.js';
import { serviceOptions } from '../../src/quote.js';
import { services } from '../../src/services.js';

const publicPaths = new Set([
  '/', '/about/', '/contact/', '/portfolio/', '/solutions/', '/production/', '/services/', '/ventures/', '/request-a-quote/',
  '/privacy/', '/terms/', ...services.map(({ slug }) => `/services/${slug}/`),
  ...['avenor', 'veyra', 'wearesane'].map(slug => `/ventures/${slug}/`),
]);

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (!env.NTS_ANALYTICS || request.headers.get('sec-gpc') === '1' || request.headers.get('dnt') === '1') return new Response(null, { status: 204 });
  try {
    const fields = await readFields(request, 2048);
    const path = fields.get('path');
    const event = fields.get('event');
    const service = fields.get('service');
    const accepted = event === 'quote_accepted' && path === '/request-a-quote/' &&
      serviceOptions.some(([slug]) => slug === service);
    const visit = publicPaths.has(path) &&
      (event === 'page_view' || (event === 'service_cta' && (path.startsWith('/services/') || path === '/solutions/' || path === '/production/')));
    if (!accepted && !visit) return new Response(null, { status: 400 });
    track(env, event, accepted ? service : path, fields);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
