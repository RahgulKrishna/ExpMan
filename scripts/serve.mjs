// Tiny static server for local runs and the tests: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const port = +process.argv[2] || 5173;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
/* On the owner's own computer (port 5173) each answer from Google is noted in out/voice-log.jsonl, which git ignores: what was
   heard, what it meant and what changed. Never the key, never the sound. The phone app and the tests have none of this. */
const LOG = `;(()=>{const g=VoiceAsk.google;VoiceAsk.google=async(k,q,s)=>{const t=performance.now(),note=o=>fetch('/voice-log',{method:'POST',body:JSON.stringify({at:new Date().toISOString(),ms:Math.round(performance.now()-t),sec:Math.round((q.audio||'').length*.75/32000),list:q.list,...o})}).catch(()=>{});try{const v=await g(k,q,s);note(v);return v}catch(e){note({why:e&&e.why||String(e),tries:e&&e.tries});throw e}}})();`;
createServer(async (req, res) => {
  if (port === 5173 && req.method === 'POST' && req.url === '/voice-log') {
    let b = ''; for await (const c of req) if ((b += c).length > 1e5) break;
    await mkdir(join(root, 'out'), { recursive: true }); await appendFile(join(root, 'out/voice-log.jsonl'), b.replace(/[\r\n]+/g, ' ') + '\n');
    res.writeHead(204).end(); return;
  }
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(root, p));
  if (!file.startsWith(root) || /[\\/](\.|node_modules)/.test(file.slice(root.length))) { res.writeHead(404).end(); return; }
  try { let body = await readFile(file); if (port === 5173 && p === '/voice-ask.js') body = body + LOG; res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body); }
  catch { res.writeHead(404).end('Not found'); }
}).listen(port, port === 5173 ? 'localhost' : undefined, () => console.log(`Money Drop on http://localhost:${port}`));
