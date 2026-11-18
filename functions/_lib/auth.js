// Session cookie: "<expiresMs>.<hmac>". No user data inside.
// Signed with SESSION_SECRET + the current code, so changing the code logs everyone out.
// Browser-session cookie (no Max-Age) with a 12-hour server-side limit; the page also asks for the code on every visit.
const COOKIE = 'cg_session';
const HOURS = 12;
const signKey = env => String(env.SESSION_SECRET) + '|' + String(env.REPORT_PIN || '').trim().toLowerCase();
const enc = new TextEncoder();

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function safeEqual(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function makeSessionCookie(env) {
  const exp = Date.now() + HOURS * 36e5;
  const val = exp + '.' + (await hmac(signKey(env), String(exp)));
  return `${COOKIE}=${val}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}

export function clearSessionCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export async function isAuthed(request, env) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(COOKIE + '=([0-9]+)\\.([0-9a-f]+)'));
  if (!m) return false;
  if (Number(m[1]) < Date.now()) return false;
  return safeEqual(m[2], await hmac(signKey(env), m[1]));
}

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }
  });
}
