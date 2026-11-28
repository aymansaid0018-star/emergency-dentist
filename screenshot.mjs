// node screenshot.mjs <url> [label] [width]   Full-page capture using installed Chrome, no dependencies (Node 22+).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url = 'http://localhost:3000', label = '', width = '1440'] = process.argv.slice(2);
const dir = 'temporary screenshots';
mkdirSync(dir, { recursive: true });
const n = Math.max(0, ...readdirSync(dir).map(f => +(f.match(/^screenshot-(\d+)/)?.[1] ?? 0))) + 1;
const profile = mkdtempSync(path.join(os.tmpdir(), 'shot-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  const ws = await new Promise((ok, no) => {
    chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/\S+/); if (m) ok(m[0]); });
    setTimeout(() => no(new Error('Chrome did not start')), 20000).unref();
  });
  const port = new URL(ws).port;
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
  const sock = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => sock.onopen = r);
  let id = 0; const waiting = {};
  sock.onmessage = e => { const m = JSON.parse(e.data); if (m.id) waiting[m.id](m.result); else if (m.method === 'Runtime.exceptionThrown') console.log('JS error:', m.params.exceptionDetails.exception?.description); };
  const send = (method, params = {}) => new Promise(r => { waiting[++id] = r; sock.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  const w = +width;
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 600 });
  await send('Page.navigate', { url });
  await sleep(5000);
  const { result } = await send('Runtime.evaluate', { expression: '[document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight].join()' });
  const [sw, iw, sh] = result.value.split(',').map(Number);
  const shot = await send('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: sh, scale: 1 } });
  const file = path.join(dir, `screenshot-${n}${label ? '-' + label : ''}.png`);
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log(file, `scrollWidth ${sw} / viewport ${iw}, height ${sh}`);
  send('Browser.close');
  await sleep(800);
} finally {
  chrome.kill();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
}
process.exit(0);
