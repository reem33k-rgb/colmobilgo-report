import { makeSessionCookie, safeEqual, json } from '../_lib/auth.js';

// 5 wrong PINs from one IP -> locked for 15 minutes. Needs a KV binding named RL.
const MAX_FAILS = 5;
const LOCK_SECONDS = 15 * 60;

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const key = 'fail:' + ip;
  const fails = env.RL ? Number((await env.RL.get(key)) || 0) : 0;
  if (fails >= MAX_FAILS) return json({ error: 'locked' }, 429);

  let pin = '';
  try { pin = String((await request.json()).pin || ''); } catch { /* empty */ }

  pin = pin.trim().toLowerCase();
  if (pin.length >= 4 && pin.length <= 32 && env.REPORT_PIN && safeEqual(pin, String(env.REPORT_PIN).trim().toLowerCase())) {
    if (env.RL) await env.RL.delete(key);
    return json({ ok: true }, 200, { 'Set-Cookie': await makeSessionCookie(env) });
  }

  if (env.RL) await env.RL.put(key, String(fails + 1), { expirationTtl: LOCK_SECONDS });
  await new Promise(r => setTimeout(r, 700));
  return json({ error: 'wrong', left: Math.max(0, MAX_FAILS - fails - 1) }, 401);
}
