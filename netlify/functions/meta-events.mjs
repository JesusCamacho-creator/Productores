import { isIP } from 'node:net';

const PIXEL_ID = '1922084565843594';
const EVENTS = new Set(['PageView', 'ViewContent', 'InitiateCheckout', 'Contact']);
const PRODUCTS = {
  'punto-de-quiebre': { id: 'punto-de-quiebre', name: 'Punto de Quiebre', value: 9.90 },
  'komvii-partners': { id: 'komvii-partners', name: 'Komvii Partners', value: 297 },
  'productores-premium': { id: 'productores-premium', name: 'Productores Premium', value: 15 }
};
const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' };
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });

export default async (request, context) => {
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin || !request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'Forbidden' }, 403);
  }
  const raw = await request.text();
  if (raw.length > 5000) return reply({ error: 'Request too large' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return reply({ error: 'Invalid request' }, 400); }
  if (!EVENTS.has(body.event_name) || typeof body.event_id !== 'string' || !/^pdq_[a-zA-Z0-9-]{10,70}$/.test(body.event_id)) {
    return reply({ error: 'Invalid event' }, 400);
  }
  let source;
  try {
    source = new URL(body.event_source_url);
    if (source.origin !== origin) return reply({ error: 'Invalid source' }, 400);
  } catch { return reply({ error: 'Invalid source' }, 400); }
  const token = Netlify.env.get('META_CAPI_ACCESS_TOKEN');
  if (!token) return reply({ error: 'Tracking is not configured' }, 503);
  const userData = { client_user_agent: (request.headers.get('user-agent') || '').slice(0, 1000) };
  const ip = context.ip || request.headers.get('x-nf-client-connection-ip');
  if (ip && isIP(ip)) userData.client_ip_address = ip;
  if (typeof body.fbp === 'string' && /^fb\.\d\.\d+\.[a-zA-Z0-9_.-]{1,500}$/.test(body.fbp)) userData.fbp = body.fbp;
  if (typeof body.fbc === 'string' && /^fb\.\d\.\d+\.[a-zA-Z0-9_.-]{1,500}$/.test(body.fbc)) userData.fbc = body.fbc;
  const event = { event_name: body.event_name, event_time: Math.floor(Date.now() / 1000),
    event_id: body.event_id, action_source: 'website', event_source_url: source.origin + source.pathname,
    user_data: userData };
  if (body.event_name === 'ViewContent' || body.event_name === 'InitiateCheckout') {
    const product = /^\/komvii-partners(?:\.html)?\/?$/.test(source.pathname)
      ? PRODUCTS['komvii-partners']
      : /^\/productores-premium(?:\.html)?\/?$/.test(source.pathname)
        ? PRODUCTS['productores-premium']
        : PRODUCTS['punto-de-quiebre'];
    event.custom_data = { content_name: product.name, content_ids: [product.id],
      content_type: 'product', currency: 'USD', value: product.value,
      ...(body.event_name === 'InitiateCheckout' ? { num_items: 1 } : {}) };
  }
  const payload = { data: [event] };
  const testCode = Netlify.env.get('META_TEST_EVENT_CODE') || 'TEST3412';
  if (body.test === true && testCode) payload.test_event_code = testCode;
  const version = Netlify.env.get('META_GRAPH_API_VERSION') || 'v25.0';
  try {
    const response = await fetch(`https://graph.facebook.com/${version}/${PIXEL_ID}/events`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(8000)
    });
    const result = await response.json();
    if (!response.ok) {
      console.error('Meta rejected event', { code: result.error?.code, subcode: result.error?.error_subcode, trace: result.error?.fbtrace_id });
      return reply({ error: 'Event rejected by Meta', code: result.error?.code }, 502);
    }
    return reply({ ok: true, events_received: result.events_received, test: Boolean(payload.test_event_code) });
  } catch {
    return reply({ error: 'Tracking temporarily unavailable' }, 502);
  }
};

