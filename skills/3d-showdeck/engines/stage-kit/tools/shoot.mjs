// Headless-Chrome capture over CDP (set CHROME=/path/to/chrome if it is not in the default place): node tools/shoot.mjs <html> <outdir> '<json: [[id, beat, secs, name?], ...]>' [WxH]
// Writes one JPEG per state plus errors.txt (console errors / exceptions / network requests that are not file: or data:).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [html, outdir, spec, size = '1920x1080'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const shots = JSON.parse(spec);
fs.mkdirSync(outdir, { recursive: true });
const port = 9400 + Math.floor(Math.random() * 400);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'showdeck-chrome-'));
const chrome = spawn(process.env.CHROME || ({ darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }[process.platform] || 'google-chrome'), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 100 && !target; i++) { await sleep(150); try { const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); target = l.find(t => t.type === 'page'); } catch {} }
if (!target) { console.error('no chrome'); chrome.kill(); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pend = new Map(), errs = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errs.push('EXC ' + JSON.stringify(m.params.exceptionDetails).slice(0, 600));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errs.push(m.params.type + ' ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 600));
  if (m.method === 'Network.requestWillBeSent') { const u = m.params.request.url; if (!/^(file|data|blob|about):/.test(u)) errs.push('NET ' + u); }
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails; };
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
const url = 'file://' + path.resolve(html) + '?dev&headless&px=1';
await send('Page.navigate', { url });
let ready = false;
for (let i = 0; i < 400 && !ready; i++) { await sleep(150); ready = await ev('window.__ready === true || !!window.__error'); }
await sleep(1300); await ev("(document.getElementById('load')||{remove(){}}).remove(), document.querySelectorAll('.sound-pill,.cue').forEach(e=>e.remove()), 1");
const err0 = await ev('window.__error || ""');
if (err0) errs.push('INIT ' + err0);
for (const [sid, beat, secs, name] of shots) {
  const info = await ev(`JSON.stringify(window.__shot(${JSON.stringify(sid)}, ${beat}, ${secs ?? 'null'}))`);
  await sleep(60);
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  const f = path.join(outdir, (name || `${sid}_b${beat}_t${secs}`) + '.jpg');
  fs.writeFileSync(f, Buffer.from(r.result.data, 'base64'));
  console.log(f, info && String(info).slice(0, 80));
}
const derr = await ev('JSON.stringify(window.__deck && window.__deck.errors || [])');
if (derr && derr !== '[]') errs.push('DECK ' + derr);
fs.writeFileSync(path.join(outdir, 'errors.txt'), errs.join('\n'));
console.log('errors:', errs.length);
ws.close(); chrome.kill('SIGKILL');
await sleep(300); fs.rmSync(prof, { recursive: true, force: true });
