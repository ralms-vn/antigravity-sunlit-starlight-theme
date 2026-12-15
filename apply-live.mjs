// Arctic Violet — Liquid Glass Live CDP Injector (v4: Light/Dark toggle, Code glass, Liquid Ripple, Smooth Animations & subtle black-hole warp)
import fs from 'node:fs';
import path from 'node:path';

const REMOVE = process.argv.includes('--remove');
const FORCE_SPLASH = process.argv.includes('--splash');
const portFile = path.join(process.env.APPDATA || '', 'Antigravity', 'DevToolsActivePort');

if (!fs.existsSync(portFile)) {
  console.error('DevToolsActivePort not found.');
  process.exit(1);
}

const ASSETS_DIR = path.join(import.meta.dirname, 'assets');
const petIdleData = 'data:image/png;base64,' + fs.readFileSync(path.join(ASSETS_DIR, 'pet_idle.png')).toString('base64');
const petScreamData = 'data:image/png;base64,' + fs.readFileSync(path.join(ASSETS_DIR, 'pet_scream.png')).toString('base64');
const petPanicData = 'data:image/png;base64,' + fs.readFileSync(path.join(ASSETS_DIR, 'pet_panic.png')).toString('base64');
const petCuriousData = 'data:image/png;base64,' + fs.readFileSync(path.join(ASSETS_DIR, 'pet_curious.png')).toString('base64');

const port = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/)[0].trim();
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = targets.find((t) => t.type === 'page' && /Antigravity/i.test(t.title || '') && /^https?:|^file:|^app:/.test(t.url || ''))
  || targets.find((t) => t.type === 'page' && /Antigravity/i.test(t.title || ''));

if (!target || !target.webSocketDebuggerUrl) {
  console.error('Main Antigravity page target not found.');
  process.exit(1);
}

const INJECT_CSS = `
/* ==========================================================================
   TOKENS: LIGHT (Arctic Ice) & DARK (Midnight Violet Glass)
   ========================================================================== */
:root {
  --av-mx: 50%;
  --av-my: 50%;
  --av-blue: #3b82f6;
  --av-violet: #8b5cf6;

  /* Light defaults: Sunlit Vale (realistic sun, wind & petals, windmill, tulip meadow & cottage) */
  --av-ink: #0f2438;
  --av-muted: #18354a;
  --av-bg-grad:
    radial-gradient(48% 42% at 84% 16%, rgba(255, 245, 200, 0.72), transparent 62%),
    radial-gradient(60% 45% at 22% 28%, rgba(255, 255, 255, 0.32), transparent 68%),
    linear-gradient(180deg, #3ba8eb 0%, #7fd4fa 44%, #d6f1ff 76%, #fff5dc 100%);
  --av-sidebar-bg: rgba(242, 250, 255, 0.44);
  --av-header-bg: rgba(242, 250, 255, 0.50);
  --av-card-bg: rgba(250, 253, 255, 0.84);
  --av-dialog-bg: rgba(248, 252, 255, 0.95);
  --av-popover-bg: rgba(250, 253, 255, 0.96);
  --av-backdrop-bg: rgba(186, 230, 253, 0.36);
  --av-bubble-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.90), rgba(224, 247, 250, 0.86));
  --av-composer-outer: linear-gradient(135deg, rgba(255, 255, 255, 0.94), rgba(125, 211, 252, 0.68), rgba(134, 239, 172, 0.58));
  --av-composer-inner: rgba(250, 253, 255, 0.88);
  --av-code-bg: rgba(219, 244, 252, 0.82);
  --av-pre-bg: rgba(240, 250, 255, 0.88);
  --av-border: rgba(255, 255, 255, 0.92);
  --av-top-icon: #0f3550;
  --av-top-icon-hover: #d97706;
  --av-ripple: rgba(255, 255, 255, 0.55);
  --av-accent-grad: linear-gradient(135deg, #0ea5e9, #10b981);
  --av-accent-shadow: 0 8px 20px rgba(14, 165, 233, 0.28);
  --av-row-fade: rgba(236, 249, 255, 0.92);
  --av-scroll-thumb: linear-gradient(180deg, rgba(14, 165, 233, 0.55), rgba(34, 197, 94, 0.50));
}

/* Kill ALL dark hover/focus/gradient overlays on sidebar conversation rows! */
.bg-sidebar [class*="from-"],
.bg-sidebar [class*="via-"],
.bg-sidebar [class*="to-"],
.bg-sidebar [class*="bg-gradient"] {
  background-image: linear-gradient(90deg, transparent 0%, var(--av-row-fade) 28%, var(--av-row-fade) 100%) !important;
  background-color: transparent !important;
  --tw-gradient-from: transparent !important;
  --tw-gradient-via: var(--av-row-fade) !important;
  --tw-gradient-to: var(--av-row-fade) !important;
}
.bg-sidebar [class*="group"]:hover,
.bg-sidebar [class*="group"] > div:hover,
.bg-sidebar [class*="hover\\:bg-"]:hover,
.bg-sidebar [class*="cursor-pointer"]:hover,
.bg-sidebar [aria-selected="true"],
.bg-sidebar [data-active="true"],
.bg-sidebar a:hover,
.bg-sidebar button:hover {
  background-color: rgba(255, 255, 255, 0.54) !important;
  background-image: none !important;
  color: var(--av-ink) !important;
}
/* Ensure unclicked & unhovered sidebar conversation rows stay flat (no sticky floating white card!) */
.bg-sidebar :is(.agy-sidebar-row, [data-testid="conversation-row-history"]):not(:hover):not([aria-selected="true"]):not([data-active="true"]),
.bg-sidebar :is(.agy-sidebar-row, [data-testid="conversation-row-history"]):not(:hover):not([aria-selected="true"]):not([data-active="true"]) > div {
  background: transparent !important;
  background-color: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  outline: none !important;
}
.bg-sidebar :is(button, a, div):focus:not(:focus-visible) {
  outline: none !important;
  box-shadow: none !important;
}
/* Force tiny action icon buttons inside hovered rows to stay light/clean */
.bg-sidebar [class*="group"]:hover button,
.bg-sidebar [class*="group"]:hover svg,
.bg-sidebar [class*="cursor-pointer"]:hover svg {
  color: var(--av-ink) !important;
  stroke: currentColor !important;
}
html[data-av-mode="dark"] .bg-sidebar [class*="group"]:hover,
html[data-av-mode="dark"] .bg-sidebar [class*="group"] > div:hover,
html[data-av-mode="dark"] .bg-sidebar [class*="hover\\:bg-"]:hover,
html[data-av-mode="dark"] .bg-sidebar [class*="cursor-pointer"]:hover,
html[data-av-mode="dark"] .bg-sidebar [aria-selected="true"],
html[data-av-mode="dark"] .bg-sidebar [data-active="true"],
html[data-av-mode="dark"] .bg-sidebar a:hover,
html[data-av-mode="dark"] .bg-sidebar button:hover {
  background-color: rgba(139, 92, 246, 0.22) !important;
  background-image: none !important;
}
/* Kill Antigravity's dark ::before fade box behind hovered row Archive / More-options icons */
html[data-av-mode="dark"] body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions,
html[data-av-mode="dark"] body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-shortcut-badge,
html[data-av-mode="dark"] body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions::before,
html[data-av-mode="dark"] body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-shortcut-badge::before,
html[data-av-mode="dark"] body[data-agy-theme] .agy-sidebar-row .agy-row-actions:not([data-flow-actions="true"])::before,
body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-actions::before,
body[data-agy-theme] :is(.agy-sidebar-row, [data-testid="conversation-row-history"]) .agy-row-shortcut-badge::before {
  background: none !important;
  background-color: transparent !important;
  background-image: none !important;
}
html[data-av-mode="dark"] body[data-agy-theme] .agy-sidebar-row .agy-row-actions,
html[data-av-mode="dark"] body[data-agy-theme] [data-testid="conversation-row-history"] .agy-row-actions {
  background: linear-gradient(90deg, transparent 0%, rgba(67, 50, 122, 0.88) 32%, rgba(67, 50, 122, 0.94) 100%) !important;
  border-radius: 0 8px 8px 0 !important;
}
html:not([data-av-mode="dark"]) body[data-agy-theme] .agy-sidebar-row .agy-row-actions,
html:not([data-av-mode="dark"]) body[data-agy-theme] [data-testid="conversation-row-history"] .agy-row-actions {
  background: linear-gradient(90deg, transparent 0%, rgba(236, 249, 255, 0.88) 32%, rgba(236, 249, 255, 0.96) 100%) !important;
  border-radius: 0 8px 8px 0 !important;
}
/* Seamless top-right window controls & titlebar strip (remove dark shell-canvas box) */
[data-testid="window-controls-reserve"],
[data-testid="custom-window-controls"],
[data-testid="pane-titlebar-toolbar"] [class*="shell-canvas"],
[class*="bg-[var(--shell-canvas)]"] {
  background: transparent !important;
  background-color: transparent !important;
}
[data-testid="window-control-minimize"],
[data-testid="window-control-maximize"],
[data-testid="window-control-close"],
[data-testid="toggle-aux-sidebar"],
[data-testid="toggle-overview-panel"],
[data-testid="titlebar-more-actions"] {
  background: transparent !important;
  color: var(--av-top-icon) !important;
  border-radius: 8px !important;
  transition: background-color 0.16s ease, color 0.16s ease !important;
}
[data-testid="window-control-minimize"]:hover,
[data-testid="window-control-maximize"]:hover,
[data-testid="toggle-aux-sidebar"]:hover,
[data-testid="toggle-overview-panel"]:hover,
[data-testid="titlebar-more-actions"]:hover {
  background: rgba(139, 92, 246, 0.22) !important;
  color: var(--av-top-icon-hover) !important;
}
html:not([data-av-mode="dark"]) :is([data-testid="window-control-minimize"], [data-testid="window-control-maximize"], [data-testid="toggle-aux-sidebar"], [data-testid="toggle-overview-panel"], [data-testid="titlebar-more-actions"]):hover {
  background: rgba(255, 255, 255, 0.55) !important;
}
[data-testid="window-control-close"]:hover {
  background: rgba(239, 68, 68, 0.88) !important;
  color: #ffffff !important;
}
/* Feather-soft reading veil separating chat text cleanly from sky/clouds/stars */
html:not([data-av-mode="dark"]) [data-testid="conversation-view"] {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.22) 10%, rgba(255, 255, 255, 0.36) 50%, rgba(255, 255, 255, 0.22) 90%, transparent 100%) !important;
}
html[data-av-mode="dark"] [data-testid="conversation-view"] {
  background: linear-gradient(90deg, transparent 0%, rgba(10, 14, 34, 0.20) 10%, rgba(10, 14, 34, 0.34) 50%, rgba(10, 14, 34, 0.20) 90%, transparent 100%) !important;
}
html:not([data-av-mode="dark"]) [data-testid="conversation-view"] :is(p, li, h1, h2, h3, h4, strong) {
  color: #0b2236 !important;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.65);
}
html[data-av-mode="dark"] [data-testid="conversation-view"] :is(p, li, h1, h2, h3, h4, strong) {
  color: #f4f7ff !important;
  text-shadow: 0 1px 8px rgba(5, 8, 22, 0.78);
}
html[data-av-mode="dark"] code:not(pre code) {
  background: rgba(79, 70, 229, 0.30) !important;
  border-color: rgba(165, 180, 252, 0.34) !important;
  color: #eef2ff !important;
}
/* Daytime Sunlit Vale Layer (pure GPU-composited SVGs — visible ONLY in light mode!) */
@keyframes avSunSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes avSunPulse {
  0%, 100% { transform: scale(1); opacity: 0.92; }
  50%      { transform: scale(1.07); opacity: 1; }
}
@keyframes avMeadowCloud {
  0%   { transform: translateX(-22vw); }
  100% { transform: translateX(120vw); }
}
@keyframes avBirdGlide {
  0%   { transform: translateX(-18vw) translateY(0px); opacity: 0; }
  8%   { opacity: 0.88; }
  45%  { transform: translateX(52vw) translateY(-18px); opacity: 0.88; }
  92%  { opacity: 0.82; }
  100% { transform: translateX(120vw) translateY(-4px); opacity: 0; }
}
@keyframes avBirdFlap {
  0%, 100% { transform: scaleY(1); }
  50%      { transform: scaleY(-0.55); }
}
@keyframes avChimneySmoke {
  0%   { transform: translate(0, 0) scale(0.5); opacity: 0; }
  20%  { opacity: 0.65; }
  100% { transform: translate(22px, -48px) scale(1.65); opacity: 0; }
}
@keyframes avTreeSway {
  0%, 100% { transform: rotate(-1.2deg); }
  50%      { transform: rotate(1.4deg); }
}
@keyframes avWindmillSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes avTulipSway {
  0%, 100% { transform: rotate(-3.2deg); }
  50%      { transform: rotate(3.6deg); }
}
@keyframes avWindGust {
  0%   { stroke-dashoffset: 620; opacity: 0; }
  18%  { opacity: 0.62; }
  65%  { opacity: 0.45; }
  100% { stroke-dashoffset: -420; opacity: 0; }
}
@keyframes avPetalDrift {
  0%   { transform: translate(-8vw, 18vh) rotate(0deg) scale(0.82); opacity: 0; }
  10%  { opacity: 0.92; }
  38%  { transform: translate(34vw, -4vh) rotate(165deg) scale(1.0); }
  70%  { transform: translate(76vw, -16vh) rotate(320deg) scale(0.9); opacity: 0.85; }
  100% { transform: translate(116vw, -26vh) rotate(480deg) scale(0.75); opacity: 0; }
}
#av-world-stage {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  background:
    radial-gradient(60% 45% at 22% 28%, rgba(255, 255, 255, 0.28), transparent 68%),
    linear-gradient(180deg, #3ba8eb 0%, #7fd4fa 44%, #d6f1ff 76%, #fff5dc 100%);
}
#av-sky-sunset, #av-sky-dawn, #av-sky-night {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 2.2s linear;
  z-index: 0;
}
#av-sky-sunset {
  background:
    radial-gradient(62% 52% at 80% 78%, rgba(251, 146, 60, 0.88), transparent 68%),
    radial-gradient(66% 52% at 40% 58%, rgba(244, 114, 182, 0.56), transparent 72%),
    linear-gradient(180deg, #1e1b4b 0%, #581c87 34%, #be185d 64%, #f97316 86%, #fde047 100%);
}
#av-sky-dawn {
  background:
    radial-gradient(62% 52% at 22% 78%, rgba(253, 224, 130, 0.85), transparent 68%),
    radial-gradient(64% 48% at 58% 58%, rgba(249, 168, 212, 0.62), transparent 72%),
    linear-gradient(180deg, #2563eb 0%, #6366f1 32%, #e879f9 62%, #fda4af 82%, #fef08a 100%);
}
#av-sky-night {
  background:
    radial-gradient(60% 50% at 20% 15%, rgba(56, 189, 248, 0.14), transparent 65%),
    radial-gradient(50% 45% at 85% 85%, rgba(167, 139, 250, 0.16), transparent 65%),
    radial-gradient(40% 35% at 70% 25%, rgba(99, 102, 241, 0.14), transparent 60%),
    linear-gradient(180deg, #070c22 0%, #0e173a 52%, #1d1540 100%);
}
#av-night-sky-fx {
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: 0;
  transition: opacity 2.2s linear;
}
#av-day-air-fx {
  position: absolute;
  inset: 0;
  z-index: 3;
  opacity: 1;
  transition: opacity 2.2s linear;
}
#av-terrain-layer {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}
#av-twilight-glaze {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 38vh;
  background: linear-gradient(180deg, transparent 0%, rgba(251, 146, 60, 0.28) 55%, rgba(244, 63, 94, 0.24) 100%);
  mix-blend-mode: soft-light;
  opacity: 0;
  transition: opacity 2.2s linear;
  z-index: 2;
}
/* Realistic luminous Sun + soft atmospheric corona + optical lens flare bokeh */
#av-sun-celestial.av-sun-wrap {
  position: absolute;
  left: 50%;
  top: 16%;
  transform: translate(-50%, -50%);
  width: 156px;
  height: 156px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: left 1.1s linear, top 1.1s linear, opacity 1.8s ease;
}
#av-sun-celestial .av-sun-bloom {
  position: absolute;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle,
    rgba(255, 253, 235, 0.78) 0%,
    rgba(255, 244, 196, 0.42) 22%,
    rgba(253, 224, 130, 0.16) 46%,
    rgba(251, 191, 36, 0.04) 68%,
    transparent 82%);
  animation: avSunPulse 9s ease-in-out infinite;
}
#av-sun-celestial .av-sun-corona {
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: repeating-conic-gradient(
    from 0deg,
    rgba(255, 251, 224, 0.24) 0deg 6deg,
    transparent 6deg 18deg,
    rgba(254, 240, 138, 0.16) 18deg 23deg,
    transparent 23deg 36deg
  );
  -webkit-mask-image: radial-gradient(circle, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.35) 52%, transparent 74%);
  mask-image: radial-gradient(circle, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.35) 52%, transparent 74%);
  filter: blur(5px);
  animation: avSunSpin 68s linear infinite;
}
#av-sun-celestial .av-sun-core {
  position: relative;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: radial-gradient(circle at 46% 44%,
    #ffffff 0%,
    #fffef6 36%,
    #fef3b5 66%,
    #fde082 88%,
    rgba(251, 191, 36, 0.85) 100%);
  box-shadow:
    0 0 22px 6px rgba(255, 255, 240, 0.92),
    0 0 60px 14px rgba(253, 224, 71, 0.58),
    0 0 130px 30px rgba(251, 191, 36, 0.26);
}
#av-sun-celestial .av-flare {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(2px);
}
#av-world-stage .av-m-cloud {
  position: absolute;
  left: 0;
  animation: avMeadowCloud 72s linear infinite;
  will-change: transform;
}
#av-world-stage .av-wind-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
#av-world-stage .av-wind-path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.72);
  stroke-linecap: round;
  stroke-dasharray: 180 440;
  animation: avWindGust 7.5s ease-in-out infinite;
}
#av-world-stage .av-petal {
  position: absolute;
  left: 0;
  pointer-events: none;
  animation: avPetalDrift 14s linear infinite;
  will-change: transform, opacity;
}
#av-world-controls {
  position: fixed;
  left: 18px;
  bottom: 52px;
  z-index: 2147482000;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}
#av-mode-toggle, #av-freeze-btn {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  background: var(--av-card-bg);
  color: var(--av-ink);
  border: 1px solid var(--av-border);
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.14);
  transition: transform 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
}
#av-mode-toggle:hover, #av-freeze-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(139, 92, 246, 0.24);
}
#av-freeze-btn[data-frozen="1"] {
  border-color: rgba(56, 189, 248, 0.65);
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.35);
}
/* Startup Antigravity Logo Gradual Color-Fill Splash Screen */
@keyframes avLogoClipFill {
  0%   { clip-path: inset(100% 0 0 0); -webkit-clip-path: inset(100% 0 0 0); }
  100% { clip-path: inset(0% 0 0 0);   -webkit-clip-path: inset(0% 0 0 0); }
}
@keyframes avLogoGlowDone {
  0%   { transform: scale(1);    filter: drop-shadow(0 0 18px rgba(56, 189, 248, 0.45)); }
  50%  { transform: scale(1.07); filter: drop-shadow(0 0 38px rgba(167, 139, 250, 0.95)); }
  100% { transform: scale(1.02); filter: drop-shadow(0 0 24px rgba(56, 189, 248, 0.65)); }
}
@keyframes avSplashBarFill {
  0%   { transform: scaleX(0); }
  100% { transform: scaleX(1); }
}
#av-launch-splash {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  pointer-events: none;
  opacity: 1;
  transform: scale(1);
  transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  background: radial-gradient(60% 60% at 50% 45%, rgba(235, 248, 255, 0.97), rgba(206, 237, 255, 0.99) 65%, rgba(246, 248, 255, 1) 100%);
  backdrop-filter: blur(18px);
}
#av-launch-splash[data-dark="1"] {
  background: radial-gradient(60% 60% at 50% 45%, rgba(15, 23, 56, 0.97), rgba(8, 12, 32, 0.99) 65%, rgba(5, 8, 22, 1) 100%);
}
#av-launch-splash.av-splash-open {
  opacity: 0;
  transform: scale(1.08);
}
#av-launch-splash .av-splash-logo-box {
  position: relative;
  width: 140px;
  height: 140px;
}
#av-launch-splash .av-splash-logo-base,
#av-launch-splash .av-splash-logo-fill {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
#av-launch-splash .av-splash-logo-fill {
  clip-path: inset(100% 0 0 0);
  -webkit-clip-path: inset(100% 0 0 0);
  animation: avLogoClipFill 1.7s cubic-bezier(0.28, 0.06, 0.22, 1) forwards;
  filter: drop-shadow(0 0 18px rgba(56, 189, 248, 0.50));
}
#av-launch-splash.av-splash-done .av-splash-logo-box {
  animation: avLogoGlowDone 0.4s ease-in-out forwards;
}
#av-launch-splash .av-splash-track {
  width: 124px;
  height: 3px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(148, 163, 184, 0.28);
}
#av-launch-splash .av-splash-bar {
  width: 100%;
  height: 100%;
  transform-origin: left center;
  transform: scaleX(0);
  border-radius: 999px;
  background: linear-gradient(90deg, #38bdf8, #818cf8, #c084fc, #fde047);
  animation: avSplashBarFill 1.65s cubic-bezier(0.32, 0.08, 0.24, 1) forwards;
}
#av-launch-splash .av-splash-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: #0f2438;
  opacity: 0.78;
}
#av-launch-splash[data-dark="1"] .av-splash-label {
  color: #e0e7ff;
}
#av-world-stage .av-flock {
  position: absolute;
  left: 0;
  display: flex;
  gap: 8px;
  animation: avBirdGlide 28s linear infinite;
  will-change: transform;
}
#av-world-stage .av-bird {
  display: inline-block;
  transform-origin: center;
  animation: avBirdFlap 0.65s ease-in-out infinite;
}
#av-terrain-layer .av-meadow-svg,
#av-terrain-layer .av-night-meadow-svg {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 36vh;
  min-height: 210px;
  max-height: 330px;
  display: block;
}
#av-terrain-layer .av-night-meadow-svg {
  z-index: 3;
  opacity: 0;
  transition: opacity 2.2s linear;
}
#av-terrain-layer .av-smoke-puff {
  transform-box: fill-box;
  transform-origin: center;
  animation: avChimneySmoke 4.8s ease-out infinite;
}
#av-terrain-layer .av-tree-sway {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: avTreeSway 5.5s ease-in-out infinite;
}
#av-terrain-layer .av-wm-sails {
  transform-box: fill-box;
  transform-origin: center;
  animation: avWindmillSpin 14s linear infinite;
}
#av-terrain-layer .av-tulip {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: avTulipSway 4.2s ease-in-out infinite;
}
@keyframes avFirefly {
  0%, 100% { transform: translate(0, 0) scale(0.7); opacity: 0.25; }
  45%      { transform: translate(12px, -16px) scale(1.15); opacity: 0.95; }
  75%      { transform: translate(-6px, -8px) scale(0.95); opacity: 0.65; }
}
#av-terrain-layer .av-firefly {
  transform-box: fill-box;
  transform-origin: center;
  animation: avFirefly 5.2s ease-in-out infinite;
}

html[data-av-mode="dark"] {
  --av-ink: #f0f4ff;
  --av-muted: #dbe6ff;
  --av-bg-grad:
    radial-gradient(60% 50% at 20% 15%, rgba(56, 189, 248, 0.14), transparent 65%),
    radial-gradient(50% 45% at 85% 85%, rgba(167, 139, 250, 0.16), transparent 65%),
    radial-gradient(40% 35% at 70% 25%, rgba(99, 102, 241, 0.14), transparent 60%),
    linear-gradient(180deg, #070c22 0%, #0e173a 52%, #1d1540 100%);
  --av-sidebar-bg: rgba(13, 20, 48, 0.42);
  --av-header-bg: rgba(13, 20, 48, 0.46);
  --av-card-bg: rgba(24, 34, 70, 0.58);
  --av-dialog-bg: rgba(18, 26, 54, 0.94);
  --av-popover-bg: rgba(20, 28, 58, 0.95);
  --av-backdrop-bg: rgba(6, 10, 26, 0.44);
  --av-bubble-bg: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(167, 139, 250, 0.24));
  --av-composer-outer: linear-gradient(135deg, rgba(147, 197, 253, 0.46), rgba(167, 139, 250, 0.48), rgba(253, 230, 138, 0.30));
  --av-composer-inner: rgba(16, 24, 52, 0.82);
  --av-code-bg: rgba(129, 140, 248, 0.20);
  --av-pre-bg: rgba(10, 15, 36, 0.86);
  --av-border: rgba(191, 207, 255, 0.24);
  --av-top-icon: #dbeafe;
  --av-top-icon-hover: #fde68a;
  --av-ripple: rgba(167, 139, 250, 0.26);
  --av-accent-grad: linear-gradient(135deg, #3b82f6, #8b5cf6);
  --av-accent-shadow: 0 8px 20px rgba(99, 102, 241, 0.30);
  --av-row-fade: rgba(67, 50, 122, 0.88);
  --av-scroll-thumb: linear-gradient(180deg, rgba(96, 165, 250, 0.55), rgba(139, 92, 246, 0.48));
}

@keyframes avTwinkle {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.84); opacity: 0.45; }
  50% { transform: translate3d(8px, -10px, 0) scale(1.18); opacity: 1; }
}
@keyframes avSparkle {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.78) rotate(0deg); opacity: 0.5; }
  50% { transform: translate3d(-10px, 8px, 0) scale(1.22) rotate(22deg); opacity: 1; }
}
@keyframes avMoonFloat {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-24deg); }
  50% { transform: translate3d(0, -10px, 0) rotate(-18deg); }
}
@keyframes avShoot {
  0% { transform: translate3d(0, 0, 0) rotate(-28deg); opacity: 0; }
  5% { opacity: 0.9; }
  16% { transform: translate3d(-420px, 220px, 0) rotate(-28deg); opacity: 0; }
  100% { transform: translate3d(-420px, 220px, 0) rotate(-28deg); opacity: 0; }
}
/* Make sure app UI & chat text always sit ABOVE the starry sky layer */
#root {
  position: relative;
  z-index: 2;
}

/* 1. Compact, painterly SVG Aurora Borealis strictly behind text */
@keyframes avAuroraWave {
  0%, 100% { transform: translate3d(-2%, 0, 0) scaleY(1.0); opacity: 0.68; }
  50% { transform: translate3d(2%, 5px, 0) scaleY(1.06); opacity: 0.80; }
}
.av-aurora-wrap {
  position: absolute;
  top: 64px;
  left: 16%;
  width: 82%;
  height: 30%;
  pointer-events: none;
  z-index: 0;
  animation: avAuroraWave 14s ease-in-out infinite;
}
.av-aurora-wrap svg {
  width: 100%;
  height: 100%;
  display: block;
}
/* Subtle protective night text-shadow so white text pops cleanly off the starry/aurora sky */
html[data-av-mode="dark"] main p,
html[data-av-mode="dark"] main li,
html[data-av-mode="dark"] main h1,
html[data-av-mode="dark"] main h2,
html[data-av-mode="dark"] main h3,
html[data-av-mode="dark"] main h4,
html[data-av-mode="dark"] main strong,
html[data-av-mode="dark"] [role="main"] p,
html[data-av-mode="dark"] [role="main"] li {
  color: #f4f7ff !important;
  text-shadow: 0 1px 10px rgba(5, 9, 26, 0.78), 0 0 2px rgba(5, 9, 26, 0.65);
}
html[data-av-mode="dark"] .agy-user-bubble {
  background: linear-gradient(135deg, rgba(22, 34, 72, 0.76), rgba(44, 34, 86, 0.74)) !important;
}

/* 2. Smooth organic SVG night clouds (soft moonlight rim, wispy fade) */
@keyframes avCloudDrift {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(26px, -4px, 0); }
}
.av-cloud-svg {
  position: absolute;
  pointer-events: none;
  animation: avCloudDrift 22s ease-in-out infinite;
}
.av-cloud-svg.c-moon {
  top: 158px; right: 10px;
  width: 240px; height: 90px;
  opacity: 0.92;
  animation-duration: 18s;
}
.av-cloud-svg.c-low {
  bottom: 72px; left: 260px;
  width: 300px; height: 105px;
  opacity: 0.72;
  animation-duration: 28s;
  animation-delay: -10s;
}
.av-cloud-svg.c-mid {
  top: 50%; right: 24px;
  width: 210px; height: 80px;
  opacity: 0.68;
  animation-duration: 24s;
  animation-delay: -6s;
}

.av-star {
  position: absolute;
  border-radius: 50%;
  animation: avTwinkle ease-in-out infinite;
}
.av-sparkle {
  position: absolute;
  line-height: 1;
  animation: avSparkle ease-in-out infinite;
}
.av-shooting-star {
  position: absolute;
  width: 110px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(254, 240, 138, 0.96), rgba(196, 181, 253, 0.48), transparent);
  animation: avShoot 7.5s linear infinite;
}
#av-moon-celestial.av-moon {
  position: absolute;
  top: 20%;
  left: 78%;
  transform: translate(-50%, -50%);
  font-size: 118px;
  line-height: 1;
  opacity: 0;
  z-index: 2;
  filter: drop-shadow(0 0 36px rgba(253, 230, 138, 0.62));
  transition: left 1.1s linear, top 1.1s linear, opacity 1.8s ease;
}

/* Sync Tailwind host CSS tokens */
:root, html, body, .dark, [data-theme="dark"], .agy-inset-shell {
  --background: transparent !important;
  --shell-canvas: transparent !important;
  --shell: transparent !important;
  --row-bg: transparent !important;
  --foreground: var(--av-ink) !important;
  --card: var(--av-card-bg) !important;
  --card-foreground: var(--av-ink) !important;
  --popover: var(--av-popover-bg) !important;
  --popover-foreground: var(--av-ink) !important;
  --sidebar: var(--av-sidebar-bg) !important;
  --sidebar-foreground: var(--av-ink) !important;
  --sidebar-accent: rgba(139, 92, 246, 0.16) !important;
  --sidebar-accent-foreground: var(--av-ink) !important;
  --sidebar-border: var(--av-border) !important;
  --border: var(--av-border) !important;
  --muted-foreground: var(--av-muted) !important;
  --accent: rgba(139, 92, 246, 0.16) !important;
  --primary: #4f46e5 !important;
  --primary-foreground: #ffffff !important;
  color: var(--av-ink) !important;
}
/* Fix black background & thick black shadows when opening split Browser tabs */
body[data-has-browser-hole="true"] [data-split-panes] .agy-sheet[data-sheet-inset] [data-tiling-pane] > [data-pane-id] > :first-child,
body[data-has-browser-hole="true"] .agy-inset-shell > [data-split-root] > [data-split-sash],
body[data-has-browser-hole="true"] .browser-hole-opaque:not([data-has-browser-hole="true"]) {
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
}
body[data-has-browser-hole="true"] .agy-sheet[data-sheet-inset] :is([data-main-content-body], [data-side-panel-body], [data-side-panel-strip]) {
  box-shadow: none !important;
}

/* Clear, high-contrast text selection highlight (::selection) */
::selection {
  background: rgba(99, 102, 241, 0.36) !important;
  color: #0b1220 !important;
}
html[data-av-mode="dark"] ::selection {
  background: rgba(96, 165, 250, 0.52) !important;
  color: #ffffff !important;
}

/* Smooth Typography */
html, body {
  background: var(--av-bg-grad) !important;
  color: var(--av-ink) !important;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  transition: background 0.35s ease, color 0.25s ease;
}

body, p, li, h1, h2, h3, h4, strong, b { color: var(--av-ink) !important; }
[class*="text-muted"], [class*="text-gray-"], [class*="text-zinc-"], [class*="text-neutral-"],
[class*="text-slate-4"], [class*="text-slate-5"], [class*="text-foreground/"], [class*="text-secondary"],
small, time, label {
  color: var(--av-muted) !important;
  text-shadow: 0 1px 3px rgba(255, 255, 255, 0.85), 0 0 1px rgba(255, 255, 255, 0.72) !important;
}
html[data-av-mode="dark"] :is([class*="text-muted"], [class*="text-gray-"], [class*="text-zinc-"], [class*="text-neutral-"], [class*="text-slate-4"], [class*="text-slate-5"], [class*="text-foreground/"], [class*="text-secondary"], small, time, label) {
  text-shadow: 0 1px 6px rgba(5, 8, 22, 0.88), 0 0 2px rgba(5, 8, 22, 0.75) !important;
}
input::placeholder, textarea::placeholder { color: var(--av-muted) !important; opacity: 0.92 !important; }

/* Clear root wrappers */
#root, #root > div, main, [role="main"], [data-av-clear="1"] {
  background-color: transparent !important;
  background-image: none !important;
}

/* Soft backdrop behind Settings modal */
[data-av-backdrop="1"] {
  background: var(--av-backdrop-bg) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
}

/* Smooth Fade-Slide Animation */
@keyframes avFadeSlide {
  from { opacity: 0; transform: translateY(8px) scale(0.99); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Opaque Frosted Glass Settings Dialog + Plugins / Automations Full-View & Sticky Header */
[role="dialog"], [data-av-dialog="1"] {
  background: var(--av-dialog-bg) !important;
  backdrop-filter: blur(22px) saturate(155%) !important;
  -webkit-backdrop-filter: blur(22px) saturate(155%) !important;
  border: 1px solid var(--av-border) !important;
  box-shadow: 0 24px 64px rgba(59, 130, 246, 0.16), 0 8px 24px rgba(139, 92, 246, 0.10) !important;
  color: var(--av-ink) !important;
  animation: avFadeSlide 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
div.overflow-hidden.h-full.min-h-0.bg-background:not(:has([data-testid="conversation-view"])) {
  background: var(--av-dialog-bg) !important;
  backdrop-filter: blur(20px) saturate(150%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(150%) !important;
  color: var(--av-ink) !important;
}
div[class*="sticky"][class*="top-0"]:not(.md-table-host > div):not([class*="-mb-8"]) {
  background: var(--av-dialog-bg) !important;
  backdrop-filter: blur(20px) saturate(155%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(155%) !important;
  border-bottom: 1px solid var(--av-border) !important;
}
/* Keep floating Markdown table action strip (expand / more) completely transparent! */
.md-table-host > div[class*="sticky"],
.md-table-host > div[class*="-mb-8"] {
  background: transparent !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: none !important;
}
/* Home / New Conversation Overview Stats Card ("What's up next?") */
[data-av-stats-card="1"] {
  background: rgba(248, 252, 255, 0.80) !important;
  backdrop-filter: blur(18px) saturate(145%) !important;
  -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
  border: 1px solid rgba(255, 255, 255, 0.92) !important;
  box-shadow: 0 16px 42px rgba(14, 165, 233, 0.14) !important;
  color: #0b2236 !important;
}
html[data-av-mode="dark"] [data-av-stats-card="1"] {
  background: rgba(16, 24, 54, 0.80) !important;
  border: 1px solid rgba(191, 207, 255, 0.24) !important;
  box-shadow: 0 16px 42px rgba(5, 8, 24, 0.44) !important;
  color: #f4f7ff !important;
}
[data-av-stats-card="1"] [data-av-stats-tile="1"] {
  background: rgba(255, 255, 255, 0.72) !important;
  border: 1px solid rgba(148, 163, 184, 0.24) !important;
}
html[data-av-mode="dark"] [data-av-stats-card="1"] [data-av-stats-tile="1"] {
  background: rgba(30, 41, 82, 0.68) !important;
  border: 1px solid rgba(191, 207, 255, 0.18) !important;
}
[data-av-stats-card="1"] [class*="text-muted"],
[data-av-stats-card="1"] [class*="text-secondary"],
[data-av-stats-card="1"] [class*="text-foreground/"],
[data-av-stats-card="1"] p {
  color: #334e68 !important;
}
html[data-av-mode="dark"] [data-av-stats-card="1"] [class*="text-muted"],
html[data-av-mode="dark"] [data-av-stats-card="1"] [class*="text-secondary"],
html[data-av-mode="dark"] [data-av-stats-card="1"] [class*="text-foreground/"],
html[data-av-mode="dark"] [data-av-stats-card="1"] p {
  color: #c2cceb !important;
}
[data-av-stats-card="1"] :is(strong, b, h1, h2, h3, [class*="font-semibold"], [class*="font-medium"], [class*="font-bold"]) {
  color: #0b2236 !important;
}
html[data-av-mode="dark"] [data-av-stats-card="1"] :is(strong, b, h1, h2, h3, [class*="font-semibold"], [class*="font-medium"], [class*="font-bold"]) {
  color: #f4f7ff !important;
}
/* Markdown tables & table header row (fix dark unreadable thead/th!) */
[data-testid="conversation-view"] table {
  background: rgba(255, 255, 255, 0.56) !important;
  border-color: rgba(148, 163, 184, 0.28) !important;
}
html[data-av-mode="dark"] [data-testid="conversation-view"] table {
  background: rgba(16, 24, 54, 0.42) !important;
  border-color: rgba(191, 207, 255, 0.22) !important;
}
[data-testid="conversation-view"] :is(thead, thead tr, th) {
  background: rgba(14, 165, 233, 0.16) !important;
  background-color: rgba(14, 165, 233, 0.16) !important;
  color: #0b2236 !important;
  font-weight: 700 !important;
  border-color: rgba(14, 165, 233, 0.28) !important;
}
html[data-av-mode="dark"] [data-testid="conversation-view"] :is(thead, thead tr, th) {
  background: rgba(99, 102, 241, 0.34) !important;
  background-color: rgba(99, 102, 241, 0.34) !important;
  color: #f4f7ff !important;
  text-shadow: 0 1px 4px rgba(5, 8, 22, 0.65) !important;
  border-color: rgba(165, 180, 252, 0.28) !important;
}
[data-testid="conversation-view"] :is(tbody, tbody tr, td) {
  background: transparent !important;
  color: var(--av-ink) !important;
  border-color: rgba(148, 163, 184, 0.24) !important;
}
html[data-av-mode="dark"] [data-testid="conversation-view"] :is(tbody, tbody tr, td) {
  border-color: rgba(191, 207, 255, 0.16) !important;
}
[data-testid="conversation-view"] tbody tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.16) !important;
}
html[data-av-mode="dark"] [data-testid="conversation-view"] tbody tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.05) !important;
}
[role="dialog"] p, [role="dialog"] span, [role="dialog"] label, [role="dialog"] div { color: var(--av-ink); }
[role="dialog"] [class*="text-muted"], [role="dialog"] [class*="text-foreground/"] { color: var(--av-muted) !important; }

/* Popovers, Model Menus & Dropdowns */
[role="menu"], [role="listbox"], [data-radix-popper-content-wrapper] > div, [data-av-popover="1"] {
  background: var(--av-popover-bg) !important;
  backdrop-filter: blur(16px) saturate(145%) !important;
  -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
  border: 1px solid var(--av-border) !important;
  box-shadow: 0 14px 34px rgba(37, 99, 235, 0.14), 0 4px 12px rgba(139, 92, 246, 0.10) !important;
  color: var(--av-ink) !important;
  animation: avFadeSlide 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
[role="menu"] *, [role="listbox"] *, [data-av-popover="1"] * { color: var(--av-ink); }
[role="menuitem"]:hover, [role="option"]:hover, [data-av-popover="1"] button:hover {
  background: rgba(139, 92, 246, 0.14) !important;
}
[data-av-sync-dark="1"] {
  background: var(--av-popover-bg) !important;
  backdrop-filter: blur(16px) saturate(145%) !important;
  -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
  border-color: var(--av-border) !important;
  color: var(--av-ink) !important;
}
[data-av-sync-dark="1"] :is(p, span, div, label, li, button) {
  color: var(--av-ink);
}
[data-av-sync-dark="1"] button:hover {
  background-color: rgba(139, 92, 246, 0.14) !important;
}

/* Sidebar & Header */
.bg-sidebar {
  background: var(--av-sidebar-bg) !important;
  backdrop-filter: blur(14px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(14px) saturate(140%) !important;
  border-color: var(--av-border) !important;
  color: var(--av-ink) !important;
}
.bg-sidebar .bg-sidebar, .bg-sidebar [class*="section-header"] {
  background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
}
.bg-sidebar span, .bg-sidebar a, .bg-sidebar button { color: var(--av-ink); }

header {
  background: var(--av-header-bg) !important;
  backdrop-filter: blur(12px) saturate(140%) !important;
  border-bottom: 1px solid var(--av-border) !important;
}

/* User Message Bubbles */
.agy-user-bubble {
  background: var(--av-bubble-bg) !important;
  backdrop-filter: blur(12px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(140%) !important;
  border: 1px solid var(--av-border) !important;
  box-shadow: 0 8px 22px rgba(59, 130, 246, 0.10) !important;
  color: var(--av-ink) !important;
  animation: avFadeSlide 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.agy-user-bubble * { color: var(--av-ink) !important; }

/* Code & Pre glass styling */
code:not(pre code) {
  background: var(--av-code-bg) !important;
  border: 1px solid rgba(139, 92, 246, 0.22) !important;
  border-radius: 7px !important;
  padding: 1px 6px !important;
  color: var(--av-ink) !important;
}
pre {
  background: var(--av-pre-bg) !important;
  backdrop-filter: blur(16px) !important;
  border: 1px solid var(--av-border) !important;
  border-radius: 14px !important;
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.08) !important;
}

/* Composer + Focus Glow */
.surface-composer {
  background: var(--av-composer-outer) !important;
  box-shadow: 0 18px 44px rgba(37, 99, 235, 0.14), 0 4px 16px rgba(139, 92, 246, 0.12) !important;
  border: none !important;
  transition: box-shadow 0.25s ease !important;
}
.surface-composer:focus-within {
  box-shadow: 0 18px 48px rgba(59, 130, 246, 0.24), 0 0 0 3px rgba(139, 92, 246, 0.24) !important;
}
.surface-composer-card {
  background: var(--av-composer-inner) !important;
  backdrop-filter: blur(22px) saturate(170%) !important;
  -webkit-backdrop-filter: blur(22px) saturate(170%) !important;
  color: var(--av-ink) !important;
}
.surface-composer-card *, .surface-composer-card textarea, .surface-composer-card [contenteditable="true"] {
  color: var(--av-ink) !important;
}

/* Accent Gradient Buttons (+ New Conversation, Send/Voice, Active Toggle Pills) */
[data-av-new-btn="1"],
[data-av-send-btn="1"],
[data-av-pill-active="1"],
.surface-composer-card button[aria-label*="voice" i],
.surface-composer-card button[aria-label*="Voice" i],
.surface-composer-card button[aria-label*="Send" i] {
  background: var(--av-accent-grad) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.62) !important;
  box-shadow: var(--av-accent-shadow) !important;
}
[data-av-new-btn="1"] *, [data-av-send-btn="1"] *, [data-av-pill-active="1"] *,
[data-av-new-btn="1"] svg, [data-av-send-btn="1"] svg,
.surface-composer-card button[aria-label*="voice" i] svg {
  color: #ffffff !important; stroke: #ffffff !important;
}

[data-av-pill="1"] {
  background: var(--av-code-bg) !important;
  border: 1px solid var(--av-border) !important;
  color: var(--av-ink) !important;
}

/* Top bar logos & icons */
[data-av-top-icon="1"], [data-av-top-icon="1"] svg {
  color: var(--av-top-icon) !important;
  stroke: currentColor !important;
  background-color: transparent !important;
  transition: color 0.18s ease, background-color 0.18s ease !important;
}
[data-av-top-icon="1"]:hover, [data-av-top-icon="1"]:hover svg {
  color: var(--av-top-icon-hover) !important;
  stroke: var(--av-top-icon-hover) !important;
  background-color: rgba(139, 92, 246, 0.14) !important;
  border-radius: 8px !important;
}

/* Liquid Ripple on Click */
@keyframes avRippleAnim {
  from { transform: translate(-50%, -50%) scale(0.2); opacity: 0.65; }
  to { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
}
.av-ripple {
  position: fixed;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 2147483500;
  background: radial-gradient(circle, var(--av-ripple) 0%, transparent 70%);
  animation: avRippleAnim 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* Effort Level Badge & Interactive Glowing Effort Bar inside Model Picker! */
@keyframes avEffortShimmer {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes avEffortPulse {
  0%, 100% { box-shadow: 0 0 10px var(--ef-glow, rgba(99, 102, 241, 0.35)); }
  50%      { box-shadow: 0 0 20px var(--ef-glow, rgba(139, 92, 246, 0.65)); }
}
[data-av-effort-pill="low"] {
  background: rgba(56, 189, 248, 0.16) !important;
  border: 1px solid rgba(56, 189, 248, 0.42) !important;
  border-radius: 999px !important;
  padding: 2px 10px !important;
}
[data-av-effort-pill="medium"] {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(99, 102, 241, 0.24)) !important;
  border: 1px solid rgba(99, 102, 241, 0.46) !important;
  border-radius: 999px !important;
  padding: 2px 10px !important;
  --ef-glow: rgba(99, 102, 241, 0.35);
  animation: avEffortPulse 3.2s ease-in-out infinite;
}
[data-av-effort-pill="high"], [data-av-effort-pill="max"] {
  background: linear-gradient(120deg, rgba(99, 102, 241, 0.32), rgba(168, 85, 247, 0.36), rgba(236, 72, 153, 0.28)) !important;
  background-size: 200% 200% !important;
  border: 1px solid rgba(192, 132, 252, 0.62) !important;
  border-radius: 999px !important;
  padding: 2px 10px !important;
  --ef-glow: rgba(168, 85, 247, 0.55);
  animation: avEffortPulse 2.1s ease-in-out infinite, avEffortShimmer 4s ease infinite;
}

/* Hide effort text inside left model selector so Left = Model ONLY, Right = Effort Slider! */
[data-testid="model-selector-trigger-label"] > span {
  display: none !important;
}

/* External Draggable Effort Slider — 4 Levels (Low, Medium, High, Extra High) with progressive BLAZING FIRE! */
@keyframes avFireGlowLow {
  0%, 100% { box-shadow: 0 0 8px rgba(56, 189, 248, 0.30); }
  50%      { box-shadow: 0 0 14px rgba(56, 189, 248, 0.50); }
}
@keyframes avFireGlowMed {
  0%, 100% { box-shadow: 0 0 14px rgba(139, 92, 246, 0.45), 0 -3px 12px rgba(251, 146, 60, 0.28); }
  50%      { box-shadow: 0 0 22px rgba(168, 85, 247, 0.65), 0 -6px 18px rgba(249, 115, 22, 0.48); }
}
@keyframes avFireGlowHigh {
  0%, 100% { box-shadow: 0 0 16px rgba(249, 115, 22, 0.72), 0 0 8px rgba(239, 68, 68, 0.68), inset 0 0 10px rgba(251, 146, 60, 0.34); }
  50%      { box-shadow: 0 0 22px rgba(236, 72, 153, 0.76), 0 0 10px rgba(249, 115, 22, 0.80), inset 0 0 14px rgba(253, 224, 71, 0.42); }
}
@keyframes avFireGlowXHigh {
  0%, 100% { box-shadow: 0 0 20px rgba(251, 146, 60, 0.90), 0 0 10px rgba(239, 68, 68, 0.90), inset 0 0 14px rgba(254, 240, 138, 0.50); }
  33%      { box-shadow: 0 0 24px rgba(103, 232, 249, 0.85), 0 0 12px rgba(249, 115, 22, 0.92), inset 0 0 18px rgba(255, 255, 255, 0.55); }
  66%      { box-shadow: 0 0 22px rgba(236, 72, 153, 0.90), 0 0 10px rgba(251, 146, 60, 0.94), inset 0 0 16px rgba(254, 240, 138, 0.52); }
}
@keyframes avSparkRise {
  0%   { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-20px) translateX(var(--sx, 5px)) scale(0.2); opacity: 0; }
}
@keyframes avFlameLick {
  0%, 100% { transform: scaleY(0.75) skewX(-6deg); opacity: 0.85; }
  35%      { transform: scaleY(1.18) skewX(5deg); opacity: 1; }
  70%      { transform: scaleY(0.90) skewX(-3deg); opacity: 0.92; }
}
@keyframes avStrike1 {
  0%, 74%, 100% { opacity: 0; }
  76%           { opacity: 1; }
  79%           { opacity: 0.15; }
  82%           { opacity: 1; }
  86%           { opacity: 0; }
}
@keyframes avStrike2 {
  0%, 38%, 100% { opacity: 0; }
  40%           { opacity: 1; }
  43%           { opacity: 0.2; }
  45%           { opacity: 0.95; }
  49%           { opacity: 0; }
}
/* Organic molten fire glow aura (replaces fake SVG flame tongues!) */
@keyframes avHeatAura {
  0%, 100% { transform: scaleX(0.98) scaleY(0.96); opacity: 0.72; }
  50%      { transform: scaleX(1.03) scaleY(1.08); opacity: 0.98; }
}
#av-ext-effort[data-lvl="2"]::before,
#av-ext-effort[data-lvl="3"]::before {
  content: "";
  position: absolute;
  inset: -4px -2px -2px -2px;
  border-radius: 999px;
  pointer-events: none;
  z-index: -1;
  filter: blur(10px);
  animation: avHeatAura 0.75s ease-in-out infinite;
}
#av-ext-effort[data-lvl="2"]::before {
  background: radial-gradient(80% 90% at 50% 60%, rgba(249, 115, 22, 0.72), rgba(239, 68, 68, 0.55) 55%, transparent 90%);
}
#av-ext-effort[data-lvl="3"]::before {
  inset: -6px -4px -2px -4px;
  filter: blur(13px);
  animation-duration: 0.52s;
  background: radial-gradient(85% 95% at 50% 55%, rgba(254, 240, 138, 0.75), rgba(249, 115, 22, 0.78) 45%, rgba(236, 72, 153, 0.58) 78%, transparent 100%);
}
#av-ext-effort .av-lightning-layer {
  display: none;
  position: absolute;
  inset: -26px -14px -8px -14px;
  pointer-events: none;
  z-index: 5;
}
#av-ext-effort[data-lvl="3"] .av-lightning-layer { display: block; }
#av-ext-effort .av-strike-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 4px #ffffff) drop-shadow(0 0 10px #38bdf8) drop-shadow(0 0 16px #c084fc);
}
#av-ext-effort .av-strike-svg.s1 { animation: avStrike1 1.45s linear infinite; }
#av-ext-effort .av-strike-svg.s2 { animation: avStrike2 1.85s linear infinite; }
/* Hide Base UI menu flash during instant silent effort switch! */
body.av-switching-effort [role="menu"],
body.av-switching-effort [data-radix-popper-content-wrapper] {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: none !important;
}

#av-ext-effort {
  position: relative;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  gap: 12px;
  padding: 6px 16px 6px 14px;
  margin-left: 10px;
  height: 36px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.42);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  overflow: visible;
  transition: box-shadow 0.28s ease, border-color 0.28s ease, background 0.28s ease;
}
html:not([data-av-mode="dark"]) #av-ext-effort {
  background: rgba(255, 255, 255, 0.46);
}
#av-ext-effort[data-lvl="0"] {
  background: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.45);
  animation: avFireGlowLow 3.2s ease-in-out infinite;
}
#av-ext-effort[data-lvl="1"] {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(139, 92, 246, 0.18));
  border-color: rgba(168, 85, 247, 0.62);
  animation: avFireGlowMed 2.0s ease-in-out infinite;
}
#av-ext-effort[data-lvl="2"] {
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.18), rgba(236, 72, 153, 0.16));
  border-color: rgba(251, 146, 60, 0.92);
  animation: avFireGlowHigh 0.9s ease-in-out infinite;
}
#av-ext-effort[data-lvl="3"] {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.22), rgba(236, 72, 153, 0.20), rgba(253, 224, 71, 0.16));
  border-color: #fde047;
  animation: avFireGlowXHigh 0.6s ease-in-out infinite;
}
#av-ext-effort .av-flame-sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}
#av-ext-effort .av-spark {
  position: absolute;
  bottom: 4px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: radial-gradient(circle, #fef08a 0%, #f97316 60%, transparent 100%);
  animation: avSparkRise linear infinite;
  opacity: 0;
}
#av-ext-effort[data-lvl="0"] .av-spark { display: none; }
#av-ext-effort[data-lvl="1"] .av-spark:nth-child(n+4) { display: none; }
#av-ext-effort[data-lvl="1"] .av-spark { background: radial-gradient(circle, #e0f2fe 0%, #a855f7 65%, transparent 100%); animation-duration: 1.6s; }
#av-ext-effort[data-lvl="2"] .av-spark:nth-child(n+7) { display: none; }
#av-ext-effort[data-lvl="2"] .av-spark { animation-duration: 0.78s; width: 7.5px; height: 7.5px; }
#av-ext-effort[data-lvl="3"] .av-spark { animation-duration: 0.52s; width: 9px; height: 9px; background: radial-gradient(circle, #ffffff 0%, #fde047 45%, #ef4444 80%, transparent 100%); }

#av-ext-effort input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  width: 128px;
  height: 10px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  background: linear-gradient(90deg, var(--ef-fill-a, #38bdf8) 0%, var(--ef-fill-b, #38bdf8) var(--ef-pct, 0%), rgba(148, 163, 184, 0.24) var(--ef-pct, 0%));
  transition: box-shadow 0.22s ease;
}
#av-ext-effort[data-lvl="3"] input[type="range"] {
  background: linear-gradient(90deg, #ef4444 0%, #f97316 32%, #fde047 68%, #ffffff 100%);
  background-size: 200% 200%;
  animation: avEffortShimmer 0.9s ease infinite;
}
#av-ext-effort input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  border: 2.5px solid #6366f1;
  box-shadow: 0 2px 10px rgba(99, 102, 241, 0.55);
  transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
#av-ext-effort[data-lvl="0"] input[type="range"]::-webkit-slider-thumb { border-color: #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.7); }
#av-ext-effort[data-lvl="2"] input[type="range"]::-webkit-slider-thumb { border-color: #fb923c; background: #fef9c3; box-shadow: 0 0 16px rgba(249, 115, 22, 0.95); transform: scale(1.12); }
#av-ext-effort[data-lvl="3"] input[type="range"]::-webkit-slider-thumb { border-color: #fde047; background: #ffffff; box-shadow: 0 0 22px #fde047, 0 0 12px #ef4444; transform: scale(1.20); }
#av-ext-effort input[type="range"]::-webkit-slider-thumb:hover { transform: scale(1.26); }
#av-ext-effort .av-ef-label {
  font-size: 12px;
  font-weight: 800;
  min-width: 68px;
  text-align: center;
  letter-spacing: 0.2px;
}
#av-ext-effort[data-lvl="0"] .av-ef-label { color: #0284c7 !important; }
html[data-av-mode="dark"] #av-ext-effort[data-lvl="0"] .av-ef-label { color: #7dd3fc !important; }
#av-ext-effort[data-lvl="1"] .av-ef-label { color: #6d28d9 !important; }
html[data-av-mode="dark"] #av-ext-effort[data-lvl="1"] .av-ef-label { color: #c4b5fd !important; }
#av-ext-effort[data-lvl="2"] .av-ef-label { color: #fdba74 !important; text-shadow: 0 0 8px rgba(249, 115, 22, 0.85); }
#av-ext-effort[data-lvl="3"] .av-ef-label { color: #fef08a !important; text-shadow: 0 0 12px #ef4444, 0 0 6px #fde047; }

/* Interactive Psyduck Pet waddling along top rim of composer with 4 anime expressions + FX! */
@keyframes avPetPatrol {
  0%   { left: 28px; }
  47%  { left: calc(100% - 92px); }
  50%  { left: calc(100% - 92px); }
  97%  { left: 28px; }
  100% { left: 28px; }
}
@keyframes avPetFlip {
  0%, 47%  { transform: scaleX(1); }
  50%, 97% { transform: scaleX(-1); }
  100%     { transform: scaleX(1); }
}
@keyframes avPetWaddle {
  0%, 100% { transform: translateY(0px) rotate(-3deg); }
  50%      { transform: translateY(-3px) rotate(3deg); }
}
@keyframes avPetShake {
  0%, 100% { transform: translate(0, 0) scale(1.14) rotate(0deg); }
  20%      { transform: translate(-3px, -4px) scale(1.20) rotate(-5deg); }
  40%      { transform: translate(3px, -2px) scale(1.16) rotate(5deg); }
  60%      { transform: translate(-3px, -5px) scale(1.22) rotate(-4deg); }
  80%      { transform: translate(3px, -2px) scale(1.16) rotate(4deg); }
}
@keyframes avPetTilt {
  0%, 100% { transform: rotate(-6deg) scale(1.10); }
  50%      { transform: rotate(8deg) scale(1.14) translateY(-2px); }
}
@keyframes avSoundArcL {
  0%   { transform: translate(0, -50%) scale(0.55); opacity: 0.95; }
  100% { transform: translate(-22px, -50%) scale(1.35); opacity: 0; }
}
@keyframes avSoundArcR {
  0%   { transform: translate(0, -50%) scale(0.55); opacity: 0.95; }
  100% { transform: translate(22px, -50%) scale(1.35); opacity: 0; }
}
@keyframes avEqBar {
  0%, 100% { transform: scaleY(0.35); }
  50%      { transform: scaleY(1.15); }
}
@keyframes avPsyWave {
  0%   { transform: translate(-50%, -50%) scale(0.45); opacity: 0.9; }
  100% { transform: translate(-50%, -50%) scale(2.15); opacity: 0; }
}
@keyframes avPsySpark {
  0%, 100% { transform: scale(0.7) rotate(-8deg); opacity: 0.4; }
  50%      { transform: scale(1.25) rotate(12deg); opacity: 1; }
}
@keyframes avCuriousFloat {
  0%, 100% { transform: translateY(0px) rotate(var(--rot, -8deg)) scale(0.95); }
  50%      { transform: translateY(-7px) rotate(calc(var(--rot, -8deg) * -0.5)) scale(1.08); }
}
#av-psy-pet {
  position: absolute;
  bottom: calc(100% - 6px);
  left: 28px;
  z-index: 20;
  cursor: pointer;
  user-select: none;
  animation: avPetPatrol 18s ease-in-out infinite;
  filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.28));
}
#av-psy-pet.av-reacting {
  animation-play-state: paused !important;
}
#av-psy-pet .av-pet-flipper {
  display: block;
  animation: avPetFlip 18s ease-in-out infinite;
}
#av-psy-pet.av-reacting .av-pet-flipper {
  animation-play-state: paused !important;
}
#av-psy-pet .av-pet-sprite {
  display: block;
  height: 58px;
  width: auto;
  animation: avPetWaddle 0.65s ease-in-out infinite;
  pointer-events: auto;
}
#av-psy-pet[data-mood="scream"] .av-pet-sprite {
  height: 66px;
  animation: avPetShake 0.20s linear infinite !important;
}
#av-psy-pet[data-mood="panic"] .av-pet-sprite {
  height: 64px;
  animation: avPetShake 0.16s linear infinite !important;
  filter: drop-shadow(0 0 12px rgba(168, 85, 247, 0.95));
}
#av-psy-pet[data-mood="curious"] .av-pet-sprite {
  height: 64px;
  animation: avPetTilt 0.95s ease-in-out infinite !important;
}
#av-psy-pet .av-pet-bubble {
  display: none;
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  color: #1e293b !important;
  border: 1.5px solid #ffffff;
  pointer-events: none;
  z-index: 5;
}
#av-psy-pet.av-reacting .av-pet-bubble { display: block; }
#av-psy-pet .av-pet-bubble:empty { display: none !important; }
#av-psy-pet[data-mood="scream"] .av-pet-bubble {
  background: linear-gradient(135deg, #fef08a, #fb923c);
  color: #451a03 !important;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.5);
}
#av-psy-pet[data-mood="panic"] .av-pet-bubble {
  background: linear-gradient(135deg, #f3e8ff, #c084fc);
  color: #3b0764 !important;
  box-shadow: 0 4px 14px rgba(168, 85, 247, 0.6);
}
#av-psy-pet[data-mood="curious"] .av-pet-bubble {
  background: linear-gradient(135deg, #dcfce7, #6ee7b7);
  color: #064e3b !important;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.45);
}
/* FX 1: Acoustic Sound Waves & EQ Bars (Scream) */
#av-psy-pet .av-fx-sound { display: none; position: absolute; inset: 0; pointer-events: none; }
#av-psy-pet[data-mood="scream"] .av-fx-sound { display: block; }
#av-psy-pet .av-arc-l, #av-psy-pet .av-arc-r {
  position: absolute;
  top: 40%;
  width: 18px;
  height: 34px;
  border: 3px solid #fbbf24;
  border-radius: 50%;
  filter: drop-shadow(0 0 6px #f97316);
}
#av-psy-pet .av-arc-l {
  left: -14px;
  border-right-color: transparent; border-top-color: transparent; border-bottom-color: transparent;
  animation: avSoundArcL 0.52s ease-out infinite;
}
#av-psy-pet .av-arc-l.d2 { animation-delay: -0.26s; border-left-color: #fde047; }
#av-psy-pet .av-arc-r {
  right: -14px;
  border-left-color: transparent; border-top-color: transparent; border-bottom-color: transparent;
  animation: avSoundArcR 0.52s ease-out infinite;
}
#av-psy-pet .av-arc-r.d2 { animation-delay: -0.26s; border-right-color: #fde047; }
#av-psy-pet .av-eq-wrap {
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 3px;
  align-items: flex-end;
  height: 12px;
}
#av-psy-pet .av-eq-bar {
  width: 3px;
  height: 10px;
  border-radius: 2px;
  background: linear-gradient(to top, #f97316, #fef08a);
  transform-origin: bottom;
  animation: avEqBar 0.26s ease-in-out infinite;
}
/* FX 2: Psychic Overdrive Shockwaves & Sparks (Panic) */
#av-psy-pet .av-fx-panic { display: none; position: absolute; inset: 0; pointer-events: none; }
#av-psy-pet[data-mood="panic"] .av-fx-panic { display: block; }
#av-psy-pet .av-psy-ring {
  position: absolute;
  top: 44%;
  left: 50%;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  border: 2.5px solid #c084fc;
  box-shadow: 0 0 14px #a855f7, inset 0 0 10px rgba(103, 232, 249, 0.4);
  animation: avPsyWave 0.55s ease-out infinite;
}
#av-psy-pet .av-psy-ring.d2 { animation-delay: -0.27s; border-color: #67e8f9; }
#av-psy-pet .av-psy-spark {
  position: absolute;
  font-size: 13px;
  line-height: 1;
  color: #fde047;
  text-shadow: 0 0 8px #a855f7;
  animation: avPsySpark 0.42s ease-in-out infinite;
}
/* FX 4: Anime "?" Speech Badges (Curious) */
#av-psy-pet .av-fx-curious { display: none; position: absolute; inset: 0; pointer-events: none; }
#av-psy-pet[data-mood="curious"] .av-fx-curious { display: block; }
#av-psy-pet .av-q-badge {
  position: absolute;
  top: -12px;
  width: 20px;
  height: 20px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 13px;
  color: #0f172a !important;
  border: 2px solid #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.25);
  animation: avCuriousFloat 0.85s ease-in-out infinite;
}
#av-psy-pet .av-q-badge.q1 {
  left: -14px;
  background: #6ee7b7;
  --rot: -14deg;
}
#av-psy-pet .av-q-badge.q2 {
  right: -14px;
  top: -16px;
  background: #fda4af;
  --rot: 14deg;
  animation-delay: -0.42s;
}

/* Keep scrollbar clean */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-thumb {
  background: var(--av-scroll-thumb);
  border-radius: 999px;
}

@media (prefers-reduced-motion: reduce) {
  .av-ripple, .av-water-ripple { display: none !important; }
  .agy-user-bubble, [role="dialog"], [role="menu"], [role="listbox"] { animation: none !important; }
}
`;

const expr = REMOVE ? `
(() => {
  for (const id of ['arctic-violet-lg-style', 'arctic-violet-lg-svg', 'arctic-violet-lg-lens', 'av-mode-toggle', 'av-freeze-btn', 'av-world-controls', 'av-launch-splash', 'av-starfield', 'av-meadow-layer', 'av-world-stage', 'av-pond-layer', 'av-wake-canvas', 'av-ext-effort', 'av-psy-pet']) {
    document.getElementById(id)?.remove();
  }
  for (const stale of document.querySelectorAll('[data-av-dark-item], [data-av-scanned], [data-av-btn-scanned], [data-av-sync-dark], [data-av-dialog], [data-av-popover], [data-av-clear], [data-av-backdrop], [data-av-stats-card], [data-av-stats-tile]')) {
    for (const a of ['data-av-dark-item', 'data-av-scanned', 'data-av-btn-scanned', 'data-av-sync-dark', 'data-av-dialog', 'data-av-popover', 'data-av-clear', 'data-av-backdrop', 'data-av-stats-card', 'data-av-stats-tile']) {
      stale.removeAttribute(a);
    }
  }
  document.documentElement.removeAttribute('data-av-mode');
  if (window.__avLgCleanup) { window.__avLgCleanup(); delete window.__avLgCleanup; }
  return 'REMOVED';
})()
` : `
(() => {
  for (const id of ['arctic-violet-lg-style', 'arctic-violet-lg-svg', 'arctic-violet-lg-lens', 'av-mode-toggle', 'av-freeze-btn', 'av-world-controls', 'av-launch-splash', 'av-starfield', 'av-meadow-layer', 'av-world-stage', 'av-pond-layer', 'av-wake-canvas', 'av-ext-effort', 'av-psy-pet']) {
    document.getElementById(id)?.remove();
  }
  for (const stale of document.querySelectorAll('.bg-sidebar [data-av-dark-item], [data-av-scanned], [data-av-btn-scanned]')) {
    stale.removeAttribute('data-av-dark-item');
    stale.removeAttribute('data-av-scanned');
    stale.removeAttribute('data-av-btn-scanned');
  }
  for (const tb of document.querySelectorAll('[data-testid="window-controls-reserve"], [data-testid="custom-window-controls"], [data-testid="pane-titlebar-toolbar"] [data-av-sync-dark], [class*="bg-[var(--shell-canvas)]"][data-av-sync-dark], .md-table-host > div[data-av-sync-dark]')) {
    tb.removeAttribute('data-av-sync-dark');
  }
  for (const sbBtn of document.querySelectorAll('.bg-sidebar [data-av-new-btn]')) {
    if (!(sbBtn.innerText || '').includes('New Conversation')) sbBtn.removeAttribute('data-av-new-btn');
  }
  if (window.__avLgCleanup) window.__avLgCleanup();

  document.documentElement.setAttribute('data-av-mode', 'light');

  const style = document.createElement('style');
  style.id = 'arctic-violet-lg-style';
  style.textContent = ${JSON.stringify(INJECT_CSS)};
  document.head.appendChild(style);

  // Unified Autonomous 20-Minute Living World Stage (10m Day -> 1m30s Sunset -> 7m Night -> 1m30s Dawn)
  const world = document.createElement('div');
  world.id = 'av-world-stage';

  const skySunset = document.createElement('div'); skySunset.id = 'av-sky-sunset'; world.appendChild(skySunset);
  const skyDawn = document.createElement('div'); skyDawn.id = 'av-sky-dawn'; world.appendChild(skyDawn);
  const skyNight = document.createElement('div'); skyNight.id = 'av-sky-night'; world.appendChild(skyNight);

  const nightFx = document.createElement('div');
  nightFx.id = 'av-night-sky-fx';
  world.appendChild(nightFx);

  // Sun Celestial Orb (orbits East -> Zenith -> West behind the hills!)
  const sunCel = document.createElement('div');
  sunCel.id = 'av-sun-celestial';
  sunCel.className = 'av-sun-wrap';
  sunCel.innerHTML = ''
    + '<div class="av-sun-bloom"></div>'
    + '<div class="av-sun-corona"></div>'
    + '<div class="av-sun-core"></div>'
    + '<span class="av-flare" style="width:26px;height:26px;top:128px;left:-42px;background:rgba(255,245,200,0.28);border:1px solid rgba(255,255,255,0.35);"></span>'
    + '<span class="av-flare" style="width:44px;height:44px;top:174px;left:-108px;background:radial-gradient(circle,rgba(186,230,253,0.22),rgba(254,215,170,0.10));"></span>'
    + '<span class="av-flare" style="width:18px;height:18px;top:220px;left:-172px;background:rgba(253,224,71,0.18);"></span>';
  world.appendChild(sunCel);

  // Moon Celestial Orb (rises East at Dusk, arcs across starry sky, sets West at Dawn!)
  const moonCel = document.createElement('span');
  moonCel.id = 'av-moon-celestial';
  moonCel.className = 'av-moon';
  moonCel.textContent = '🌙';
  world.appendChild(moonCel);

  // Daytime / Twilight Air Layer (clouds, wind gusts, swirling flower petals & flying bird flocks)
  const dayAir = document.createElement('div');
  dayAir.id = 'av-day-air-fx';
  world.appendChild(dayAir);
  const meadow = dayAir;

  // Sweeping breeze wind-gust ribbons across the sky
  const windSvg = '<svg class="av-wind-svg" viewBox="0 0 1440 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
    + '<path class="av-wind-path" d="M-80 390 Q240 310 520 350 T1120 270 T1540 230" stroke-width="2.2" style="animation-duration:7.6s;animation-delay:-1.2s;"/>'
    + '<path class="av-wind-path" d="M-60 520 Q300 440 620 465 T1220 385 T1520 340" stroke-width="1.8" style="animation-duration:9.2s;animation-delay:-4.4s;"/>'
    + '<path class="av-wind-path" d="M-40 250 Q320 190 680 215 T1260 155 T1520 140" stroke-width="1.5" style="animation-duration:8.4s;animation-delay:-6.1s;"/>'
    + '</svg>';
  meadow.insertAdjacentHTML('beforeend', windSvg);

  // Swirling flower petals carried diagonally by the wind (12 lightweight petals)
  const petalColors = ['#fbcfe8', '#fda4af', '#fffdf7', '#fed7aa', '#f9a8d4', '#fef08a'];
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('span');
    p.className = 'av-petal';
    const sz = 7 + Math.random() * 8;
    const col = petalColors[i % petalColors.length];
    const startTop = 24 + Math.random() * 68;
    const dur = 11 + Math.random() * 9;
    const delay = -(Math.random() * 18);
    p.style.cssText = 'top:' + startTop.toFixed(1) + '%;animation-duration:' + dur.toFixed(1) + 's;animation-delay:' + delay.toFixed(1) + 's;';
    p.innerHTML = '<svg width="' + sz.toFixed(0) + '" height="' + (sz * 1.25).toFixed(0) + '" viewBox="0 0 12 16" xmlns="http://www.w3.org/2000/svg">'
      + '<path d="M6 1 C10 4 12 9 8 14 C6 15.5 4 14 2 11 C0 7 2 3 6 1 Z" fill="' + col + '" opacity="0.92"/></svg>';
    meadow.appendChild(p);
  }

  // Fluffy sunlit daytime clouds
  const dayCloud = (w, op) => '<svg width="' + w + '" viewBox="0 0 260 100" fill="none" xmlns="http://www.w3.org/2000/svg" opacity="' + op + '">'
    + '<defs><linearGradient id="avDayCl" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#f0f9ff"/><stop offset="100%" stop-color="#bae6fd"/>'
    + '</linearGradient></defs>'
    + '<path d="M24 76 C12 76 6 66 13 58 C18 50 30 50 36 53 C40 34 58 22 78 28 C89 8 118 6 136 22 C152 8 182 14 190 34 C210 30 230 42 230 58 C246 58 256 66 248 75 C239 83 214 85 186 85 L58 85 C38 85 30 81 24 76 Z" fill="url(#avDayCl)"/>'
    + '</svg>';
  const dayClouds = [
    { top: '7%',  w: 220, dur: 74, delay: -12, op: 0.90 },
    { top: '17%', w: 170, dur: 88, delay: -48, op: 0.78 },
    { top: '27%', w: 250, dur: 96, delay: -30, op: 0.65 },
    { top: '12%', w: 145, dur: 66, delay: -60, op: 0.82 },
  ];
  for (const c of dayClouds) {
    const d = document.createElement('div');
    d.className = 'av-m-cloud';
    d.style.cssText = 'top:' + c.top + ';animation-duration:' + c.dur + 's;animation-delay:' + c.delay + 's;';
    d.innerHTML = dayCloud(c.w, c.op);
    meadow.appendChild(d);
  }

  // 3 graceful flocks of flying birds across the daytime sky
  const birdSvg = (sz, col) => '<svg width="' + sz + '" height="' + Math.round(sz * 0.52) + '" viewBox="0 0 28 14" fill="none" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M2 10 Q8 2 14 10 Q20 2 26 10" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round" fill="none"/></svg>';
  const flocks = [
    { top: '14%', dur: 30, delay: -4,  birds: [[14, 0, 0], [12, 8, -0.18], [13, -5, -0.35], [11, 12, -0.52], [10, 4, -0.12]], col: '#1e3a5f' },
    { top: '25%', dur: 24, delay: -13, birds: [[18, 0, -0.05], [15, -7, -0.28], [16, 8, -0.44], [13, 15, -0.15]], col: '#0f2438' },
    { top: '36%', dur: 21, delay: -17, birds: [[20, 0, -0.22], [17, 10, -0.48], [14, -6, -0.08]], col: '#1e4258' },
  ];
  for (const f of flocks) {
    const fg = document.createElement('div');
    fg.className = 'av-flock';
    fg.style.cssText = 'top:' + f.top + ';animation-duration:' + f.dur + 's;animation-delay:' + f.delay + 's;';
    for (const [sz, dy, dl] of f.birds) {
      const b = document.createElement('span');
      b.className = 'av-bird';
      b.style.cssText = 'margin-top:' + dy + 'px;animation-delay:' + dl + 's;';
      b.innerHTML = birdSvg(sz, f.col);
      fg.appendChild(b);
    }
    meadow.appendChild(fg);
  }

  // Rolling hills + cozy Ghibli cottage + trees + picket fence + stepping-stone path + wildflowers
  const meadowSvg = '<svg class="av-meadow-svg" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'
    + '<defs>'
    + '  <linearGradient id="avHillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9ad8ad"/><stop offset="100%" stop-color="#69bc83"/></linearGradient>'
    + '  <linearGradient id="avHillMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6fc576"/><stop offset="100%" stop-color="#489e58"/></linearGradient>'
    + '  <linearGradient id="avHillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5bb65f"/><stop offset="100%" stop-color="#358042"/></linearGradient>'
    + '  <linearGradient id="avRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e37959"/><stop offset="100%" stop-color="#b84a32"/></linearGradient>'
    + '  <linearGradient id="avTreeSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9ae06e"/><stop offset="55%" stop-color="#4ea854"/><stop offset="100%" stop-color="#2e7239"/></linearGradient>'
    + '</defs>'
    // Far misty hill
    + '<path d="M0 210 Q240 128 520 192 T1060 158 Q1280 128 1440 185 L1440 320 L0 320 Z" fill="url(#avHillFar)"/>'
    // Mid lush hill
    + '<path d="M0 238 Q340 175 680 232 T1260 188 Q1370 178 1440 202 L1440 320 L0 320 Z" fill="url(#avHillMid)"/>'
    // Left distant grove
    + '<g class="av-tree-sway" style="animation-delay:-1.2s"><rect x="132" y="198" width="9" height="34" rx="3" fill="#7c5032"/><circle cx="136" cy="182" r="24" fill="url(#avTreeSun)"/><circle cx="122" cy="190" r="16" fill="#59b057"/><circle cx="151" cy="191" r="15" fill="#3f8f47"/></g>'
    + '<g class="av-tree-sway" style="animation-delay:-3.1s"><rect x="176" y="206" width="7" height="28" rx="3" fill="#7c5032"/><circle cx="180" cy="194" r="18" fill="url(#avTreeSun)"/><circle cx="192" cy="200" r="12" fill="#46994d"/></g>'
    // Charming Dutch-style Windmill on the left-center hill with flanking wooden picket fence & rotating sails!
    + '<g transform="translate(278, 86)">'
    + '  <ellipse cx="44" cy="134" rx="48" ry="8" fill="rgba(22, 65, 34, 0.22)"/>'
    // White picket fence flanking both sides of the windmill
    + '  <g fill="#f8f2e4" stroke="#c8b89b" stroke-width="1">'
    + '    <rect x="-56" y="114" width="68" height="3.5"/><rect x="-56" y="124" width="68" height="3.5"/>'
    + '    <polygon points="-52,134 -52,108 -48,103 -44,108 -44,134"/><polygon points="-38,134 -38,108 -34,103 -30,108 -30,134"/>'
    + '    <polygon points="-24,134 -24,108 -20,103 -16,108 -16,134"/><polygon points="-10,134 -10,108 -6,103 -2,108 -2,134"/>'
    + '    <polygon points="4,134 4,108 8,103 12,108 12,134"/>'
    + '    <rect x="76" y="114" width="68" height="3.5"/><rect x="76" y="124" width="68" height="3.5"/>'
    + '    <polygon points="78,134 78,108 82,103 86,108 86,134"/><polygon points="92,134 92,108 96,103 100,108 100,134"/>'
    + '    <polygon points="106,134 106,108 110,103 114,108 114,134"/><polygon points="120,134 120,108 124,103 128,108 128,134"/>'
    + '    <polygon points="134,134 134,108 138,103 142,108 142,134"/>'
    + '  </g>'
    + '  <polygon points="24,132 34,54 54,54 64,132" fill="#fff8ea" stroke="#d9c6a5" stroke-width="1.5"/>'
    + '  <polygon points="44,54 54,54 64,132 44,132" fill="#ede0c8"/>'
    + '  <rect x="24" y="92" width="40" height="4" rx="1" fill="#8d5533"/>'
    + '  <path d="M37 132 L37 110 Q44 103 51 110 L51 132 Z" fill="#7c4a2b"/>'
    + '  <rect x="39" y="68" width="10" height="12" rx="2" fill="#fef08a" stroke="#6f462b" stroke-width="1.5"/>'
    + '  <path d="M31 56 Q44 32 57 56 Z" fill="#c25438" stroke="#8a3520" stroke-width="1.5"/>'
    + '  <g transform="translate(44,52)">'
    + '    <g class="av-wm-sails">'
    + '      <circle cx="0" cy="0" r="58" fill="none" stroke="none"/>'
    + '      <line x1="-2" y1="0" x2="-2" y2="-56" stroke="#6f462b" stroke-width="3.2"/>'
    + '      <rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(255,251,235,0.88)" stroke="#9a6b42" stroke-width="1.2"/>'
    + '      <path d="M0 -44 L14 -44 M0 -34 L14 -34 M0 -24 L14 -24 M7 -54 L7 -14" stroke="#b08968" stroke-width="0.9"/>'
    + '      <g transform="rotate(90)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#6f462b" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(255,251,235,0.88)" stroke="#9a6b42" stroke-width="1.2"/><path d="M0 -44 L14 -44 M0 -34 L14 -34 M0 -24 L14 -24 M7 -54 L7 -14" stroke="#b08968" stroke-width="0.9"/></g>'
    + '      <g transform="rotate(180)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#6f462b" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(255,251,235,0.88)" stroke="#9a6b42" stroke-width="1.2"/><path d="M0 -44 L14 -44 M0 -34 L14 -34 M0 -24 L14 -24 M7 -54 L7 -14" stroke="#b08968" stroke-width="0.9"/></g>'
    + '      <g transform="rotate(270)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#6f462b" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(255,251,235,0.88)" stroke="#9a6b42" stroke-width="1.2"/><path d="M0 -44 L14 -44 M0 -34 L14 -34 M0 -24 L14 -24 M7 -54 L7 -14" stroke="#b08968" stroke-width="0.9"/></g>'
    + '      <circle cx="0" cy="0" r="5.5" fill="#5d361f" stroke="#f8e5c8" stroke-width="1.5"/>'
    + '    </g>'
    + '  </g>'
    + '</g>'
    // Cozy Hillside Cottage (lower-right, crisp & charming!)
    + '<g transform="translate(1060, 128)">'
    // Shadow beneath house
    + '  <ellipse cx="94" cy="116" rx="108" ry="12" fill="rgba(22, 65, 34, 0.24)"/>'
    // Picket fence left of cottage
    + '  <g fill="#f8f2e4" stroke="#c8b89b" stroke-width="1">'
    + '    <rect x="-46" y="88" width="60" height="4"/><rect x="-46" y="100" width="60" height="4"/>'
    + '    <polygon points="-42,112 -42,82 -38,77 -34,82 -34,112"/><polygon points="-28,112 -28,82 -24,77 -20,82 -20,112"/>'
    + '    <polygon points="-14,112 -14,82 -10,77 -6,82 -6,112"/><polygon points="0,112 0,82 4,77 8,82 8,112"/>'
    + '  </g>'
    // Chimney + perfectly anchored rising smoke puffs
    + '  <rect x="122" y="12" width="18" height="34" rx="2" fill="#a84934"/><rect x="119" y="9" width="24" height="6" rx="2" fill="#7e3425"/>'
    + '  <circle class="av-smoke-puff" cx="131" cy="4" r="7" fill="rgba(255,255,255,0.85)" style="animation-delay:0s"/>'
    + '  <circle class="av-smoke-puff" cx="133" cy="2" r="9" fill="rgba(255,255,255,0.75)" style="animation-delay:-1.6s"/>'
    + '  <circle class="av-smoke-puff" cx="130" cy="4" r="8" fill="rgba(255,255,255,0.72)" style="animation-delay:-3.2s"/>'
    // Back tree beside cottage
    + '  <g class="av-tree-sway" style="animation-delay:-0.8s"><rect x="172" y="66" width="12" height="48" rx="4" fill="#6f462b"/><circle cx="178" cy="48" r="30" fill="url(#avTreeSun)"/><circle cx="159" cy="59" r="20" fill="#62bc63"/><circle cx="196" cy="58" r="19" fill="#3a8944"/></g>'
    // Cottage cream walls + shaded side wall
    + '  <rect x="26" y="54" width="118" height="60" rx="2" fill="#fff7e6"/>'
    + '  <polygon points="144,54 170,64 170,112 144,114" fill="#e8d8be"/>'
    // Roof (terracotta pitched + shingle texture lines)
    + '  <polygon points="14,58 88,16 156,58" fill="url(#avRoof)"/>'
    + '  <polygon points="88,16 156,58 178,66 108,24" fill="#9f3d28"/>'
    + '  <path d="M36 46 L134 46 M52 34 L118 34 M68 24 L104 24" stroke="rgba(255,235,210,0.32)" stroke-width="1.5"/>'
    // Wooden arched door
    + '  <path d="M74 114 L74 82 Q85 70 96 82 L96 114 Z" fill="#8d5533" stroke="#5d361f" stroke-width="2"/>'
    + '  <circle cx="91" cy="98" r="2.2" fill="#fde047"/>'
    // Windows with warm sunlit glow & shutters + flower boxes
    + '  <rect x="38" y="72" width="22" height="20" rx="2" fill="#fef08a" stroke="#6f462b" stroke-width="2"/>'
    + '  <line x1="49" y1="72" x2="49" y2="92" stroke="#6f462b" stroke-width="1.5"/><line x1="38" y1="82" x2="60" y2="82" stroke="#6f462b" stroke-width="1.5"/>'
    + '  <rect x="35" y="92" width="28" height="5" rx="1" fill="#7c4a2b"/><circle cx="41" cy="91" r="2.5" fill="#fb7185"/><circle cx="49" cy="90" r="2.5" fill="#fde047"/><circle cx="56" cy="91" r="2.5" fill="#fb7185"/>'
    + '  <rect x="108" y="72" width="22" height="20" rx="2" fill="#fef08a" stroke="#6f462b" stroke-width="2"/>'
    + '  <line x1="119" y1="72" x2="119" y2="92" stroke="#6f462b" stroke-width="1.5"/><line x1="108" y1="82" x2="130" y2="82" stroke="#6f462b" stroke-width="1.5"/>'
    + '  <rect x="105" y="92" width="28" height="5" rx="1" fill="#7c4a2b"/><circle cx="112" cy="91" r="2.5" fill="#fb923c"/><circle cx="120" cy="90" r="2.5" fill="#fef08a"/><circle cx="127" cy="91" r="2.5" fill="#f472b6"/>'
    // Left bush next to cottage
    + '  <g class="av-tree-sway" style="animation-delay:-2.1s"><rect x="-12" y="66" width="11" height="46" rx="3" fill="#6f462b"/><circle cx="-7" cy="50" r="24" fill="url(#avTreeSun)"/><circle cx="-22" cy="60" r="16" fill="#62bc63"/></g>'
    // Stepping-stone path curving down
    + '  <g fill="#e7dcc8" opacity="0.92"><ellipse cx="86" cy="121" rx="10" ry="4"/><ellipse cx="78" cy="133" rx="12" ry="4.5"/><ellipse cx="64" cy="147" rx="13" ry="5"/><ellipse cx="44" cy="162" rx="14" ry="5"/></g>'
    + '</g>'
    // Foreground sweeping meadow hill
    + '<path d="M0 264 Q260 228 540 272 T1120 256 Q1300 242 1440 262 L1440 320 L0 320 Z" fill="url(#avHillNear)"/>'
    // 3 airy Dutch Tulip rows rendered ON TOP of the green hill right around the Windmill base!
    + (() => {
        const rows = [
          { col: ['#ef4444','#b91c1c'], sc: 0.66, pts: [[218,230],[238,228],[258,227],[278,227],[360,227],[380,227],[400,228],[420,230]] },
          { col: ['#facc15','#eab308'], sc: 0.74, pts: [[208,244],[230,242],[252,241],[274,240],[296,241],[318,242],[340,241],[362,240],[384,241],[406,242],[428,244]] },
          { col: ['#f472b6','#db2777'], sc: 0.82, pts: [[220,259],[244,257],[268,256],[292,256],[316,257],[340,256],[364,256],[388,257],[412,259]] },
        ];
        let g = '<g class="av-wm-tulips">';
        rows.forEach((row, r) => {
          row.pts.forEach(([x, y], i) => {
            const dl = (-((r * 0.6 + i * 0.29) % 4.2)).toFixed(2);
            const [c1, c2] = row.col;
            g += '<g transform="translate(' + x + ',' + y + ') scale(' + row.sc + ')"><g class="av-tulip" style="animation-delay:' + dl + 's;">'
              + '<path d="M0 0 Q-1 -12 0 -22" stroke="#1f6f36" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
              + '<path d="M-1 -4 Q-10 -9 -8 -18 Q-2 -14 -1 -4 Z" fill="#3a9d4f"/>'
              + '<path d="M1 -4 Q10 -9 8 -18 Q2 -14 1 -4 Z" fill="#2e8341"/>'
              + '<path d="M-6 -24 Q-7 -33 -3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/>'
              + '<path d="M6 -24 Q7 -33 3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/>'
              + '<path d="M-5 -22 Q-5 -33 0 -37 Q5 -33 5 -22 Q0 -18 -5 -22 Z" fill="' + c1 + '"/>'
              + '</g></g>';
          });
        });
        return g + '</g>';
      })()
    // Grass blade clusters along foreground
    + '<g stroke="#2a6b35" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.55">'
    + '  <path d="M84 294 L79 279 M88 295 L89 276 M92 294 L98 281"/>'
    + '  <path d="M312 288 L308 274 M316 289 L318 271 M320 288 L326 276"/>'
    + '  <path d="M620 296 L615 280 M624 296 L625 277 M628 296 L634 282"/>'
    + '  <path d="M890 292 L886 278 M894 293 L895 275 M898 292 L904 280"/>'
    + '  <path d="M1340 296 L1335 281 M1344 296 L1346 278 M1348 296 L1354 283"/>'
    + '</g>'
    // Scattered wildflowers (white daisies, buttercups, soft pink & lavender specks)
    + '<g>'
    + '  <circle cx="96" cy="274" r="3.4" fill="#ffffff"/><circle cx="96" cy="274" r="1.4" fill="#facc15"/>'
    + '  <circle cx="152" cy="286" r="3.0" fill="#fef08a"/><circle cx="218" cy="276" r="3.4" fill="#ffffff"/><circle cx="218" cy="276" r="1.4" fill="#fb923c"/>'
    + '  <circle cx="288" cy="282" r="2.8" fill="#fbcfe8"/><circle cx="384" cy="288" r="3.3" fill="#ffffff"/><circle cx="384" cy="288" r="1.4" fill="#facc15"/>'
    + '  <circle cx="468" cy="278" r="3.0" fill="#fde047"/><circle cx="566" cy="292" r="3.2" fill="#e9d5ff"/><circle cx="678" cy="286" r="3.4" fill="#ffffff"/><circle cx="678" cy="286" r="1.4" fill="#facc15"/>'
    + '  <circle cx="764" cy="294" r="2.8" fill="#fbcfe8"/><circle cx="842" cy="282" r="3.2" fill="#fef08a"/><circle cx="966" cy="288" r="3.4" fill="#ffffff"/><circle cx="966" cy="288" r="1.4" fill="#fb923c"/>'
    + '  <circle cx="1028" cy="294" r="3.0" fill="#fbcfe8"/><circle cx="1264" cy="284" r="3.4" fill="#ffffff"/><circle cx="1264" cy="284" r="1.4" fill="#facc15"/>'
    + '  <circle cx="1312" cy="292" r="2.8" fill="#fde047"/><circle cx="1386" cy="282" r="3.2" fill="#ffffff"/><circle cx="1386" cy="282" r="1.4" fill="#facc15"/>'
    + '</g>'
    // Abundant colorful Tulip Field across the foreground rolling meadow!
    + (() => {
        const pal = [
          ['#ef4444', '#dc2626'],
          ['#fb7185', '#e11d48'],
          ['#facc15', '#eab308'],
          ['#fb923c', '#ea580c'],
          ['#f472b6', '#db2777'],
          ['#c084fc', '#9333ea'],
          ['#fffdf7', '#fde68a'],
        ];
        let out = '<g class="av-tulip-field">';
        const spots = [
          [42,292],[68,284],[92,298],[120,280],[146,294],[174,276],[198,290],[228,282],
          [256,296],[284,278],[318,292],[346,274],[376,288],[408,278],[438,296],[468,284],
          [502,298],[536,280],[572,294],[604,284],[638,296],[672,282],[706,294],[742,286],
          [778,298],[812,280],[848,294],[886,284],[922,296],[956,282],[992,292],[1028,278],
          [1066,294],[1108,282],[1148,296],[1188,280],[1228,294],[1268,284],[1304,296],[1344,280],[1382,292],[1412,284]
        ];
        spots.forEach(([x, y], i) => {
          const [c1, c2] = pal[i % pal.length];
          const sc = (0.78 + (i % 4) * 0.12).toFixed(2);
          const dl = (-(i * 0.37) % 4.2).toFixed(2);
          out += '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')"><g class="av-tulip" style="animation-delay:' + dl + 's;">'
            + '<path d="M0 0 Q-1 -12 0 -22" stroke="#1f6f36" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
            + '<path d="M-1 -4 Q-10 -9 -8 -18 Q-2 -14 -1 -4 Z" fill="#3a9d4f"/>'
            + '<path d="M1 -4 Q10 -9 8 -18 Q2 -14 1 -4 Z" fill="#2e8341"/>'
            + '<path d="M-6 -24 Q-7 -33 -3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/>'
            + '<path d="M6 -24 Q7 -33 3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/>'
            + '<path d="M-5 -22 Q-5 -33 0 -37 Q5 -33 5 -22 Q0 -18 -5 -22 Z" fill="' + c1 + '"/>'
            + '</g></g>';
        });
        return out + '</g>';
      })()
    + '</svg>';
  // Terrain Stage (z-index 4, sitting cleanly IN FRONT of rising/setting Sun & Moon!)
  const terrain = document.createElement('div');
  terrain.id = 'av-terrain-layer';
  terrain.insertAdjacentHTML('beforeend', meadowSvg);
  const twilightGlaze = document.createElement('div');
  twilightGlaze.id = 'av-twilight-glaze';
  terrain.appendChild(twilightGlaze);
  world.appendChild(terrain);

  // Night Sky FX inside #av-night-sky-fx (aurora + stars + sparkles + night clouds + shooting stars)
  const sky = nightFx;
  const auWrap = document.createElement('div');
  auWrap.className = 'av-aurora-wrap';
  auWrap.innerHTML = '<svg viewBox="0 0 1200 360" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
    + '<defs>'
    + '<filter id="avAuBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>'
    + '<filter id="avAuRayBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>'
    + '<linearGradient id="avAuG1" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#34d399" stop-opacity="0.58"/><stop offset="35%" stop-color="#38bdf8" stop-opacity="0.38"/><stop offset="70%" stop-color="#a78bfa" stop-opacity="0.22"/><stop offset="100%" stop-color="#8b5cf6" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="avAuG2" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#22d3ee" stop-opacity="0.52"/><stop offset="40%" stop-color="#818cf8" stop-opacity="0.34"/><stop offset="80%" stop-color="#c084fc" stop-opacity="0.16"/><stop offset="100%" stop-color="#c084fc" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="avAuFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="18%" stop-color="#fff" stop-opacity="1"/><stop offset="82%" stop-color="#fff" stop-opacity="1"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<mask id="avAuMask"><rect width="1200" height="360" fill="url(#avAuFade)"/></mask>'
    + '</defs>'
    + '<g mask="url(#avAuMask)">'
    + '<path d="M40 245 C220 155, 390 295, 620 190 C840 90, 990 240, 1160 155 L1160 0 L40 0 Z" fill="url(#avAuG1)" filter="url(#avAuBlur)" opacity="0.72"/>'
    + '<path d="M90 210 C280 280, 490 120, 720 205 C910 275, 1020 135, 1140 185 L1140 0 L90 0 Z" fill="url(#avAuG2)" filter="url(#avAuBlur)" opacity="0.62"/>'
    + '<path d="M180 230 C320 180, 460 255, 640 180 C820 105, 960 215, 1080 165" stroke="#5eead4" stroke-width="5" stroke-opacity="0.52" fill="none" filter="url(#avAuRayBlur)"/>'
    + '<g stroke-linecap="round" filter="url(#avAuRayBlur)" opacity="0.34">'
    + '<line x1="250" y1="220" x2="256" y2="55" stroke="#6ee7b7" stroke-width="8"/>'
    + '<line x1="330" y1="205" x2="338" y2="40" stroke="#7dd3fc" stroke-width="6"/>'
    + '<line x1="420" y1="238" x2="426" y2="75" stroke="#a5b4fc" stroke-width="10"/>'
    + '<line x1="520" y1="225" x2="528" y2="52" stroke="#5eead4" stroke-width="7"/>'
    + '<line x1="635" y1="185" x2="642" y2="28" stroke="#c4b5fd" stroke-width="11"/>'
    + '<line x1="745" y1="158" x2="754" y2="18" stroke="#67e8f9" stroke-width="8"/>'
    + '<line x1="855" y1="182" x2="862" y2="34" stroke="#a78bfa" stroke-width="9"/>'
    + '<line x1="960" y1="196" x2="968" y2="48" stroke="#5eead4" stroke-width="7"/>'
    + '</g></g></svg>';
  sky.appendChild(auWrap);
  const starColors = ['#ffffff', '#dbeafe', '#fde68a', '#ddd6fe', '#bae6fd'];
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('span');
    s.className = 'av-star';
    const sz = 1.5 + Math.random() * 3.0;
    s.style.cssText = 'left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;background:' + starColors[i % starColors.length] + ';animation-duration:' + (2.6 + Math.random() * 4.0).toFixed(2) + 's;animation-delay:-' + (Math.random() * 5).toFixed(2) + 's;';
    sky.appendChild(s);
  }
  const glyphs = ['✦', '✧', '⋆', '✦'];
  for (let i = 0; i < 8; i++) {
    const sp = document.createElement('span');
    sp.className = 'av-sparkle';
    sp.textContent = glyphs[i % glyphs.length];
    const col = starColors[(i + 2) % starColors.length];
    sp.style.cssText = 'left:' + (4 + Math.random() * 92).toFixed(2) + '%;top:' + (4 + Math.random() * 88).toFixed(2) + '%;font-size:' + (10 + Math.random() * 10).toFixed(0) + 'px;color:' + col + ';animation-duration:' + (3.2 + Math.random() * 3.8).toFixed(2) + 's;animation-delay:-' + (Math.random() * 4).toFixed(2) + 's;';
    sky.appendChild(sp);
  }
  const cloudSvg = '<svg viewBox="0 0 260 100" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avClGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0edff" stop-opacity="0.58"/><stop offset="55%" stop-color="#a5b4fc" stop-opacity="0.28"/><stop offset="100%" stop-color="#6366f1" stop-opacity="0.02"/></linearGradient></defs><path d="M22 76 C12 76 6 68 12 60 C17 53 28 53 34 55 C38 38 56 26 76 30 C86 12 114 8 132 22 C148 10 176 14 186 34 C206 30 226 42 226 58 C242 58 252 66 244 74 C236 82 214 84 188 84 L58 84 C38 84 28 80 22 76 Z" fill="url(#avClGrad)"/></svg>';
  for (const cls of ['c-moon', 'c-low', 'c-mid']) {
    const wrap = document.createElement('div');
    wrap.className = 'av-cloud-svg ' + cls;
    wrap.innerHTML = cloudSvg;
    sky.appendChild(wrap);
  }
  // Meteor shower: 4 staggered shooting stars (smooth & lightweight)
  const meteors = [
    { top: '10%', left: '82%', dur: 6.8, delay: -1.1 },
    { top: '22%', left: '92%', dur: 8.2, delay: -3.5 },
    { top: '36%', left: '72%', dur: 9.0, delay: -5.4 },
    { top: '50%', left: '88%', dur: 7.6, delay: -2.6 },
  ];
  for (const m of meteors) {
    const sh = document.createElement('span');
    sh.className = 'av-shooting-star';
    sh.style.cssText = 'top:' + m.top + ';left:' + m.left + ';animation-duration:' + m.dur + 's;animation-delay:' + m.delay + 's;';
    sky.appendChild(sh);
  }
  // Moonlit Hillside Meadow matching Sunlit Vale (recolored for Starlight Drift with warm glowing windows & fireflies!)
  const nightMeadowSvg = '<svg class="av-night-meadow-svg" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'
    + '<defs>'
    + '  <linearGradient id="avNHillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#223064"/><stop offset="100%" stop-color="#141e44"/></linearGradient>'
    + '  <linearGradient id="avNHillMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a3154"/><stop offset="100%" stop-color="#0f203a"/></linearGradient>'
    + '  <linearGradient id="avNHillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#153240"/><stop offset="100%" stop-color="#091924"/></linearGradient>'
    + '  <linearGradient id="avNRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6e364c"/><stop offset="100%" stop-color="#431f30"/></linearGradient>'
    + '  <linearGradient id="avNTree" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#264f62"/><stop offset="60%" stop-color="#173444"/><stop offset="100%" stop-color="#0d202d"/></linearGradient>'
    + '  <filter id="avWinGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>'
    // Rolling moonlit hills
    + '<path d="M0 210 Q240 128 520 192 T1060 158 Q1280 128 1440 185 L1440 320 L0 320 Z" fill="url(#avNHillFar)"/>'
    + '<path d="M0 238 Q340 175 680 232 T1260 188 Q1370 178 1440 202 L1440 320 L0 320 Z" fill="url(#avNHillMid)"/>'
    // Left distant trees
    + '<g class="av-tree-sway" style="animation-delay:-1.2s"><rect x="132" y="198" width="9" height="34" rx="3" fill="#2c2432"/><circle cx="136" cy="182" r="24" fill="url(#avNTree)"/><circle cx="122" cy="190" r="16" fill="#1d3f50"/><circle cx="151" cy="191" r="15" fill="#112a38"/></g>'
    + '<g class="av-tree-sway" style="animation-delay:-3.1s"><rect x="176" y="206" width="7" height="28" rx="3" fill="#2c2432"/><circle cx="180" cy="194" r="18" fill="url(#avNTree)"/><circle cx="192" cy="200" r="12" fill="#143242"/></g>'
    // Moonlit Dutch Windmill + fences + rotating sails + glowing window
    + '<g transform="translate(278, 86)">'
    + '  <ellipse cx="44" cy="134" rx="48" ry="8" fill="rgba(4, 10, 24, 0.45)"/>'
    + '  <g fill="#94a3b8" stroke="#475569" stroke-width="1" opacity="0.82">'
    + '    <rect x="-56" y="114" width="68" height="3.5"/><rect x="-56" y="124" width="68" height="3.5"/>'
    + '    <polygon points="-52,134 -52,108 -48,103 -44,108 -44,134"/><polygon points="-38,134 -38,108 -34,103 -30,108 -30,134"/>'
    + '    <polygon points="-24,134 -24,108 -20,103 -16,108 -16,134"/><polygon points="-10,134 -10,108 -6,103 -2,108 -2,134"/>'
    + '    <polygon points="4,134 4,108 8,103 12,108 12,134"/>'
    + '    <rect x="76" y="114" width="68" height="3.5"/><rect x="76" y="124" width="68" height="3.5"/>'
    + '    <polygon points="78,134 78,108 82,103 86,108 86,134"/><polygon points="92,134 92,108 96,103 100,108 100,134"/>'
    + '    <polygon points="106,134 106,108 110,103 114,108 114,134"/><polygon points="120,134 120,108 124,103 128,108 128,134"/>'
    + '    <polygon points="134,134 134,108 138,103 142,108 142,134"/>'
    + '  </g>'
    + '  <polygon points="24,132 34,54 54,54 64,132" fill="#cbd5e1" stroke="#64748b" stroke-width="1.3"/>'
    + '  <polygon points="44,54 54,54 64,132 44,132" fill="#94a3b8"/>'
    + '  <rect x="24" y="92" width="40" height="4" rx="1" fill="#3b2f45"/>'
    + '  <path d="M37 132 L37 110 Q44 103 51 110 L51 132 Z" fill="#33283d"/>'
    + '  <rect x="39" y="68" width="10" height="12" rx="2" fill="#fde047" filter="url(#avWinGlow)"/>'
    + '  <path d="M31 56 Q44 32 57 56 Z" fill="#6e364c" stroke="#3b1d2b" stroke-width="1.4"/>'
    + '  <g transform="translate(44,52)"><g class="av-wm-sails">'
    + '    <circle cx="0" cy="0" r="58" fill="none" stroke="none"/>'
    + '    <line x1="-2" y1="0" x2="-2" y2="-56" stroke="#475569" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(226,232,240,0.48)" stroke="#64748b" stroke-width="1.1"/>'
    + '    <g transform="rotate(90)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#475569" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(226,232,240,0.48)" stroke="#64748b" stroke-width="1.1"/></g>'
    + '    <g transform="rotate(180)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#475569" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(226,232,240,0.48)" stroke="#64748b" stroke-width="1.1"/></g>'
    + '    <g transform="rotate(270)"><line x1="-2" y1="0" x2="-2" y2="-56" stroke="#475569" stroke-width="3.2"/><rect x="0" y="-54" width="14" height="40" rx="1" fill="rgba(226,232,240,0.48)" stroke="#64748b" stroke-width="1.1"/></g>'
    + '    <circle cx="0" cy="0" r="5.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.4"/>'
    + '  </g></g>'
    + '</g>'
    // Cozy moonlit cottage with warm glowing golden windows & soft chimney smoke!
    + '<g transform="translate(1060, 128)">'
    + '  <ellipse cx="94" cy="116" rx="108" ry="12" fill="rgba(4, 10, 24, 0.45)"/>'
    + '  <g fill="#94a3b8" stroke="#475569" stroke-width="1" opacity="0.8">'
    + '    <rect x="-46" y="88" width="60" height="4"/><rect x="-46" y="100" width="60" height="4"/>'
    + '    <polygon points="-42,112 -42,82 -38,77 -34,82 -34,112"/><polygon points="-28,112 -28,82 -24,77 -20,82 -20,112"/>'
    + '    <polygon points="-14,112 -14,82 -10,77 -6,82 -6,112"/><polygon points="0,112 0,82 4,77 8,82 8,112"/>'
    + '  </g>'
    + '  <rect x="122" y="12" width="18" height="34" rx="2" fill="#4f2b3d"/><rect x="119" y="9" width="24" height="6" rx="2" fill="#351b28"/>'
    + '  <circle class="av-smoke-puff" cx="131" cy="4" r="7" fill="rgba(226,232,240,0.42)" style="animation-delay:0s"/>'
    + '  <circle class="av-smoke-puff" cx="133" cy="2" r="9" fill="rgba(203,213,225,0.34)" style="animation-delay:-1.6s"/>'
    + '  <circle class="av-smoke-puff" cx="130" cy="4" r="8" fill="rgba(226,232,240,0.30)" style="animation-delay:-3.2s"/>'
    + '  <g class="av-tree-sway" style="animation-delay:-0.8s"><rect x="172" y="66" width="12" height="48" rx="4" fill="#2c2432"/><circle cx="178" cy="48" r="30" fill="url(#avNTree)"/><circle cx="159" cy="59" r="20" fill="#1f4558"/><circle cx="196" cy="58" r="19" fill="#0d222e"/></g>'
    + '  <rect x="26" y="54" width="118" height="60" rx="2" fill="#cbd5e1"/><polygon points="144,54 170,64 170,112 144,114" fill="#94a3b8"/>'
    + '  <polygon points="14,58 88,16 156,58" fill="url(#avNRoof)"/><polygon points="88,16 156,58 178,66 108,24" fill="#361826"/>'
    + '  <path d="M74 114 L74 82 Q85 70 96 82 L96 114 Z" fill="#3b2835" stroke="#1f141e" stroke-width="2"/><circle cx="91" cy="98" r="2.2" fill="#fde047"/>'
    + '  <rect x="38" y="72" width="22" height="20" rx="2" fill="#fde047" filter="url(#avWinGlow)" stroke="#475569" stroke-width="1.6"/>'
    + '  <line x1="49" y1="72" x2="49" y2="92" stroke="#5d361f" stroke-width="1.5"/><line x1="38" y1="82" x2="60" y2="82" stroke="#5d361f" stroke-width="1.5"/>'
    + '  <rect x="108" y="72" width="22" height="20" rx="2" fill="#fde047" filter="url(#avWinGlow)" stroke="#475569" stroke-width="1.6"/>'
    + '  <line x1="119" y1="72" x2="119" y2="92" stroke="#5d361f" stroke-width="1.5"/><line x1="108" y1="82" x2="130" y2="82" stroke="#5d361f" stroke-width="1.5"/>'
    + '  <g class="av-tree-sway" style="animation-delay:-2.1s"><rect x="-12" y="66" width="11" height="46" rx="3" fill="#2c2432"/><circle cx="-7" cy="50" r="24" fill="url(#avNTree)"/><circle cx="-22" cy="60" r="16" fill="#1f4558"/></g>'
    + '  <g fill="#94a3b8" opacity="0.55"><ellipse cx="86" cy="121" rx="10" ry="4"/><ellipse cx="78" cy="133" rx="12" ry="4.5"/><ellipse cx="64" cy="147" rx="13" ry="5"/><ellipse cx="44" cy="162" rx="14" ry="5"/></g>'
    + '</g>'
    // Foreground moonlit rolling hill
    + '<path d="M0 264 Q260 228 540 272 T1120 256 Q1300 242 1440 262 L1440 320 L0 320 Z" fill="url(#avNHillNear)"/>'
    // 3 airy moonlit Tulip rows around the Windmill
    + (() => {
        const rows = [
          { col: ['#c084fc','#7e22ce'], sc: 0.66, pts: [[218,230],[238,228],[258,227],[278,227],[360,227],[380,227],[400,228],[420,230]] },
          { col: ['#93c5fd','#3b82f6'], sc: 0.74, pts: [[208,244],[230,242],[252,241],[274,240],[296,241],[318,242],[340,241],[362,240],[384,241],[406,242],[428,244]] },
          { col: ['#f472b6','#be185d'], sc: 0.82, pts: [[220,259],[244,257],[268,256],[292,256],[316,257],[340,256],[364,256],[388,257],[412,259]] },
        ];
        let g = '<g class="av-night-tulips">';
        rows.forEach((row, r) => {
          row.pts.forEach(([x, y], i) => {
            const dl = (-((r * 0.6 + i * 0.29) % 4.2)).toFixed(2);
            const [c1, c2] = row.col;
            g += '<g transform="translate(' + x + ',' + y + ') scale(' + row.sc + ')"><g class="av-tulip" style="animation-delay:' + dl + 's;">'
              + '<path d="M0 0 Q-1 -12 0 -22" stroke="#164e4d" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
              + '<path d="M-1 -4 Q-10 -9 -8 -18 Q-2 -14 -1 -4 Z" fill="#1b5e5a"/><path d="M1 -4 Q10 -9 8 -18 Q2 -14 1 -4 Z" fill="#134548"/>'
              + '<path d="M-6 -24 Q-7 -33 -3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/><path d="M6 -24 Q7 -33 3 -34 Q0 -29 0 -24 Z" fill="' + c2 + '"/>'
              + '<path d="M-5 -22 Q-5 -33 0 -37 Q5 -33 5 -22 Q0 -18 -5 -22 Z" fill="' + c1 + '"/>'
              + '</g></g>';
          });
        });
        return g + '</g>';
      })()
    // Gentle twinkling golden fireflies floating across the night meadow
    + '<g filter="url(#avWinGlow)">'
    + '  <circle class="av-firefly" cx="185" cy="242" r="2.8" fill="#fef08a" style="animation-delay:-0.5s"/>'
    + '  <circle class="av-firefly" cx="348" cy="212" r="2.4" fill="#fde047" style="animation-delay:-2.1s"/>'
    + '  <circle class="av-firefly" cx="468" cy="252" r="2.6" fill="#fef08a" style="animation-delay:-3.4s"/>'
    + '  <circle class="av-firefly" cx="728" cy="264" r="2.5" fill="#fde047" style="animation-delay:-1.2s"/>'
    + '  <circle class="av-firefly" cx="956" cy="244" r="2.8" fill="#fef08a" style="animation-delay:-4.0s"/>'
    + '  <circle class="av-firefly" cx="1164" cy="222" r="2.4" fill="#fde047" style="animation-delay:-2.8s"/>'
    + '  <circle class="av-firefly" cx="1296" cy="248" r="2.7" fill="#fef08a" style="animation-delay:-0.9s"/>'
    + '  <circle class="av-firefly" cx="62" cy="254" r="2.3" fill="#fde047" style="animation-delay:-3.1s"/>'
    + '</g>'
    + '</svg>';
  terrain.insertAdjacentHTML('beforeend', nightMeadowSvg);
  const nightTerrainEl = terrain.querySelector('.av-night-meadow-svg');
  document.body.prepend(world);

  // Autonomous 20-Minute Living Day-Night Cycle Clock (600s Day -> 90s Sunset -> 420s Night -> 90s Dawn)
  const CYCLE_S = 1200;
  let cycleEpoch = Number(localStorage.getItem('av-cycle-epoch') || 0);
  if (!cycleEpoch || !Number.isFinite(cycleEpoch)) {
    cycleEpoch = Date.now() - 120000;
    localStorage.setItem('av-cycle-epoch', String(cycleEpoch));
  }
  let isFrozen = localStorage.getItem('av-cycle-frozen') === '1';
  let frozenSec = Number(localStorage.getItem('av-cycle-frozen-sec') || 150);

  // Floating Time-of-Day + Freeze Controls (bottom-left above Settings)
  const ctrlWrap = document.createElement('div');
  ctrlWrap.id = 'av-world-controls';
  const modeBtn = document.createElement('button');
  modeBtn.id = 'av-mode-toggle';
  modeBtn.title = 'Click to jump between Day / Sunset / Night / Dawn';
  const freezeBtn = document.createElement('button');
  freezeBtn.id = 'av-freeze-btn';
  freezeBtn.title = 'Freeze or resume the 20-minute day-night cycle';
  ctrlWrap.appendChild(modeBtn);
  ctrlWrap.appendChild(freezeBtn);
  document.body.appendChild(ctrlWrap);

  const smooth = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  let currentSec = 150;
  const applyCycleAt = (secInCycle) => {
    const s = ((secInCycle % CYCLE_S) + CYCLE_S) % CYCLE_S;
    currentSec = s;
    const wSunset = smooth(580, 625, s) * (1 - smooth(665, 705, s));
    const dawnEndFade = s >= 1180 ? 1 - smooth(1180, 1220, s) : (s <= 20 ? 1 - smooth(-20, 20, s) : 0);
    const wDawn = s >= 1095 && s < 1180 ? smooth(1095, 1135, s) : dawnEndFade;
    const wNight = s >= 665 && s <= 1140
      ? smooth(665, 705, s) * (1 - smooth(1095, 1135, s))
      : 0;

    skySunset.style.opacity = Math.min(1, wSunset).toFixed(3);
    skyDawn.style.opacity = Math.min(1, wDawn).toFixed(3);
    skyNight.style.opacity = Math.min(1, wNight).toFixed(3);

    const nightFxOp = Math.min(1, wNight + 0.35 * (wSunset + wDawn));
    const dayAirOp = Math.max(0.08, 1 - wNight * 0.92);
    // Pause & hide off-screen FX layers completely during Day or deep Night to save GPU!
    nightFx.style.display = nightFxOp > 0.01 ? 'block' : 'none';
    nightFx.style.opacity = nightFxOp.toFixed(3);
    dayAir.style.display = dayAirOp > 0.12 ? 'block' : 'none';
    dayAir.style.opacity = dayAirOp.toFixed(3);

    nightTerrainEl.style.opacity = Math.min(1, wNight + 0.28 * (wSunset + wDawn)).toFixed(3);
    twilightGlaze.style.opacity = Math.min(0.65, 0.58 * (wSunset + wDawn)).toFixed(3);

    const sSinceDawn = s >= 1110 ? s - 1110 : (s <= 695 ? s + 90 : -1);
    if (sSinceDawn >= 0 && sSinceDawn <= 785) {
      const u = Math.min(1, sSinceDawn / 780);
      const sunX = 16 + 70 * u;
      const sunY = 78 - 69 * Math.sin(Math.PI * u);
      const sunFade = Math.min(smooth(0, 30, sSinceDawn), 1 - smooth(750, 780, sSinceDawn));
      sunCel.style.display = sunFade > 0.01 ? 'flex' : 'none';
      sunCel.style.left = sunX.toFixed(2) + '%';
      sunCel.style.top = sunY.toFixed(2) + '%';
      sunCel.style.opacity = sunFade.toFixed(3);
    } else {
      sunCel.style.display = 'none';
      sunCel.style.opacity = '0';
    }

    if (s >= 665 && s <= 1135) {
      const m = (s - 665) / (1135 - 665);
      const moonX = 18 + 68 * m;
      const moonY = 78 - 64 * Math.sin(Math.PI * m);
      const moonFade = Math.min(smooth(665, 705, s), 1 - smooth(1095, 1135, s));
      moonCel.style.display = moonFade > 0.01 ? 'block' : 'none';
      moonCel.style.left = moonX.toFixed(2) + '%';
      moonCel.style.top = moonY.toFixed(2) + '%';
      moonCel.style.opacity = (moonFade * 0.94).toFixed(3);
    } else {
      moonCel.style.display = 'none';
      moonCel.style.opacity = '0';
    }

    const isDarkUi = (wNight + 0.55 * wSunset + 0.45 * wDawn) >= 0.48;
    const nextUi = isDarkUi ? 'dark' : 'light';
    if (document.documentElement.getAttribute('data-av-mode') !== nextUi) {
      document.documentElement.setAttribute('data-av-mode', nextUi);
    }
    modeBtn.textContent = s >= 1110 ? '🌅 Dawn' : s >= 690 ? '🌙 Night' : s >= 600 ? '🌇 Sunset' : '☀ Day';
    freezeBtn.textContent = isFrozen ? '▶ Resume' : '❄ Freeze';
    freezeBtn.setAttribute('data-frozen', isFrozen ? '1' : '0');
  };
  const tickWorldCycle = () => {
    const elapsedSec = isFrozen ? frozenSec : (Date.now() - cycleEpoch) / 1000;
    applyCycleAt(elapsedSec);
  };
  tickWorldCycle();
  const cycleTimer = setInterval(tickWorldCycle, 1000);
  window.__avSetCycleTime = (sec) => {
    frozenSec = ((sec % CYCLE_S) + CYCLE_S) % CYCLE_S;
    cycleEpoch = Date.now() - frozenSec * 1000;
    localStorage.setItem('av-cycle-epoch', String(cycleEpoch));
    localStorage.setItem('av-cycle-frozen-sec', String(frozenSec));
    tickWorldCycle();
  };
  modeBtn.onclick = () => {
    // Jump cleanly between Day (260s), Sunset (645s), Night (900s), Dawn (1155s)
    const s = currentSec;
    const nextSec = s < 600 ? 645 : s < 690 ? 900 : s < 1110 ? 1155 : 260;
    window.__avSetCycleTime(nextSec);
  };
  freezeBtn.onclick = () => {
    isFrozen = !isFrozen;
    if (isFrozen) {
      frozenSec = currentSec;
      localStorage.setItem('av-cycle-frozen-sec', String(frozenSec));
    } else {
      cycleEpoch = Date.now() - frozenSec * 1000;
      localStorage.setItem('av-cycle-epoch', String(cycleEpoch));
    }
    localStorage.setItem('av-cycle-frozen', isFrozen ? '1' : '0');
    tickWorldCycle();
  };

  function parseDark(bg) {
    const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
    if (!m) return { dark: false, alpha: 0, lum: 255 };
    const lum = 0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3];
    const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
    return { dark: alpha > 0.25 && lum < 80, alpha, lum };
  }

  function scanAndSync() {
    let synced = 0;
    // Scan dialogs/menus/approval cards/composer/headers (skip heavy #av-world-stage & already-checked elements!)
    for (const el of document.querySelectorAll('div, section, main, form, aside, article')) {
      if (el.hasAttribute('data-av-scanned')) continue;
      if (el.closest('#av-world-stage, #av-psy-pet, #av-ext-effort, #av-world-controls, #av-launch-splash, pre, .md-table-host, [data-testid="pane-titlebar-toolbar"], [data-testid="window-controls-reserve"], [data-testid="custom-window-controls"]')) continue;
      if (el.id === 'arctic-violet-lg-lens' || el.id === 'arctic-violet-lg-svg') continue;
      if (el.hasAttribute('data-av-dialog') || el.hasAttribute('data-av-popover')) {
        el.setAttribute('data-av-scanned', '1');
        continue;
      }
      el.setAttribute('data-av-scanned', '1');
      const cs = getComputedStyle(el);
      const { dark, alpha, lum } = parseDark(cs.backgroundColor);

      if (cs.position === 'fixed' && el.clientWidth >= window.innerWidth * 0.9 && el.clientHeight >= window.innerHeight * 0.9 && !el.querySelector('.bg-sidebar') && lum < 90 && alpha > 0.1) {
        if (!el.getAttribute('data-av-backdrop')) { el.setAttribute('data-av-backdrop', '1'); synced++; }
        continue;
      }
      if (!dark) continue;

      if (el.getAttribute('role') === 'dialog' || (cs.position === 'fixed' && el.clientWidth > 380 && el.clientHeight > 300 && el.clientWidth < window.innerWidth * 0.95)) {
        el.setAttribute('data-av-dialog', '1'); synced++;
      } else if (el.getAttribute('role') === 'menu' || el.getAttribute('role') === 'listbox' || (cs.position === 'fixed' && el.clientWidth >= 140 && el.clientWidth <= 420 && el.clientHeight >= 60)) {
        el.setAttribute('data-av-popover', '1'); synced++;
      } else if (el.clientWidth >= window.innerWidth * 0.45 && el.clientHeight >= window.innerHeight * 0.45 && !el.closest('[role="dialog"],[data-av-dialog]')) {
        el.setAttribute('data-av-clear', '1'); synced++;
      } else if (!el.closest('.bg-sidebar') && !el.classList.contains('bg-sidebar') && !el.classList.contains('agy-user-bubble') && !el.classList.contains('surface-composer') && !el.classList.contains('surface-composer-card') && el.clientHeight > 0 && el.clientHeight < window.innerHeight * 0.65) {
        el.setAttribute(el.closest('[role="dialog"],[data-av-dialog]') ? 'data-av-pill' : 'data-av-sync-dark', '1');
        synced++;
      }
    }

    for (const btn of document.querySelectorAll('button, a')) {
      if (btn.closest('#av-world-controls, #av-ext-effort')) continue;
      if (btn.closest('.surface-composer-card')) {
        const t = (btn.innerText || '').trim();
        if (/\\bLow\\b/i.test(t)) btn.setAttribute('data-av-effort-pill', 'low');
        else if (/\\bMedium\\b/i.test(t)) btn.setAttribute('data-av-effort-pill', 'medium');
        else if (/\\b(High|Max|Extra)\\b/i.test(t)) btn.setAttribute('data-av-effort-pill', 'high');
      }
      if (btn.hasAttribute('data-av-btn-scanned')) continue;
      btn.setAttribute('data-av-btn-scanned', '1');
      const r = btn.getBoundingClientRect();
      const { dark } = parseDark(getComputedStyle(btn).backgroundColor);
      if ((btn.innerText || '').includes('New Conversation')) {
        btn.setAttribute('data-av-new-btn', '1'); synced++;
      } else if (btn.closest('.surface-composer-card') && (dark || (r.width >= 26 && r.width <= 44 && r.height >= 26 && r.height <= 44 && r.right > window.innerWidth * 0.72))) {
        btn.setAttribute('data-av-send-btn', '1'); synced++;
      } else if (btn.closest('[role="dialog"],[data-av-dialog]') && dark) {
        btn.setAttribute('data-av-pill-active', '1'); synced++;
      }
      if (r.top >= 0 && r.top < 52 && r.height > 12) btn.setAttribute('data-av-top-icon', '1');
    }

    // Style Home / New Conversation Overview stats card ("Sessions", "Messages", "Total tokens")
    const tokLabel = Array.from(document.querySelectorAll('div, span, p')).find(
      (e) => e.children.length === 0 && (e.textContent || '').trim() === 'Total tokens'
    );
    if (tokLabel) {
      let card = tokLabel.parentElement;
      for (let i = 0; i < 6 && card; i++) {
        const txt = card.textContent || '';
        if (txt.includes('Sessions') && txt.includes('Messages') && txt.includes('Total tokens') && txt.includes('Active days')) {
          if (card.getAttribute('data-av-stats-card') !== '1') {
            card.setAttribute('data-av-stats-card', '1');
            synced++;
          }
          break;
        }
        card = card.parentElement;
      }
      const statRoot = tokLabel.closest('[data-av-stats-card="1"]');
      if (statRoot) {
        const labels = ['Sessions', 'Messages', 'Total tokens', 'Active days', 'Peak hour', 'Favorite model'];
        for (const lbl of statRoot.querySelectorAll('div, span, p')) {
          if (lbl.children.length === 0 && labels.includes((lbl.textContent || '').trim())) {
            const tile = lbl.parentElement;
            if (tile && tile !== statRoot && tile.getAttribute('data-av-stats-tile') !== '1') {
              tile.setAttribute('data-av-stats-tile', '1');
            }
          }
        }
      }
    }

    // Mount interactive Psyduck Pet walking along the top rim of the composer!
    const composerBox = document.querySelector('.surface-composer');
    if (composerBox && !document.getElementById('av-psy-pet')) {
      if (getComputedStyle(composerBox).position === 'static') composerBox.style.position = 'relative';
      composerBox.style.overflow = 'visible';
      const pet = document.createElement('div');
      pet.id = 'av-psy-pet';
      pet.title = 'Click vào Psyduck để đổi 3 biểu cảm: Hét → Hoảng hốt → Tò mò!';
      pet.innerHTML = ''
        + '<div class="av-fx-sound">'
        + '  <span class="av-arc-l"></span><span class="av-arc-l d2"></span>'
        + '  <span class="av-arc-r"></span><span class="av-arc-r d2"></span>'
        + '  <div class="av-eq-wrap">'
        + '    <span class="av-eq-bar" style="animation-delay:0s"></span>'
        + '    <span class="av-eq-bar" style="animation-delay:-0.12s"></span>'
        + '    <span class="av-eq-bar" style="animation-delay:-0.20s"></span>'
        + '    <span class="av-eq-bar" style="animation-delay:-0.08s"></span>'
        + '    <span class="av-eq-bar" style="animation-delay:-0.16s"></span>'
        + '  </div>'
        + '</div>'
        + '<div class="av-fx-panic">'
        + '  <span class="av-psy-ring"></span><span class="av-psy-ring d2"></span>'
        + '  <span class="av-psy-spark" style="top:-6px;left:-10px">⚡</span>'
        + '  <span class="av-psy-spark" style="top:-8px;right:-10px;animation-delay:-0.2s">⚡</span>'
        + '  <span class="av-psy-spark" style="bottom:8px;left:-14px;color:#67e8f9;animation-delay:-0.1s">✦</span>'
        + '  <span class="av-psy-spark" style="bottom:10px;right:-14px;color:#67e8f9;animation-delay:-0.3s">✦</span>'
        + '</div>'
        + '<div class="av-fx-curious">'
        + '  <span class="av-q-badge q1">?</span>'
        + '  <span class="av-q-badge q2">?</span>'
        + '</div>'
        + '<span class="av-pet-bubble">PSYYY-DUCK!!</span>'
        + '<span class="av-pet-flipper"><img class="av-pet-sprite" src="${petIdleData}" alt="Psyduck Pet" /></span>';

      const img = pet.querySelector('.av-pet-sprite');
      const bubble = pet.querySelector('.av-pet-bubble');
      const MOODS = {
        scream:  { img: '${petScreamData}',  text: 'PSYYY-DUCK!! 🔊',       dur: 1900 },
        panic:   { img: '${petPanicData}',   text: 'BÙM CHÍU!! ⚡🤯',       dur: 2000 },
        curious: { img: '${petCuriousData}', text: 'Hả? Cái gì zậy?? 🤔',   dur: 2100 },
      };
      const order = ['scream', 'panic', 'curious'];
      let idx = 0;
      let reactTimer = null;

      const playSfx = (mood) => {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          const ctx = window.__avAudioCtx || (window.__avAudioCtx = new AC());
          if (ctx.state === 'suspended') ctx.resume();
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
          if (mood === 'scream') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(380, now);
            osc.frequency.exponentialRampToValueAtTime(590, now + 0.14);
            osc.frequency.exponentialRampToValueAtTime(320, now + 0.32);
          } else if (mood === 'panic') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.linearRampToValueAtTime(760, now + 0.11);
            osc.frequency.linearRampToValueAtTime(440, now + 0.22);
            osc.frequency.linearRampToValueAtTime(840, now + 0.33);
          } else {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(360, now);
            osc.frequency.exponentialRampToValueAtTime(640, now + 0.26);
          }
          osc.start(now);
          osc.stop(now + 0.36);
        } catch {}
      };

      const triggerMood = (moodKey) => {
        const cfg = MOODS[moodKey] || MOODS.scream;
        if (reactTimer) clearTimeout(reactTimer);
        pet.classList.add('av-reacting');
        pet.setAttribute('data-mood', moodKey);
        img.src = cfg.img;
        bubble.textContent = cfg.text;
        playSfx(moodKey);
        reactTimer = setTimeout(() => {
          pet.classList.remove('av-reacting');
          pet.removeAttribute('data-mood');
          img.src = '${petIdleData}';
          reactTimer = null;
        }, cfg.dur);
      };
      window.__avTriggerPet = triggerMood;

      pet.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const nextMood = order[idx % order.length];
        idx += 1;
        triggerMood(nextMood);
      });
      composerBox.appendChild(pet);
    }

    // Mount standalone draggable 4-level Effort Slider (Low / Medium / High / Extra High) beside Model selector!
    const triggerLbl = document.querySelector('[data-testid="model-selector-trigger-label"]');
    const modelBtn = triggerLbl ? triggerLbl.closest('button') : null;
    if (modelBtn && !document.getElementById('av-ext-effort')) {
      const names = ['Low', 'Medium', 'High', 'Extra High'];
      const pillKeys = ['low', 'medium', 'high', 'max'];
      const parseModelInfo = () => {
        // Read full textContent (including CSS-hidden effort span!) so sync ALWAYS knows real state
        const raw = (triggerLbl.textContent || '').trim();
        const effortSpan = triggerLbl.querySelector('span');
        const efText = effortSpan ? (effortSpan.textContent || '').trim() : '';
        const base = effortSpan ? raw.slice(0, raw.length - efText.length).trim() : raw;
        const lvl = /Extra\\s*High|XHigh/i.test(raw) ? 3 : /\\bHigh\\b/i.test(raw) ? 2 : /\\bLow\\b/i.test(raw) ? 0 : 1;
        return { base, lvl };
      };
      const init = parseModelInfo();

      const wrap = document.createElement('div');
      wrap.id = 'av-ext-effort';
      wrap.setAttribute('data-lvl', String(init.lvl));
      wrap.title = 'Kéo để đổi mức nỗ lực CỦA ĐÚNG model đang chọn (Low → Extra High)';
      const sparkHtml = '<div class="av-flame-sparks">'
        + '<span class="av-spark" style="left:10%;animation-delay:-0.1s;--sx:-6px;"></span>'
        + '<span class="av-spark" style="left:20%;animation-delay:-0.35s;--sx:5px;"></span>'
        + '<span class="av-spark" style="left:30%;animation-delay:-0.18s;--sx:-4px;"></span>'
        + '<span class="av-spark" style="left:42%;animation-delay:-0.48s;--sx:6px;"></span>'
        + '<span class="av-spark" style="left:52%;animation-delay:-0.25s;--sx:-5px;"></span>'
        + '<span class="av-spark" style="left:62%;animation-delay:-0.55s;--sx:4px;"></span>'
        + '<span class="av-spark" style="left:72%;animation-delay:-0.12s;--sx:-6px;"></span>'
        + '<span class="av-spark" style="left:82%;animation-delay:-0.42s;--sx:7px;"></span>'
        + '<span class="av-spark" style="left:90%;animation-delay:-0.28s;--sx:-3px;"></span>'
        + '<span class="av-spark" style="left:96%;animation-delay:-0.50s;--sx:5px;"></span>'
        + '</div>';
      const strikeHtml = '<div class="av-lightning-layer">'
        + '<svg class="av-strike-svg s1" viewBox="0 0 260 72" fill="none" xmlns="http://www.w3.org/2000/svg">'
        + '<path d="M62 2 L54 16 L66 20 L50 38 L60 40 L48 56" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M54 16 L40 24 L34 32" stroke="#67e8f9" stroke-width="1.2" stroke-linecap="round"/>'
        + '<path d="M22 46 L52 38 L78 48 L116 36 L152 46 L192 35 L234 44" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M116 36 L128 24 L140 26" stroke="#c084fc" stroke-width="1.2" stroke-linecap="round"/>'
        + '</svg>'
        + '<svg class="av-strike-svg s2" viewBox="0 0 260 72" fill="none" xmlns="http://www.w3.org/2000/svg">'
        + '<path d="M188 1 L176 15 L190 21 L170 39 L182 43 L166 58" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M176 15 L198 22 L208 31" stroke="#67e8f9" stroke-width="1.3" stroke-linecap="round"/>'
        + '<path d="M36 42 L74 49 L104 37 L146 47 L178 36 L222 45" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
        + '</svg></div>';
      wrap.innerHTML = sparkHtml + strikeHtml
        + '<input type="range" min="0" max="3" step="1" value="' + init.lvl + '" aria-label="Effort slider" />'
        + '<span class="av-ef-label">' + names[init.lvl] + '</span>';

      const range = wrap.querySelector('input');
      const label = wrap.querySelector('.av-ef-label');

      const fillStops = [
        ['#bae6fd', '#38bdf8'],
        ['#38bdf8', '#8b5cf6'],
        ['#f97316', '#ec4899'],
        ['#ef4444', '#fde047'],
      ];

      const updateVisual = (rawVal, snapLabel = false) => {
        const clamped = Math.max(0, Math.min(3, Number(rawVal)));
        const v = Math.round(clamped);
        const pct = ((clamped / 3) * 100).toFixed(1) + '%';
        wrap.style.setProperty('--ef-pct', pct);
        wrap.style.setProperty('--ef-fill-a', fillStops[v][0]);
        wrap.style.setProperty('--ef-fill-b', fillStops[v][1]);
        wrap.setAttribute('data-lvl', String(v));
        if (snapLabel) range.value = String(v);
        label.textContent = names[v];
        modelBtn.setAttribute('data-av-effort-pill', pillKeys[v]);
      };
      updateVisual(init.lvl, true);

      const fullClick = (el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) {
          const Ctor = t.startsWith('pointer') ? PointerEvent : MouseEvent;
          el.dispatchEvent(new Ctor(t, { bubbles: true, cancelable: true, button: 0, clientX: cx, clientY: cy, pointerType: 'mouse', isPrimary: true }));
        }
        el.click();
      };

      let busy = false;
      const syncFromHost = () => {
        if (busy) return;
        const real = parseModelInfo();
        if (String(real.lvl) !== wrap.getAttribute('data-lvl')) {
          updateVisual(real.lvl, true);
        }
      };
      const hostObs = new MutationObserver(syncFromHost);
      hostObs.observe(modelBtn, { childList: true, subtree: true, characterData: true });

      range.addEventListener('input', (ev) => {
        ev.stopPropagation();
        updateVisual(range.value, false);
      });

      range.addEventListener('change', (ev) => {
        ev.stopPropagation();
        const v = Math.round(Number(range.value));
        updateVisual(v, true);
        if (v === 3 && window.__avTriggerPet) window.__avTriggerPet('panic');
        busy = true;
        document.body.classList.add('av-switching-effort');
        const targetName = names[v];
        const { base } = parseModelInfo();

        const cleanupSwitch = () => {
          document.body.classList.remove('av-switching-effort');
          busy = false;
          syncFromHost();
        };

        // 1) Open Base UI Model Menu silently
        fullClick(modelBtn);

        setTimeout(() => {
          const row = Array.from(document.querySelectorAll('[data-testid="model-selector-effort-group-row"]'))
            .find((el) => (el.getAttribute('data-model-base') || '').toLowerCase() === base.toLowerCase());
          if (!row) {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            setTimeout(cleanupSwitch, 140);
            return;
          }
          // 2) Hover current model row silently to expand effort submenu
          const rr = row.getBoundingClientRect();
          const rx = rr.left + rr.width / 2, ry = rr.top + rr.height / 2;
          for (const t of ['pointerover', 'mouseover', 'pointerenter', 'mouseenter', 'pointermove', 'mousemove']) {
            row.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: rx, clientY: ry, pointerType: 'mouse', isPrimary: true }));
          }

          setTimeout(() => {
            const menus = Array.from(document.querySelectorAll('[role="menu"]'));
            const subMenu = menus[menus.length - 1];
            const subItems = subMenu ? Array.from(subMenu.querySelectorAll('[role="menuitem"], [role="menuitemradio"]')) : [];
            const hit = subItems.find((el) => (el.innerText || '').trim().toLowerCase() === targetName.toLowerCase())
              || subItems.find((el) => (el.innerText || '').toLowerCase().includes(targetName.toLowerCase()));
            if (hit) {
              fullClick(hit);
            } else {
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            }
            setTimeout(cleanupSwitch, 160);
          }, 160);
        }, 120);
      });

      wrap.addEventListener('click', (ev) => ev.stopPropagation());

      // Ensure horizontal row placement (NOT stacked vertically!)
      const row = modelBtn.parentElement;
      if (row) {
        row.style.display = 'inline-flex';
        row.style.flexDirection = 'row';
        row.style.alignItems = 'center';
        row.style.flexWrap = 'nowrap';
        row.insertAdjacentElement('afterend', wrap);
      } else {
        modelBtn.insertAdjacentElement('afterend', wrap);
      }
    }
    return synced;
  }

  const initial = scanAndSync();
  // Debounced MutationObserver (350ms) instead of per-frame reflow storm during text streaming!
  let scanTimer = null;
  const observer = new MutationObserver(() => {
    if (scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = null; scanAndSync(); }, 350);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Liquid Ripple + clear sticky sidebar focus highlight when clicking outside sidebar
  const onClick = (e) => {
    if (!e.target?.closest?.('.bg-sidebar') && document.activeElement?.closest?.('.bg-sidebar')) {
      try { document.activeElement.blur(); } catch {}
    }
    const rip = document.createElement('div');
    rip.className = 'av-ripple';
    rip.style.left = e.clientX + 'px';
    rip.style.top = e.clientY + 'px';
    document.body.appendChild(rip);
    setTimeout(() => rip.remove(), 580);
  };
  window.addEventListener('pointerdown', onClick, { passive: true });

  window.__avLgCleanup = () => {
    observer.disconnect();
    if (scanTimer) clearTimeout(scanTimer);
    window.removeEventListener('pointerdown', onClick);
    clearInterval(cycleTimer);
    document.getElementById('av-launch-splash')?.remove();
  };

  // Startup Antigravity Logo Gradual Color-Fill Splash -> Opens seamlessly into Light/Dark world!
  const playLaunchSplash = () => {
    document.getElementById('av-launch-splash')?.remove();
    const isDarkNow = document.documentElement.getAttribute('data-av-mode') === 'dark';
    const sp = document.createElement('div');
    sp.id = 'av-launch-splash';
    sp.setAttribute('data-dark', isDarkNow ? '1' : '0');
    const logoD = 'M144.248 149.062C151.748 154.688 162.998 150.938 152.685 140.625C121.748 110.625 128.31 28.125 89.8727 28.125C51.4352 28.125 57.9977 110.625 27.0602 140.625C15.8102 151.875 27.9977 154.688 35.4977 149.062C64.5602 129.375 62.6852 94.6875 89.8727 94.6875C117.06 94.6875 115.185 129.375 144.248 149.062Z';
    const gStops = isDarkNow
      ? '<stop offset="0%" stop-color="#fde047"/><stop offset="38%" stop-color="#c084fc"/><stop offset="72%" stop-color="#818cf8"/><stop offset="100%" stop-color="#38bdf8"/>'
      : '<stop offset="0%" stop-color="#fbbf24"/><stop offset="38%" stop-color="#10b981"/><stop offset="72%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>';
    sp.innerHTML = ''
      + '<div class="av-splash-logo-box">'
      + '  <svg class="av-splash-logo-base" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">'
      + '    <path d="' + logoD + '" fill="' + (isDarkNow ? 'rgba(191,207,255,0.10)' : 'rgba(14,165,233,0.10)') + '" stroke="' + (isDarkNow ? 'rgba(191,207,255,0.40)' : 'rgba(14,165,233,0.38)') + '" stroke-width="2.5"/>'
      + '  </svg>'
      + '  <svg class="av-splash-logo-fill" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">'
      + '    <defs><linearGradient id="avSplashGrad" x1="0" y1="180" x2="180" y2="0" gradientUnits="userSpaceOnUse">' + gStops + '</linearGradient></defs>'
      + '    <path d="' + logoD + '" fill="url(#avSplashGrad)"/>'
      + '  </svg>'
      + '</div>'
      + '<div class="av-splash-track"><div class="av-splash-bar"></div></div>'
      + '<span class="av-splash-label">Antigravity</span>';
    document.body.appendChild(sp);
    setTimeout(() => sp.classList.add('av-splash-done'), 1720);
    setTimeout(() => sp.classList.add('av-splash-open'), 2050);
    setTimeout(() => sp.remove(), 2750);
  };
  window.__avPlaySplash = playLaunchSplash;
  if (!window.__avSplashShown || ${FORCE_SPLASH}) {
    window.__avSplashShown = true;
    playLaunchSplash();
  }
  return 'APPLIED v4 (all 5 features active, synced ' + initial + ' elements)';
})()
`;

const ws = new WebSocket(target.webSocketDebuggerUrl);
ws.addEventListener('open', () => {
  ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } }));
});
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(String(ev.data));
  if (msg.id === 1) {
    console.log('RESULT:', msg.result?.result?.value || JSON.stringify(msg));
    ws.close();
    process.exit(0);
  }
});
ws.addEventListener('error', (err) => {
  console.error('WS_ERR:', err.message || err);
  process.exit(1);
});
