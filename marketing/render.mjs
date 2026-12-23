#!/usr/bin/env node
/**
 * Renders the Play Store marketing images with headless Chromium.
 *
 *   node marketing/render.mjs
 *
 * Inputs : marketing/*.html, marketing/raw/*.png (app screen captures)
 * Outputs: play-store-assets/ (feature graphic + phone screenshots, Play-ready JPEGs)
 *
 * Needs chromium (or google-chrome) on PATH. Text is rendered by the browser,
 * so Hindi (Devanagari) shapes correctly.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'play-store-assets');
const PORT = 8790;
const DEBUG_PORT = 9341;

export const SCREENSHOTS = [
  { file: 'home', title: 'All 12 months of 2027', sub: 'Your Hindi wall calendar, on your phone' },
  { file: 'month', title: 'Crystal-clear pages', sub: 'Exactly as printed — nothing missing' },
  { file: 'zoom', title: 'Zoom into every detail', sub: 'Pinch, double-tap or use the + button', dark: true },
  { file: 'back', title: 'Front and back pages', sub: 'Tap “Back” or simply swipe' },
  { file: 'apps', title: 'Works offline, free to use', sub: 'Plus our Mandirpedia & Hanuman Chalisa apps' },
];

const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.mjs': 'text/javascript' };

function startServer() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(PORT, () => resolve(server)));
}

function findChrome() {
  for (const bin of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable']) {
    for (const dir of (process.env.PATH || '').split(':')) {
      const p = path.join(dir, bin);
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error('Chromium / Chrome not found on PATH');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((r) => (ws.onopen = r));
        let id = 0;
        const send = (method, params = {}) =>
          new Promise((resolve) => {
            const i = ++id;
            const h = (e) => {
              const m = JSON.parse(e.data);
              if (m.id === i) {
                ws.removeEventListener('message', h);
                resolve(m.result);
              }
            };
            ws.addEventListener('message', h);
            ws.send(JSON.stringify({ id: i, method, params }));
          });
        return { ws, send };
      }
    } catch {}
    await wait(250);
  }
  throw new Error('Could not connect to Chromium');
}

async function shoot(send, url, out, width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await wait(1500);
  // JPEG: Play rejects images with an alpha channel.
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  console.log('✓', path.relative(ROOT, out));
}

const server = await startServer();
const chrome = spawn(findChrome(), [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank',
], { stdio: 'ignore' });

try {
  fs.mkdirSync(OUT, { recursive: true });
  const { ws, send } = await connect();
  const base = `http://localhost:${PORT}`;

  await shoot(send, `${base}/marketing/feature-graphic.html`, path.join(OUT, 'feature-graphic-1024x500.jpg'), 1024, 500);

  for (const [i, s] of SCREENSHOTS.entries()) {
    const raw = path.join(ROOT, 'marketing/raw', `${s.file}.png`);
    if (!fs.existsSync(raw)) {
      console.warn('· skipped (no capture):', path.relative(ROOT, raw));
      continue;
    }
    const q = new URLSearchParams({ shot: `/marketing/raw/${s.file}.png`, title: s.title, sub: s.sub, dark: s.dark ? '1' : '0' });
    await shoot(send, `${base}/marketing/screenshot.html?${q}`, path.join(OUT, `phone-screenshot-${String(i + 1).padStart(2, '0')}-${s.file}-1080x1920.jpg`), 1080, 1920);
  }

  // --- App Store: iPhone 6.9" (1320 × 2868). Captures at iPhone ratio live in marketing/raw-ios/.
  // The "apps" screen is skipped: Play Store links are hidden on iOS.
  const IOS_OUT = path.join(ROOT, 'app-store-assets');
  fs.mkdirSync(IOS_OUT, { recursive: true });
  const zoom = 1320 / 1080;
  const designH = 2868 / zoom;
  const phoneH = Math.round(776 * (844 / 390) + 44); // matches 390×844 captures
  let n = 0;
  for (const s of SCREENSHOTS.filter((x) => x.file !== 'apps')) {
    const raw = path.join(ROOT, 'marketing/raw-ios', `${s.file}.png`);
    if (!fs.existsSync(raw)) {
      console.warn('· skipped (no iOS capture):', path.relative(ROOT, raw));
      continue;
    }
    n += 1;
    const sub = s.file === 'apps' ? '' : s.sub;
    const q = new URLSearchParams({
      shot: `/marketing/raw-ios/${s.file}.png`, title: s.title, sub, dark: s.dark ? '1' : '0',
      zoom: String(zoom), h: String(designH), ph: String(phoneH), ch: String(Math.floor(designH - phoneH - 80)),
    });
    await shoot(send, `${base}/marketing/screenshot.html?${q}`,
      path.join(IOS_OUT, `iphone-6.9-screenshot-${String(n).padStart(2, '0')}-${s.file}-1320x2868.jpg`), 1320, 2868);
  }
  ws.close();
} finally {
  chrome.kill();
  server.close();
}
