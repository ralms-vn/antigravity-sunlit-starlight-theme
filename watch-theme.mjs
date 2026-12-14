// Persistent auto-apply watcher for Sunlit Vale / Starlight Drift Liquid Glass
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const APPLY_SCRIPT = path.join(import.meta.dirname, 'apply-live.mjs');
const PORT_FILE = path.join(process.env.APPDATA || '', 'Antigravity', 'DevToolsActivePort');

let applying = false;

async function ensureApplied() {
  if (applying || !fs.existsSync(PORT_FILE)) return;
  try {
    const port = fs.readFileSync(PORT_FILE, 'utf8').trim().split(/\r?\n/)[0].trim();
    if (!port) return;
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const target = targets.find((t) => t.type === 'page' && /Antigravity/i.test(t.title || '') && /^https?:|^file:|^app:/.test(t.url || ''))
      || targets.find((t) => t.type === 'page' && /Antigravity/i.test(t.title || ''));
    if (!target?.webSocketDebuggerUrl) return;

    const hasTheme = await new Promise((resolve) => {
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      const timer = setTimeout(() => { try { ws.close(); } catch {} resolve(true); }, 1200);
      ws.addEventListener('open', () => {
        ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: 'Boolean(document.getElementById("arctic-violet-lg-style"))', returnByValue: true } }));
      });
      ws.addEventListener('message', (ev) => {
        clearTimeout(timer);
        const msg = JSON.parse(String(ev.data));
        ws.close();
        resolve(Boolean(msg.result?.result?.value));
      });
      ws.addEventListener('error', () => { clearTimeout(timer); resolve(true); });
    });

    if (!hasTheme) {
      applying = true;
      execFile(process.execPath, [APPLY_SCRIPT], () => {
        applying = false;
      });
    }
  } catch {
    applying = false;
  }
}

ensureApplied();
setInterval(ensureApplied, 800);
