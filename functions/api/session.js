import { isAuthed, json } from '../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  return (await isAuthed(request, env)) ? json({ ok: true }) : json({ error: 'auth' }, 401);
}
