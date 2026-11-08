import { isAuthed, json } from '../_lib/auth.js';

// Proxies the n8n Meta spend webhook (CAR2GO ad account, leasing campaigns, totals per ad for the range).
const CACHE_SECONDS = 1800;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function onRequestGet({ request, env, waitUntil }) {
  if (!(await isAuthed(request, env))) return json({ error: 'auth' }, 401);

  const url = new URL(request.url);
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (!DATE.test(from || '') || !DATE.test(to || '') || from > to) return json({ error: 'bad range' }, 400);

  const fresh = url.searchParams.get('fresh') === '1';
  const cacheKey = new Request(`https://cache.local/spend?from=${from}&to=${to}`);
  const cache = caches.default;
  if (!fresh) {
    const hit = await cache.match(cacheKey);
    if (hit) return withPrivate(hit);
  }

  const base = env.N8N_SPEND_URL || String(env.N8N_URL).replace(/\/leads$/, '/spend');
  const upstream = await fetch(`${base}?from=${from}&to=${to}`, { headers: { 'x-report-key': env.N8N_KEY } });
  const text = await upstream.text();
  if (!upstream.ok || !text.startsWith('{"meta"')) return json({ error: 'upstream', status: upstream.status }, 502);

  const res = new Response(text, {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${CACHE_SECONDS}` }
  });
  waitUntil(cache.put(cacheKey, res.clone()));
  return withPrivate(res);
}

function withPrivate(res) {
  const r = new Response(res.body, res);
  r.headers.set('Cache-Control', 'private, no-store');
  return r;
}
