/*
 * Shared pieces for the cyanotype showcase fragments: the scoped base CSS every fragment repeats (the builder scopes each <style> to its own section), the tide model of the showcase day,
 * seeded ragged brush strips (paper-coloured svg that bites into a full-bleed blue band), CJK-Latin spacing for hand-written markup, and small markup helpers.
 * TIDE lists the extremes of 2027-05-08 at the fictional Qingyu station as [minutes from midnight, metres]; tideAt(minutes) interpolates with half cosines, emersionHours(level) says how long a level stands above water that day.
 * space(html) inserts the space between Han characters and ASCII letters or digits in text nodes only (the same definition as src/cjk-spacing.ts), leaving tags, <style> and <script> alone.
 * ms(name) resolves a duration token to milliseconds for scripts; every CSS value in the fragments is a token variable.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const tokens = JSON.parse(readFileSync(fileURLToPath(new URL('../../../system.tokens.json', import.meta.url)), 'utf8'));
export const ms = (name) => tokens.ratio.duration[name].$value * tokens.carrier.web.durationBase.$value.value;
export const bezier = (name) => `cubic-bezier(${tokens.easing[name].$value.join(',')})`;

export const TIDE = [[-24, 0.7], [348, 4.6], [722, 0.4], [1094, 4.3], [1468, 0.7]];
export const HIGH = 4.6;
export const LOW = 0.4;

export function tideAt(minutes) {
  for (let i = 0; i < TIDE.length - 1; i += 1) {
    const [t0, h0] = TIDE[i];
    const [t1, h1] = TIDE[i + 1];
    if (minutes >= t0 && minutes <= t1) return (h0 + h1) / 2 + ((h0 - h1) / 2) * Math.cos((Math.PI * (minutes - t0)) / (t1 - t0));
  }
  return TIDE[0][1];
}

export function emersionHours(level) {
  let out = 0;
  for (let m = 0; m < 1440; m += 1) if (tideAt(m) < level) out += 1;
  return Math.round(out / 60);
}

export const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.round(minutes % 60)).padStart(2, '0')}`;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function strip(seed, flip = false) {
  const rand = rng(seed);
  const points = [];
  let low = 0.5;
  for (let x = 0; x <= 1000; x += 4) {
    low += (rand() - 0.5) * 0.16;
    low = Math.max(0.15, Math.min(0.85, low));
    const spike = rand() > 0.9 ? rand() * 0.35 : 0;
    points.push(`${x} ${(4 + (low + spike) * 14).toFixed(1)}`);
  }
  return `<svg class="strip${flip ? ' flip' : ''}" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L${points.join('L')}L1000 0Z"/></svg>`;
}

const GAP = /(\p{Script=Han})(?=[A-Za-z0-9])|([A-Za-z0-9])(?=\p{Script=Han})/gu;
export function space(html) {
  return html.replace(/(<style>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>|<[^>]+>)|([^<]+)/g, (_m, tag, text) => tag ?? text.replace(GAP, (hit) => `${hit} `));
}

const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .06 0 0 0 0 .15 0 0 0 0 .28 0 0 0 .9 -.25'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

export const CSS = `
:scope { position:relative; box-sizing:border-box; padding:var(--ds-space-10) var(--ds-space-8); background:var(--ds-color-paper); color:var(--ds-color-prussian-deep); font-family:var(--ds-font-body); font-size:var(--ds-type-body); line-height:1.85; overflow:clip; -webkit-font-smoothing:antialiased; }
:scope::after { content:""; position:absolute; inset:0; background-image:${GRAIN}; opacity:var(--ds-grain-max); mix-blend-mode:multiply; pointer-events:none; z-index:5; }
:scope * { box-sizing:border-box; }
h1,h2,h3,p,ul,ol,li,figure,figcaption,blockquote,dl,dt,dd { margin:0; padding:0; font-weight:400; }
ul,ol { list-style:none; }
img { display:block; max-width:100%; height:auto; }
p,li,figcaption,blockquote { text-wrap:pretty; }
h1,h2,h3 { font-family:var(--ds-font-display); text-wrap:balance; font-feature-settings:"palt" 0; }
a { color:inherit; }
.wrap { position:relative; max-width:1184px; margin:0 auto; }
.m { font-family:var(--ds-font-mono); font-size:var(--ds-type-caption); letter-spacing:.06em; line-height:1.7; font-variant-numeric:tabular-nums; }
.k { font-family:var(--ds-font-mono); font-size:var(--ds-type-note); letter-spacing:.08em; line-height:1.7; color:var(--ds-color-blue); font-variant-numeric:tabular-nums; }
.i { font-family:var(--ds-font-italic); font-style:italic; }
.t-title { font-size:var(--ds-type-title); line-height:1.22; letter-spacing:-.01em; }
.t-head { font-size:var(--ds-type-head); line-height:1.32; }
.t-sub { font-size:var(--ds-type-sub); line-height:1.45; font-family:var(--ds-font-display); }
.lead { font-size:var(--ds-type-lead); line-height:1.8; }
.btn { position:relative; display:inline-flex; align-items:center; gap:var(--ds-space-3); min-height:var(--ds-space-8); padding:0 var(--ds-space-6); border-radius:var(--ds-radius-tag); background:var(--ds-color-sensitizer); color:var(--ds-color-prussian-deep); font-family:var(--ds-font-display); font-size:var(--ds-type-lead); text-decoration:none; overflow:hidden; isolation:isolate; transition:color var(--ds-duration-fix) var(--ds-easing-wash); }
.btn::before { content:""; position:absolute; inset:0; z-index:-1; background:var(--ds-color-prussian); clip-path:inset(0 0 100% 0); transition:clip-path var(--ds-duration-fix) var(--ds-easing-wash); }
.btn:hover, .btn:focus-visible { color:var(--ds-color-paper); }
.btn:hover::before, .btn:focus-visible::before { clip-path:inset(0); }
.btn.on-blue::before { background:var(--ds-color-paper); }
.btn.on-blue:hover, .btn.on-blue:focus-visible { color:var(--ds-color-prussian-deep); }
.btn:focus-visible, a:focus-visible, button:focus-visible { outline:2px solid var(--ds-color-sensitizer); outline-offset:var(--ds-space-1); }
.btn i { font-style:normal; font-family:var(--ds-font-mono); font-size:var(--ds-type-note); }
@media (max-width:860px) {
 :scope { padding:var(--ds-space-9) var(--ds-space-5); }
 .t-title { font-size:var(--ds-type-head); line-height:1.3; }
 .t-head { font-size:var(--ds-type-sub); line-height:1.4; }
 .lead { font-size:var(--ds-type-body); }
}
@media (prefers-reduced-motion:reduce) { .btn, .btn::before { transition:none; } }
`;

export const fade = (order = 0, step = 'fix', ease = 'fix') => `data-ds-enter="fade" data-ds-order="${order}" data-ds-step="${step}" data-ds-ease="${ease}"`;
export const develop = (order = 0) => `data-ds-enter="fade" data-ds-order="${order}" data-ds-step="expose" data-ds-ease="expose"`;
export const fragment = (css, body, script = '') => space(`<style>${CSS}${css}</style>${body}${script ? `<script>${script}</script>` : ''}\n`);
