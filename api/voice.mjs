// The voice server (a Vercel function). It keeps the Gemini key, so nobody who uses the app needs one.
// The key is the GEMINI_API_KEY setting in Vercel, typed there by the owner. Never in the repo, never in a log.
// Recordings pass through; nothing is stored or logged.
import '../voice-ask.js';

const PER_PHONE = 60, PER_LINE = 300; // recordings a day, for one phone and for one internet address
// Google's free plan may not be offered to people here (Gemini API terms): EEA, Switzerland, United Kingdom
const NOT_HERE = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH GB'.split(' '));
const FROM = /^(https:\/\/appassets\.androidplatform\.net|http:\/\/localhost:\d+)$/;

/* Counts live in this running copy only, so they start again when Vercel starts a new one. Good enough to share a free
   limit; Google's own limit is the real wall, and without billing nothing can cost money. */
let day = '', seen = new Map();
function over(key, max) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day || seen.size > 50000) { day = d; seen = new Map(); }
  const n = (seen.get(key) || 0) + 1; seen.set(key, n);
  return n > max;
}

const str = (v, n) => String(v ?? '').replace(/[\r\n`]+/g, ' ').slice(0, n);
const strs = (v, n, len) => (Array.isArray(v) ? v : []).slice(0, n).map(x => str(x, len));
/* only what the question needs, each part cut to size: this server answers nothing but this app's question */
function clean(b) {
  if (!b || typeof b.audio !== 'string' || b.audio.length < 200 || b.audio.length > 1.3e6 || !/^UklG[\w+/=]+$/.test(b.audio)) return null;
  return {
    audio: b.audio, heard: strs(b.heard, 12, 400), today: /^\d{4}-\d\d-\d\d$/.test(b.today) ? b.today : new Date().toISOString().slice(0, 10),
    weekday: str(b.weekday, 10), currency: str(b.currency, 3), language: str(b.language, 20), expense: strs(b.expense, 40, 24), income: strs(b.income, 40, 24),
    list: (Array.isArray(b.list) ? b.list : []).slice(0, 60).map(e => ({ id: +e?.id || 0, kind: e?.kind === 'income' ? 'income' : 'expense', amount: +e?.amount || 0, note: str(e?.note, 60), category: str(e?.category, 24), date: str(e?.date, 10) })),
  };
}

const head = req => {
  const o = req.headers.get('origin') || '', own = o && o === new URL(req.url).origin;
  return { ok: own || FROM.test(o), h: { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store' } };
};
const say = (status, body, h = {}) => new Response(body ? JSON.stringify(body) : null, { status, headers: { 'Content-Type': 'application/json', ...h } });

export function OPTIONS(req) { const { ok, h } = head(req); return ok ? say(204, null, h) : say(403); }
export async function POST(req) {
  const { ok, h } = head(req);
  if (!ok) return say(403);
  if (NOT_HERE.has(req.headers.get('x-vercel-ip-country') || '')) return say(451, { why: 'off' }, h);
  let b = null; try { b = await req.json(); } catch { /* not ours */ }
  const q = clean(b);
  if (!q) return say(400, { why: 'net' }, h);
  if (over('p' + str(b.id, 60), PER_PHONE) || over('i' + (req.headers.get('x-real-ip') || ''), PER_LINE)) return say(429, { why: 'limit' }, h);
  const key = process.env.GEMINI_API_KEY;
  if (!key) { console.error('GEMINI_API_KEY is not set'); return say(503, { why: 'net' }, h); }
  try { return say(200, await globalThis.VoiceAsk.google(key, q, req.signal), h); }
  catch (e) {
    const why = e?.why || 'net';
    if (why === 'key') console.error('Google refused the key');
    return say(why === 'limit' ? 429 : 503, { why: why === 'limit' ? why : 'net' }, h);
  }
}
