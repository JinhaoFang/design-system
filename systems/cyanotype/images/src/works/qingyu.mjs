/*
 * The showcase「潮间带标本馆」(青屿海洋站, fictional): eight custom fragments, written to works/fragments/*.html by build.mjs. Work concept: the page is a falling tide; what the water leaves behind stays on the paper.
 *   kaipian  first screen: one sheet of sensitized paper is exposed and washed live (lib/sheet-runtime.js; its light map images/hero-light.webp is inlined as a data URL so WebGL may read it from a page opened straight from disk); the headline is ink-dark on the unexposed yellow-green and turns paper-white as the water front passes it.
 *   yuanqi   why photograms: a quiet reading section.
 *   chaowei  the tide curve of the workshop day as a blueprint chart on a full-bleed Prussian band; the three shore zones and the three hours on the rocks are marked on it.
 *   poumian  the shore profile: a ruler in metres runs down the page, seven plates hang at the height they were collected, and a sticky water surface follows the reader so content rises out of the sea while scrolling.
 *   shaiyin  five steps of making a print, shown as the same sheet in five chemical states.
 *   shuzi    the herbarium in numbers and one sentence from its keeper.
 *   yaoqing  the last sheet is still unexposed: the visitor's pointer is the object that blocks the sun, and the page prints their shadow before inviting them to the real workshop.
 *   jiaozhu  footer with the day's tide table.
 * Scripts honour html[data-render="static"] and prefers-reduced-motion by leaving the baked stills in place; without WebGL the stills also stay. Durations and easings used by scripts are token values (common.mjs ms / bezier).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLORS } from '../finish.mjs';
import { HIGH, LOW, TIDE, bezier, clock, develop, emersionHours, fade, fragment, ms, strip, tideAt } from './common.mjs';

const RUNTIME = readFileSync(fileURLToPath(new URL('../lib/sheet-runtime.js', import.meta.url)), 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, '');
const LIGHT = `data:image/webp;base64,${readFileSync(fileURLToPath(new URL('../../hero-light.webp', import.meta.url))).toString('base64')}`;
const UPPER = 3.2;
const MID = 1.6;
const HOURS = { upper: emersionHours(3.9), mid: emersionHours(2.4), low: emersionHours(1.0) };

const PLATES = {
  zicai: { no: '0412', name: '坛紫菜', latin: 'Neoporphyra haitanensis', level: '3.9', minutes: 9, alt: '坛紫菜的蓝晒影印：一张起皱的薄膜' },
  hutai: { no: '0655', name: '浒苔', latin: 'Ulva prolifera', level: '3.5', minutes: 8, alt: '浒苔的蓝晒影印：一束散开的细丝' },
  shichun: { no: '0128', name: '石莼', latin: 'Ulva lactuca', level: '2.6', minutes: 8, alt: '石莼的蓝晒影印：半透明的波状叶片' },
  shuweizao: { no: '0731', name: '鼠尾藻', latin: 'Sargassum thunbergii', level: '2.0', minutes: 12, alt: '鼠尾藻的蓝晒影印：几条细长的鼠尾状分枝' },
  shihuacai: { no: '1011', name: '石花菜', latin: 'Gelidium amansii', level: '0.9', minutes: 13, alt: '石花菜的蓝晒影印：极细的羽状分枝铺成扇形' },
  shanhuzao: { no: '0876', name: '珊瑚藻', latin: 'Corallina officinalis', level: '1.2', minutes: 15, alt: '珊瑚藻的蓝晒影印：一节一节的羽状小枝' },
  qundaicai: { no: '1190', name: '裙带菜', latin: 'Undaria pinnatifida', level: '0.5', minutes: 14, alt: '裙带菜的蓝晒影印：带中肋的羽裂叶片' },
};

const plate = (id, order = 0) => {
  const p = PLATES[id];
  return `<figure class="plate p-${id}" ${develop(order)}><img src="images/plate-${id}.webp" alt="${p.alt}"><figcaption><span class="m">No. ${p.no}</span><span class="nm">${p.name}</span><span class="i">${p.latin}</span><span class="m">潮高 ${p.level} m · 曝光 ${p.minutes} 分钟</span></figcaption></figure>`;
};

const kaipian = fragment(`
:scope { padding:var(--ds-space-4); }
:scope::after { display:none; }
[hidden] { display:none !important; }
.hero { position:relative; height:calc(100svh - var(--ds-space-6)); min-height:640px; max-height:1000px; color:var(--ds-color-paper); --f:140%; }
.still, canvas { position:absolute; inset:0; width:100%; height:100%; }
.still { object-fit:fill; }
.tall { display:none; }
canvas { display:none; }
.live canvas { display:block; }
.live .still { visibility:hidden; }
.copy { position:absolute; inset:0; display:grid; grid-template-rows:auto 1fr auto; padding:var(--ds-space-7) var(--ds-space-9) var(--ds-space-8); }
.copy.light { clip-path:inset(0 0 calc(100% - var(--f)) 0); }
.copy.dark { color:var(--ds-color-prussian-deep); clip-path:inset(var(--f) 0 0 0); pointer-events:none; }
.bar { display:flex; justify-content:space-between; align-items:baseline; font-size:var(--ds-type-note); }
.bar nav { display:flex; gap:var(--ds-space-6); }
.bar a { text-decoration:none; }
.bar a:hover { text-decoration:underline; text-underline-offset:.4em; text-decoration-thickness:1px; }
.say { align-self:end; }
h1, .h1 { font-family:var(--ds-font-display); font-size:var(--ds-type-display); line-height:1.16; letter-spacing:-.02em; white-space:nowrap; }
.sub { margin-top:var(--ds-space-6); max-width:21em; font-size:var(--ds-type-lead); line-height:1.8; }
.foot { display:flex; justify-content:space-between; align-items:end; gap:var(--ds-space-6); margin-top:var(--ds-space-7); }
.acts { display:flex; align-items:center; gap:var(--ds-space-6); }
.down { font-family:var(--ds-font-display); font-size:var(--ds-type-lead); text-decoration:none; border-bottom:1px solid currentColor; padding-bottom:var(--ds-space-1); }
.meta { text-align:right; font-size:var(--ds-type-note); }
.meta b { display:block; font-weight:400; }
.meta button { all:unset; cursor:pointer; border-bottom:1px solid currentColor; }
.dark .btn { background:var(--ds-color-prussian-deep); color:var(--ds-color-sensitizer); }
@media (max-width:860px) {
 :scope { padding:var(--ds-space-3); }
 .hero { height:calc(100svh - var(--ds-space-5)); min-height:620px; }
 .wide { display:none; } .tall { display:block; }
 .copy { padding:var(--ds-space-6) var(--ds-space-6) var(--ds-space-7); }
 .bar nav { visibility:hidden; position:absolute; }
 h1, .h1 { font-size:var(--ds-type-head); line-height:1.25; letter-spacing:0; }
 .sub { font-size:var(--ds-type-body); margin-top:var(--ds-space-4); }
 .foot { flex-direction:column; align-items:start; gap:var(--ds-space-5); margin-top:var(--ds-space-5); }
 .down { display:none; }
 .meta { text-align:left; font-size:var(--ds-type-caption); }
}
`, (() => {
  const copy = (cls, hidden) => `<div class="copy ${cls}"${hidden ? ' aria-hidden="true"' : ''}>
<header class="bar m"><span>青屿海洋站 · 潮间带标本馆</span>${hidden ? '<nav><span>潮汐</span><span>标本</span><span>晒印</span><span>大潮日</span></nav>' : '<nav><a href="#chaowei">潮汐</a><a href="#poumian">标本</a><a href="#shaiyin">晒印</a><a href="#yaoqing">大潮日</a></nav>'}</header>
<div class="say"><${hidden ? 'p class="h1"' : 'h1'}>潮水退下去，<br>影子留在纸上。</${hidden ? 'p' : 'h1'}><p class="sub">我们不给海藻拍照。趁退潮把它采回来，铺在涂了感光液的纸上，交给太阳晒十一分钟。</p></div>
<div class="foot"><div class="acts"><a class="btn on-blue" href="#yaoqing"${hidden ? ' tabindex="-1"' : ''}>预约 5 月 8 日大潮<i>→</i></a><a class="down" href="#yuanqi"${hidden ? ' tabindex="-1"' : ''}>跟着潮水往下走</a></div>
<p class="meta m"><b>No. 0937　铜藻 <span class="i">Sargassum horneri</span>　低潮带</b><span ${hidden ? '' : 'data-cy-clock'}>2026.04.19 晒于青屿 · 曝光 11 分钟</span>${hidden ? '' : '　<button type="button" data-cy-replay>再晒一次</button>'}</p></div>
</div>`;
  return `<div class="hero" data-cy-hero>
<img class="still wide" src="images/hero.webp" alt="一张蓝晒：普鲁士蓝的纸上，一枝铜藻留下白色的影子">
<img class="still tall" src="images/hero-tall.webp" alt="">
<img data-cy-light src="${LIGHT}" alt="" hidden>
<canvas aria-hidden="true"></canvas>
${copy('dark', true)}
${copy('light', false)}
</div>`;
})(), `${RUNTIME}
(function () {
  var root = document.querySelector('[data-cy-hero]');
  var html = document.documentElement;
  if (!root || html.getAttribute('data-render') === 'static' || !window.CySheet) return;
  var canvas = root.querySelector('canvas');
  var src = root.querySelector('[data-cy-light]');
  var clockEl = root.querySelector('[data-cy-clock]');
  var done = clockEl.textContent;
  var sheet = window.CySheet.create(canvas, { colors: ${JSON.stringify(COLORS)}, seed: 7 });
  if (!sheet) return;
  root.classList.add('live');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD = ${ms('fix')}, EXPOSE = ${ms('sun')}, WASH = ${ms('expose')}, DRY = ${ms('sun')};
  var ready = false, timers = [], raf = 0;
  function fit() {
    canvas.style.display = 'block';
    var size = sheet.resize();
    var tall = size[0] < 700;
    sheet.pad = tall ? [16, 10] : [34, 16];
    var g = tall ? [-0.06, 0.03, 1.12, 0.46] : [0.42, 0.04, 0.57, 0.8];
    var box = (g[2] * size[0]) / (g[3] * size[1]);
    var w = 1.5 > box ? g[2] : (g[3] * size[1] * 1.5) / size[0];
    var h = 1.5 > box ? (g[2] * size[0]) / 1.5 / size[1] : g[3];
    sheet.place([g[0] + (g[2] - w) / 2, g[1] + (g[3] - h) / 2, w, h]);
  }
  function front(value) { root.style.setProperty('--f', (value * 100).toFixed(2) + '%'); }
  function finish() {
    sheet.state.expose = 1; sheet.state.wash = 1.5; sheet.state.wet = 0;
    front(1.4); clockEl.textContent = done; sheet.draw();
  }
  function progress(animation) { var t = animation.effect.getComputedTiming().progress; return t == null ? (animation.playState === 'finished' ? 1 : 0) : t; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function play() {
    timers.forEach(function (a) { a.cancel(); });
    cancelAnimationFrame(raf);
    var still = [{ opacity: 1 }, { opacity: 1 }];
    var a = canvas.animate(still, { duration: EXPOSE, delay: HOLD, easing: '${bezier('expose')}', fill: 'both' });
    var b = canvas.animate(still, { duration: WASH, delay: HOLD + EXPOSE + HOLD, easing: '${bezier('wash')}', fill: 'both' });
    var c = canvas.animate(still, { duration: DRY, delay: HOLD + EXPOSE + HOLD + WASH, easing: 'linear', fill: 'both' });
    timers = [a, b, c];
    var t0 = performance.now();
    (function frame(now) {
      var s = sheet.state;
      var e = progress(a), w = progress(b), d = progress(c);
      s.time = (now - t0) / 1000;
      s.expose = e;
      s.wash = b.currentTime > HOLD + EXPOSE + HOLD ? -0.16 + w * 1.5 : -0.4;
      s.wet = w > 0 ? 1 - d : 0;
      front(s.wash);
      if (w <= 0) { var sec = Math.round(e * 660); clockEl.textContent = '曝光 ' + pad(Math.floor(sec / 60)) + '′' + pad(sec % 60) + '″'; }
      else if (w < 1) clockEl.textContent = '曝光 11′00″ · 水洗';
      else clockEl.textContent = done;
      sheet.draw();
      if (d < 1) raf = requestAnimationFrame(frame); else finish();
    })(t0);
  }
  fit(); front(-0.4); sheet.draw();
  var fonts = Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 2500); })]);
  Promise.all([src.decode().catch(function () {}), fonts]).then(function () {
    sheet.light(src); fit(); ready = true;
    if (reduce) finish(); else play();
  });
  new ResizeObserver(function () { fit(); if (ready) sheet.draw(); }).observe(root);
  root.querySelector('[data-cy-replay]').addEventListener('click', function () { if (ready && !reduce) play(); });
})();`);

const yuanqi = fragment(`
:scope { padding-top:var(--ds-space-11); padding-bottom:var(--ds-space-11); }
.grid { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); row-gap:var(--ds-space-9); }
.k { grid-column:1 / span 2; padding-top:var(--ds-space-3); }
h2 { grid-column:3 / span 9; }
.txt { grid-column:3 / span 6; display:grid; gap:var(--ds-space-5); font-size:var(--ds-type-lead); line-height:1.9; }
.facts { grid-column:10 / span 3; display:grid; gap:var(--ds-space-6); align-content:start; }
.facts li { display:grid; gap:var(--ds-space-1); padding-top:var(--ds-space-4); border-top:1px solid var(--ds-color-blue-mist); }
.facts b { font-family:var(--ds-font-display); font-weight:400; font-size:var(--ds-type-head); line-height:1.1; font-variant-numeric:lining-nums; }
.facts span { font-size:var(--ds-type-note); line-height:1.7; color:var(--ds-color-blue); }
@media (max-width:860px) {
 .grid { display:block; }
 .grid > * + * { margin-top:var(--ds-space-6); }
 .txt { font-size:var(--ds-type-body); }
 .facts { margin-top:var(--ds-space-8); }
}
`, `<div class="wrap grid" id="yuanqi">
<p class="k" ${fade(0)}>01　缘起</p>
<h2 class="t-title" ${fade(0)}>不用镜头，<br>让它自己挡住光</h2>
<div class="txt" ${fade(1)}>
<p>潮间带每天被海水淹没两次，又露出来两次。一株石莼离了水，几个小时就塌成一团；夹进标本夹，颜色过一夜就褪了。</p>
<p>1843 年，植物学家安娜·阿特金斯把海藻直接铺在感光纸上晒，做成了世界上第一本用照片印的书。我们用的还是她的办法：没有镜头，没有底片。纸上那片白就是藻体本身挡出来的，和它一样大，一根细枝也不会少。</p>
</div>
<ul class="facts" ${fade(2)}>
<li><b>1 : 1</b><span>原大。藻有多大，影子就多大</span></li>
<li><b>1 种颜料</b><span>普鲁士蓝，晒出来就不再褪</span></li>
<li><b>1 次</b><span>一张纸只能晒一回，没有重拍</span></li>
</ul>
</div>`);

const chart = (() => {
  const W = 1180, H = 430, L = 56, R = 220, T = 28, B = 44;
  const x = (m) => L + ((W - L - R) * m) / 1440;
  const y = (h) => T + ((H - T - B) * (5 - h)) / 5;
  const pts = [];
  for (let m = 0; m <= 1440; m += 6) pts.push(`${x(m).toFixed(1)} ${y(tideAt(m)).toFixed(1)}`);
  const win = [];
  for (let m = 570; m <= 722; m += 4) win.push(`${x(m).toFixed(1)} ${y(tideAt(m)).toFixed(1)}`);
  const grid = [0, 1, 2, 3, 4, 5].map((h) => `<line class="g" x1="${L}" x2="${W - R}" y1="${y(h)}" y2="${y(h)}"/><text class="ax" x="${L - 12}" y="${y(h) + 4}" text-anchor="end">${h} m</text>`).join('');
  const hours = [0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => `<line class="tk" x1="${x(h * 60)}" x2="${x(h * 60)}" y1="${H - B}" y2="${H - B + 6}"/><text class="ax" x="${x(h * 60)}" y="${H - B + 24}" text-anchor="middle">${String(h).padStart(2, '0')}:00</text>`).join('');
  const zone = (level, name, note, mid) => `${level ? `<line class="z" x1="${L}" x2="${W - R + 16}" y1="${y(level)}" y2="${y(level)}"/>` : ''}<text class="zn" x="${W - R + 28}" y="${y(mid) - 4}">${name}</text><text class="ax" x="${W - R + 28}" y="${y(mid) + 16}">${note}</text>`;
  const ext = TIDE.slice(1, 4).map(([m, h], i) => `<circle class="pt" cx="${x(m)}" cy="${y(h)}" r="4"/><text class="lb" x="${x(m)}" y="${y(h) + (i === 1 ? 30 : -16)}" text-anchor="middle">${clock(m)} ${i === 1 ? '低潮' : '高潮'} ${h.toFixed(1)} m</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="2027 年 5 月 8 日青屿潮位曲线：05:48 高潮 4.6 米，12:02 低潮 0.4 米，18:14 高潮 4.3 米">
${grid}${hours}
<path class="sea" d="M${pts.join('L')}L${x(1440)} ${y(0)}L${x(0)} ${y(0)}Z"/>
${zone(UPPER, '高潮带', `每天露出约 ${HOURS.upper} 小时`, 4.1)}${zone(MID, '中潮带', `每天露出约 ${HOURS.mid} 小时`, 2.4)}${zone(0, '低潮带', `每天露出约 ${HOURS.low} 小时`, 0.8)}
<clipPath id="cy-draw"><rect class="draw" x="${L - 4}" y="0" width="${W - L - R + 8}" height="${H}"/></clipPath>
<path class="curve" clip-path="url(#cy-draw)" d="M${pts.join('L')}"/>
<path class="win" d="M${win.join('L')}"/>
<path class="brk" d="M${x(570)} ${y(tideAt(570)) - 14}V${y(4.9)}H${x(722)}V${y(0.4) - 46}"/>
<text class="wl" x="${x(646)}" y="${y(4.9) - 10}" text-anchor="middle">09:30 – 12:02　我们在礁石上</text>
${ext}
</svg>`;
})();

const chaowei = fragment(`
:scope { padding:var(--ds-space-11) var(--ds-space-8); background:var(--ds-color-prussian); color:var(--ds-color-paper); }
.strip { position:absolute; left:0; top:-1px; width:100%; height:var(--ds-space-5); fill:var(--ds-color-paper); }
.strip.flip { top:auto; bottom:-1px; transform:scaleY(-1); }
.head { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); align-items:end; margin-bottom:var(--ds-space-9); }
.head .k { grid-column:1 / span 2; color:var(--ds-color-blue-pale); align-self:start; padding-top:var(--ds-space-3); }
.head h2 { grid-column:3 / span 6; }
.head p { grid-column:10 / span 3; color:var(--ds-color-blue-pale); font-size:var(--ds-type-note); line-height:1.8; }
.scroll { overflow-x:auto; }
.chart { display:block; width:100%; min-width:760px; height:auto; overflow:visible; font-family:var(--ds-font-mono); }
.g { stroke:var(--ds-color-blue-pale); stroke-opacity:.22; stroke-width:1; }
.tk { stroke:var(--ds-color-blue-pale); stroke-width:1; }
.z { stroke:var(--ds-color-paper); stroke-opacity:.7; stroke-width:1; stroke-dasharray:2 6; }
.ax { fill:var(--ds-color-blue-pale); font-size:12px; letter-spacing:.06em; }
.zn { fill:var(--ds-color-paper); font-family:var(--ds-font-display); font-size:21px; }
.lb { fill:var(--ds-color-paper); font-size:12px; letter-spacing:.06em; }
.sea { fill:var(--ds-color-blue); fill-opacity:.32; }
.curve { fill:none; stroke:var(--ds-color-paper); stroke-width:1.6; }
.draw { transform-box:fill-box; transform-origin:left center; }
.win { fill:none; stroke:var(--ds-color-sensitizer); stroke-width:5; stroke-linecap:round; }
.brk { fill:none; stroke:var(--ds-color-sensitizer); stroke-width:1; }
.wl { fill:var(--ds-color-sensitizer); font-size:14.28px; letter-spacing:.06em; }
.pt { fill:var(--ds-color-prussian); stroke:var(--ds-color-paper); stroke-width:1.6; }
.arm .draw { transform:scaleX(0); }
.arm .win, .arm .sea, .arm .pt, .arm .lb, .arm .brk, .arm .wl, .arm .z, .arm .zn { opacity:0; }
.chart * { transition:opacity var(--ds-duration-wash) var(--ds-easing-fix); }
.chart .draw { transition:transform var(--ds-duration-sun) var(--ds-easing-wash); }
.chart .win { transition-delay:var(--ds-duration-sun); }
.chart .sea { transition-delay:var(--ds-duration-expose); transition-duration:var(--ds-duration-expose); }
.chart .pt, .chart .lb { transition-delay:var(--ds-duration-expose); }
.chart .brk, .chart .wl { transition-delay:var(--ds-duration-sun); }
@media (prefers-reduced-motion:reduce) { .chart * { transition:none !important; } }
@media (max-width:860px) {
 :scope { padding:var(--ds-space-10) var(--ds-space-5); }
 .head { display:block; margin-bottom:var(--ds-space-7); }
 .head > * + * { margin-top:var(--ds-space-5); }
}
`, `${strip(31)}${strip(47, true)}
<div class="wrap" id="chaowei">
<div class="head"><p class="k" ${fade(0)}>02　潮汐</p><h2 class="t-title" ${fade(0)}>一天两次，海把<br>这片礁石交出来</h2><p ${fade(1)}>青屿是半日潮，大潮日潮差四米多。礁石上每一格高度，一天露出水面的钟点都不一样，长的藻也就不一样。</p></div>
<div class="scroll" data-cy-chart>${chart}</div>
</div>`, `(function () {
  var box = document.querySelector('[data-cy-chart]');
  if (!box || document.documentElement.getAttribute('data-render') === 'static' || !('IntersectionObserver' in window)) return;
  box.classList.add('arm');
  new IntersectionObserver(function (entries, io) {
    if (entries[0].isIntersecting) { box.classList.remove('arm'); io.disconnect(); }
  }, { threshold: 0.45 }).observe(box);
})();`);

const ruler = (() => {
  const ticks = [];
  for (let h = 4.6; h >= 0.39; h -= 0.2) {
    const v = Math.round(h * 10) / 10;
    const whole = Number.isInteger(v);
    ticks.push(`<i class="${whole ? 'w' : ''}" style="top:${(((HIGH - v) / (HIGH - LOW)) * 100).toFixed(2)}%">${whole ? `<b>${v} m</b>` : ''}</i>`);
  }
  return `<div class="ruler m" aria-hidden="true">${ticks.join('')}</div>`;
})();

const zoneHead = (n, name, range, hours, title, body) => `<div class="zh"><p class="k" ${fade(0)}>${name}　${range}　每天露出约 ${hours} 小时</p><h3 class="t-head" ${fade(0)}>${title}</h3><p class="zb" ${fade(1)}>${body}</p></div>`;

const poumian = fragment(`
:scope { padding-top:var(--ds-space-10); padding-bottom:0; }
.intro { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); margin-bottom:var(--ds-space-9); }
.intro .k { grid-column:1 / span 2; padding-top:var(--ds-space-3); }
.intro h2 { grid-column:3 / span 7; }
.intro p { grid-column:10 / span 3; align-self:end; font-size:var(--ds-type-note); line-height:1.8; color:var(--ds-color-blue); }
.shore { position:relative; padding-left:var(--ds-space-9); }
.zones { display:grid; grid-template-rows:1.4fr 1.6fr 1.2fr; }
.sea { display:none; position:sticky; top:68vh; height:0; z-index:4; margin:0 calc(50% - 50vw) 0 calc(50% - 50vw - var(--ds-space-9) / 2); pointer-events:none; }
.sea .tint { position:absolute; left:0; right:0; top:0; height:60vh; background:linear-gradient(var(--ds-color-water), var(--ds-color-water)), linear-gradient(to bottom, var(--ds-color-water), transparent 70%); backdrop-filter:blur(.8px); -webkit-backdrop-filter:blur(.8px); }
.sea svg { position:absolute; left:0; top:-7px; width:200%; height:14px; fill:none; stroke:var(--ds-color-blue); stroke-width:1.2; }
.sea svg + svg { stroke:var(--ds-color-blue-pale); top:-3px; }
.sea .tag { position:absolute; right:max(var(--ds-space-5), calc(50vw - 592px)); top:0; transform:translateY(-50%); display:flex; gap:var(--ds-space-4); padding:var(--ds-space-2) var(--ds-space-4); background:var(--ds-color-paper); border:1px solid var(--ds-color-blue); border-radius:var(--ds-radius-tag); color:var(--ds-color-prussian); font-size:var(--ds-type-note); white-space:nowrap; }
.ruler { position:absolute; left:0; top:0; bottom:0; width:var(--ds-space-8); border-left:1px solid var(--ds-color-blue); color:var(--ds-color-blue); }
.ruler i { position:absolute; left:0; width:var(--ds-space-2); border-top:1px solid var(--ds-color-blue); font-style:normal; }
.ruler i.w { width:var(--ds-space-4); }
.ruler b { position:absolute; left:var(--ds-space-5); top:0; transform:translateY(-50%); font-weight:400; white-space:nowrap; }
.zone { position:relative; display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); align-items:start; align-content:start; padding:var(--ds-space-8) 0 var(--ds-space-10); border-top:1px dashed var(--ds-color-blue); }
.z1 { grid-row:1; } .z2 { grid-row:2; } .z3 { grid-row:3; padding-bottom:var(--ds-space-11); }
.zh { display:grid; gap:var(--ds-space-4); align-content:start; }
.zb { max-width:24em; }
.plate { display:grid; gap:var(--ds-space-4); }
.plate img { width:100%; }
.plate figcaption { display:grid; grid-template-columns:auto 1fr; column-gap:var(--ds-space-4); row-gap:0; align-items:baseline; padding-left:var(--ds-space-3); color:var(--ds-color-blue); }
.plate .nm { font-family:var(--ds-font-display); font-size:var(--ds-type-sub); line-height:1.4; color:var(--ds-color-prussian-deep); }
.plate .i { grid-column:2; font-size:var(--ds-type-body); line-height:1.5; }
.plate .m:last-child { grid-column:2; white-space:nowrap; }
.plate .m { letter-spacing:.03em; }
.z1 .zh { grid-column:1 / span 5; grid-row:1; }
.z1 .p-zicai { grid-column:7 / span 6; grid-row:1 / span 2; margin-top:var(--ds-space-7); }
.z1 .p-hutai { grid-column:2 / span 4; grid-row:2; margin-top:var(--ds-space-9); }
.z2 .p-shichun { grid-column:1 / span 7; grid-row:1 / span 2; }
.z2 .zh { grid-column:9 / span 4; grid-row:1; margin-top:var(--ds-space-8); }
.z2 .p-shuweizao { grid-column:9 / span 3; grid-row:2; margin-top:var(--ds-space-8); }
.z3 .zh { grid-column:1 / span 4; grid-row:1; }
.z3 .p-shihuacai { grid-column:5 / span 5; grid-row:1 / span 2; margin-top:var(--ds-space-9); }
.z3 .p-shanhuzao { grid-column:1 / span 3; grid-row:2; margin-top:var(--ds-space-8); }
.z3 .p-qundaicai { grid-column:10 / span 3; grid-row:1 / span 2; margin-top:var(--ds-space-11); }
.live > .sea { display:block; }
@media (max-width:860px) {
 .intro { display:block; } .intro > * + * { margin-top:var(--ds-space-5); }
 .shore { padding-left:var(--ds-space-7); }
 .zones { display:block; }
 .sea { margin:0 calc(var(--ds-space-5) * -1) 0 calc(var(--ds-space-5) * -1 - var(--ds-space-7)); }
 .sea .tag { right:var(--ds-space-3); gap:var(--ds-space-3); font-size:var(--ds-type-caption); }
 .ruler { width:var(--ds-space-6); } .ruler b { display:none; }
 .zone { display:block; padding:var(--ds-space-7) 0 var(--ds-space-8); }
 .zone > * + * { margin-top:var(--ds-space-7); }
 .zone .plate { margin-top:var(--ds-space-7); }
 .zone .p-hutai, .zone .p-shuweizao, .zone .p-shanhuzao { width:72%; }
 .zone .p-qundaicai { width:80%; margin-left:auto; }
}
`, `<div class="wrap" id="poumian">
<div class="intro"><p class="k" ${fade(0)}>03　标本</p><h2 class="t-title" ${fade(0)}>跟着水面往下走</h2><p ${fade(1)}>左边的尺子是潮高。每张晒版挂在它被采到的高度上；水面退到哪里，哪里的藻才露出来。</p></div>
<div class="shore" data-cy-shore>
<div class="sea" aria-hidden="true"><div class="tint"></div>
<svg viewBox="0 0 2400 14" preserveAspectRatio="none"><path d="M0 7${Array.from({ length: 40 }, (_, i) => `q15 ${i % 2 ? 9 : -9} 30 0t30 0`).join('')}"/></svg>
<svg viewBox="0 0 2400 14" preserveAspectRatio="none"><path d="M0 7${Array.from({ length: 30 }, (_, i) => `q20 ${i % 2 ? -7 : 7} 40 0t40 0`).join('')}"/></svg>
<p class="tag m"><span>水面</span><span data-cy-time>05:48</span><span data-cy-level>潮高 4.6 m</span></p></div>
${ruler}
<div class="zones"><section class="zone z1">${zoneHead(1, '高潮带', '潮高 3.2 米以上', HOURS.upper, '最先露出来，<br>也最耐晒', '这一带的藻，一天里大半时间不在水里。坛紫菜薄得只有一层细胞，退潮后干成一张贴在石头上的膜；潮水回来，它又活过来。')}${plate('zicai', 1)}${plate('hutai', 2)}</section>
<section class="zone z2">${plate('shichun', 0)}${zoneHead(2, '中潮带', '潮高 1.6 – 3.2 米', HOURS.mid, '退到一半，<br>礁石绿了', '石莼只有两层细胞厚。铺在纸上，光能透过去一点，所以它在蓝晒里不是一片死白：褶皱叠了几层，就白几分。')}${plate('shuweizao', 2)}</section>
<section class="zone z3">${zoneHead(3, '低潮带', '潮高 1.6 米以下', HOURS.low, '只有大潮日，<br>才走得到这里', '石花菜、珊瑚藻、裙带菜长在最靠海的一线。一个月里只有几天，每天只有正午前后一两个小时，它们才露出水面。馆里最难采的两百多张，都出自这一线。')}${plate('shihuacai', 1)}${plate('shanhuzao', 2)}${plate('qundaicai', 2)}</section></div>
</div></div>`, `(function () {
  var shore = document.querySelector('[data-cy-shore]');
  if (!shore || document.documentElement.getAttribute('data-render') === 'static') return;
  shore.classList.add('live');
  var sea = shore.querySelector('.sea'), time = shore.querySelector('[data-cy-time]'), level = shore.querySelector('[data-cy-level]');
  var queued = false;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function update() {
    queued = false;
    var box = shore.getBoundingClientRect();
    var f = Math.max(0, Math.min(1, (sea.getBoundingClientRect().top - box.top) / box.height));
    var h = ${HIGH} - ${HIGH - LOW} * f;
    var m = ${TIDE[1][0]} + (${TIDE[2][0] - TIDE[1][0]} / Math.PI) * Math.acos(Math.max(-1, Math.min(1, (2 * h - ${HIGH + LOW}) / ${HIGH - LOW})));
    time.textContent = pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60));
    level.textContent = '潮高 ' + h.toFixed(1) + ' m';
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();`);

const STEPS = [
  ['涂', '暗处把感光液刷上棉纸，晾干。这时候它是黄绿色的，见光就开始变。'],
  ['铺', '把藻放回清水里展开，用纸从下面托起来，压一块玻璃。'],
  ['晒', '端到太阳底下。晒到的地方从黄绿变成青灰，八到十五分钟。'],
  ['洗', '清水冲。没晒到的黄绿被冲走，露出纸；晒到的地方转成蓝。'],
  ['晾', '阴干一天，蓝会再深一层。之后一百多年不褪。'],
];

const shaiyin = fragment(`
:scope { padding-top:var(--ds-space-11); padding-bottom:var(--ds-space-11); }
.head { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); margin-bottom:var(--ds-space-9); }
.head .k { grid-column:1 / span 2; padding-top:var(--ds-space-3); }
.head h2 { grid-column:3 / span 8; }
.steps { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); column-gap:var(--ds-space-5); align-items:start; }
.steps li { display:grid; gap:var(--ds-space-3); }
.steps li:nth-child(2) { margin-top:var(--ds-space-6); } .steps li:nth-child(3) { margin-top:var(--ds-space-8); } .steps li:nth-child(4) { margin-top:var(--ds-space-9); } .steps li:nth-child(5) { margin-top:var(--ds-space-10); }
.steps img { width:100%; margin-bottom:var(--ds-space-3); }
.steps h3 { display:flex; align-items:baseline; gap:var(--ds-space-3); font-size:var(--ds-type-head); line-height:1.2; }
.steps h3 span { color:var(--ds-color-blue); }
.steps p { font-size:var(--ds-type-note); line-height:1.8; max-width:15em; }
@media (max-width:860px) {
 .head { display:block; margin-bottom:var(--ds-space-7); } .head > * + * { margin-top:var(--ds-space-5); }
 .steps { grid-template-columns:1fr 1fr; row-gap:var(--ds-space-7); }
 .steps li:nth-child(n) { margin-top:0; } .steps li:nth-child(even) { margin-top:var(--ds-space-8); }
}
`, `<div class="wrap" id="shaiyin">
<div class="head"><p class="k" ${fade(0)}>04　晒印</p><h2 class="t-title" ${fade(0)}>回到站里，<br>一张纸要走五步</h2></div>
<ol class="steps" data-ds-stagger="plate">${STEPS.map(([name, note], i) => `<li ${develop(i)}><img src="images/step-${i + 1}.webp" alt="第 ${i + 1} 步「${name}」时纸的样子"><h3><span class="m">0${i + 1}</span>${name}</h3><p>${note}</p></li>`).join('')}</ol>
</div>`);

const shuzi = fragment(`
:scope { padding-top:var(--ds-space-10); padding-bottom:var(--ds-space-9); }
.grid { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); row-gap:var(--ds-space-10); align-items:end; }
.big { grid-column:1 / span 7; }
.big b { display:block; font-family:var(--ds-font-display); font-weight:400; font-size:var(--ds-type-colossal); line-height:.9; letter-spacing:-.03em; font-variant-numeric:lining-nums; color:var(--ds-color-prussian); }
.big span { display:block; margin-top:var(--ds-space-5); font-size:var(--ds-type-lead); }
.rest { grid-column:9 / span 4; display:grid; }
.rest li { display:flex; justify-content:space-between; align-items:baseline; gap:var(--ds-space-4); padding:var(--ds-space-4) 0; border-top:1px solid var(--ds-color-blue-mist); }
.rest b { font-family:var(--ds-font-display); font-weight:400; font-size:var(--ds-type-head); line-height:1.1; font-variant-numeric:lining-nums; }
.rest span { font-size:var(--ds-type-note); color:var(--ds-color-blue); }
blockquote { grid-column:3 / span 9; }
blockquote p { font-family:var(--ds-font-display); font-size:var(--ds-type-title); line-height:1.4; text-wrap:balance; }
blockquote footer { margin-top:var(--ds-space-6); font-size:var(--ds-type-note); color:var(--ds-color-blue); }
.rule { grid-column:1 / -1; height:1px; background:var(--ds-color-blue); transform-origin:left; }
@media (max-width:860px) {
 .grid { display:block; } .grid > * + * { margin-top:var(--ds-space-8); }
 .big b { font-size:var(--ds-type-display); }
 blockquote p { font-size:var(--ds-type-sub); line-height:1.6; }
}
`, `<div class="wrap grid">
<p class="big" ${fade(0)}><b>1,204</b><span>张晒版，收在青屿海洋站的标本馆里</span></p>
<ul class="rest" ${fade(1)}><li><b>163</b><span>种潮间带藻类</span></li><li><b>11</b><span>年，从 2015 年的第一张开始</span></li><li><b>0</b><span>张底片，每一张都是孤本</span></li></ul>
<span class="rule" aria-hidden="true" data-ds-enter="draw-x" data-ds-step="expose" data-ds-ease="wash"></span>
<blockquote ${fade(0, 'wash')}><p>相机拍下的是它的样子。<br>蓝晒留下的，是它本人挡住的那片光。</p><footer class="m">林见潮　青屿海洋站标本管理员</footer></blockquote>
</div>`);

const yaoqing = fragment(`
:scope { padding-top:var(--ds-space-10); padding-bottom:var(--ds-space-11); }
.grid { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); align-items:center; }
.hand { grid-column:1 / span 6; position:relative; aspect-ratio:620 / 760; touch-action:pan-y; cursor:crosshair; }
.hand img, .hand canvas { position:absolute; inset:0; width:100%; height:100%; }
.hand canvas { display:none; }
.live canvas { display:block; } .live img { visibility:hidden; }
.state { grid-column:1 / span 6; display:flex; justify-content:space-between; gap:var(--ds-space-4); margin-top:var(--ds-space-4); padding:0 var(--ds-space-4); font-size:var(--ds-type-note); color:var(--ds-color-blue); }
.state button { all:unset; cursor:pointer; border-bottom:1px solid currentColor; color:var(--ds-color-prussian-deep); }
.say { grid-column:8 / span 5; grid-row:1 / span 2; display:grid; gap:var(--ds-space-6); justify-items:start; }
.say .how { font-size:var(--ds-type-lead); line-height:1.8; }
.say .when { display:grid; gap:var(--ds-space-2); padding:var(--ds-space-5) 0; border-top:1px solid var(--ds-color-blue-mist); border-bottom:1px solid var(--ds-color-blue-mist); width:100%; }
.say .when b { font-family:var(--ds-font-display); font-weight:400; font-size:var(--ds-type-head); line-height:1.2; font-variant-numeric:lining-nums; }
.say .note { font-size:var(--ds-type-note); color:var(--ds-color-blue); }
@media (max-width:860px) {
 .grid { display:block; }
 .state { padding:0; }
 .say { margin-top:var(--ds-space-8); }
 .say .how { font-size:var(--ds-type-body); }
}
`, `<div class="wrap grid" id="yaoqing">
<div class="hand" data-cy-hand ${develop(0)}><img src="images/blank.webp" alt="一张刷好感光液、还没有晒的纸，黄绿色"><canvas aria-label="可以用光标或手指挡光的感光纸"></canvas></div>
<p class="state m"><span data-cy-state>未曝光 · 感光液已干</span><button type="button" data-cy-go>不挡，直接晒</button></p>
<div class="say">
<p class="k" ${fade(0)}>05　大潮日</p>
<h2 class="t-title" ${fade(0)}>这一张，<br>还没有晒</h2>
<p class="how" ${fade(1)}>把光标或手指放到这张纸上，停一会儿。你挡住的地方会留白，其余的交给太阳。</p>
<div class="when" ${fade(2)}><b>2027 年 5 月 8 日</b><span>农历四月初三，大潮。低潮在正午 12:02，潮高 0.4 米。上午九点半跟着潮水下礁，正午就在礁石上晒。</span></div>
<a class="btn" href="#yaoqing" ${fade(3)}>预约 5 月 8 日大潮<i>→</i></a>
<p class="note m" ${fade(3)}>每场 24 人 · 纸和药水站里备好 · 雨天顺延一日</p>
</div>
</div>`, `(function () {
  var root = document.querySelector('[data-cy-hand]');
  if (!root || document.documentElement.getAttribute('data-render') === 'static' || !window.CySheet) return;
  var canvas = root.querySelector('canvas');
  var label = document.querySelector('[data-cy-state]');
  var go = document.querySelector('[data-cy-go]');
  var sheet = window.CySheet.create(canvas, { colors: ${JSON.stringify(COLORS)}, seed: 23 });
  if (!sheet) return;
  root.classList.add('live');
  var GW = 96, GH = 118, dose = new Float32Array(GW * GH);
  var SUN = ${ms('sun') * 2}, WASH = ${ms('expose')};
  var phase = 'idle', pointer = null, total = 0, last = 0, raf = 0, washing = null, t0 = performance.now();
  function paint() { canvas.style.display = 'block'; sheet.resize(); sheet.draw(); }
  function reset() {
    dose.fill(0); total = 0; phase = 'idle'; if (washing) washing.cancel();
    sheet.lightData(dose, GW, GH); sheet.state.expose = 1; sheet.state.wash = -0.4; sheet.state.wet = 0;
    label.textContent = '未曝光 · 感光液已干'; go.textContent = '不挡，直接晒'; paint();
  }
  function start() { if (phase !== 'idle') return; phase = 'sun'; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame(now) {
    var dt = Math.min(64, now - last); last = now;
    sheet.state.time = (now - t0) / 1000;
    if (phase === 'sun') {
      var step = dt / SUN, r = 0.13;
      for (var y = 0; y < GH; y += 1) for (var x = 0; x < GW; x += 1) {
        var shade = 0;
        if (pointer) {
          var dx = (x + 0.5) / GW - pointer.x, dy = ((y + 0.5) / GH - pointer.y) * (GH / GW);
          var d = Math.sqrt(dx * dx + dy * dy) / r;
          shade = d >= 1 ? 0 : 1 - d * d * (3 - 2 * d);
        }
        dose[y * GW + x] += step * (1 - shade);
      }
      total += step;
      sheet.lightData(dose, GW, GH);
      label.textContent = '曝光中 ' + Math.min(100, Math.round(total * 100)) + '% · 挡住的地方会留白';
      if (total >= 1) {
        phase = 'wash';
        washing = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: WASH, easing: '${bezier('wash')}', fill: 'both' });
        label.textContent = '水洗';
      }
    } else if (phase === 'wash') {
      var w = washing.effect.getComputedTiming().progress;
      if (w == null) w = 1;
      sheet.state.wash = -0.16 + w * 1.6; sheet.state.wet = 1 - w;
      if (w >= 1) { phase = 'done'; sheet.state.wash = 1.5; sheet.state.wet = 0; label.textContent = '晒好了 · 这是你的影子'; go.textContent = '再来一张'; }
    }
    sheet.draw();
    if (phase === 'sun' || phase === 'wash') raf = requestAnimationFrame(frame);
  }
  function at(event) { var b = canvas.getBoundingClientRect(); pointer = { x: (event.clientX - b.left) / b.width, y: (event.clientY - b.top) / b.height }; start(); }
  canvas.addEventListener('pointermove', at);
  canvas.addEventListener('pointerdown', at);
  canvas.addEventListener('pointerleave', function () { pointer = null; });
  canvas.addEventListener('pointercancel', function () { pointer = null; });
  go.addEventListener('click', function () { if (phase === 'done') reset(); else start(); });
  new ResizeObserver(paint).observe(root);
  reset();
})();`);

const jiaozhu = fragment(`
:scope { padding-top:var(--ds-space-8); padding-bottom:var(--ds-space-8); background:var(--ds-color-paper-stain); }
.grid { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--ds-space-5); row-gap:var(--ds-space-8); align-items:start; }
.id { grid-column:1 / span 5; display:grid; gap:var(--ds-space-3); }
.brand { font-family:var(--ds-font-display); font-size:var(--ds-type-head); line-height:1.2; }
.sci { font-size:var(--ds-type-body); color:var(--ds-color-blue); }
.tide { grid-column:7 / span 3; grid-row:1; display:grid; gap:var(--ds-space-1); font-size:var(--ds-type-note); }
.tide li { display:flex; justify-content:space-between; gap:var(--ds-space-4); }
.tide li:first-child { color:var(--ds-color-blue); margin-bottom:var(--ds-space-2); }
.links { grid-column:11 / span 2; grid-row:1; display:grid; gap:var(--ds-space-1); font-size:var(--ds-type-note); }
.links a { text-decoration:none; }
.links a:hover { text-decoration:underline; text-underline-offset:.4em; text-decoration-thickness:1px; }
.legal { grid-column:1 / -1; padding-top:var(--ds-space-5); border-top:1px solid var(--ds-color-blue-mist); font-size:var(--ds-type-caption); color:var(--ds-color-blue); }
@media (max-width:860px) { .grid { display:block; } .grid > * + * { margin-top:var(--ds-space-7); } }
`, `<div class="wrap grid">
<div class="id"><p class="brand">青屿海洋站<br>潮间带标本馆</p><p class="sci i">Qingyu Intertidal Herbarium</p></div>
<ul class="tide m"><li><span>2027.05.08 潮汐</span><span>青屿</span></li>${TIDE.slice(1, 4).map(([m, h], i) => `<li><span>${clock(m)} ${i === 1 ? '低潮' : '高潮'}</span><span>${h.toFixed(1)} m</span></li>`).join('')}</ul>
<nav class="links m"><a href="#chaowei">潮汐</a><a href="#poumian">标本</a><a href="#shaiyin">晒印</a><a href="#yaoqing">大潮日</a></nav>
<p class="legal m">青屿海洋站、文中人物、标本编号和潮汐数据均为虚构，用于展示蓝晒体系。海藻影印由生图模型绘制后，经本体系的感光着色器重新曝光、水洗。</p>
</div>`);

export const FRAGMENTS = { 'kaipian.html': kaipian, 'yuanqi.html': yuanqi, 'chaowei.html': chaowei, 'poumian.html': poumian, 'shaiyin.html': shaiyin, 'shuzi.html': shuzi, 'yaoqing.html': yaoqing, 'jiaozhu.html': jiaozhu };

export const IMAGE_BRIEFS = {
  hero: { brief: '首屏的整张晒版：普鲁士蓝的刷痕纸面，右侧一枝铜藻的白色影印。', alt: '铜藻的蓝晒影印' },
  'hero-tall': { brief: '首屏晒版的竖幅版本，供手机宽度使用。', alt: '铜藻的蓝晒影印' },
  blank: { brief: '一张刷好感光液、尚未曝光的黄绿色纸，四周是刷痕。', alt: '还没有晒的感光纸' },
  ...Object.fromEntries(Object.entries(PLATES).map(([id, p]) => [`plate-${id}`, { brief: `${p.name}（${p.latin}）的蓝晒影印，原大，带刷痕边。`, alt: p.alt }])),
  ...Object.fromEntries(STEPS.map(([name], i) => [`step-${i + 1}`, { brief: `晒印第 ${i + 1} 步「${name}」时纸面的状态。`, alt: `第 ${i + 1} 步「${name}」` }])),
};

export const WORK = {
  system: 'cyanotype',
  carrier: 'web',
  concept: '这一页是一次退潮：首屏一张感光纸当场晒成蓝，往下读就是水面往下退，七张晒版挂在各自被采到的潮高上从水里露出来，最后一张纸留着没晒，等读者自己把光挡住。',
  images: IMAGE_BRIEFS,
  sequence: [
    ['kaipian', '首屏与第一处高光：一张感光纸实时曝光、水洗，标题随水线由墨色翻成纸白。'],
    ['yuanqi', '安静的阅读段：为什么不拍照，而让海藻自己挡住光。'],
    ['chaowei', '蓝图式的潮位曲线：三个潮带和下礁的三个小时标在同一条线上。'],
    ['poumian', '作品概念的主体：一把潮高尺贯穿全段，晒版挂在采集高度上，吸附的水面随滚动下退，内容从水里露出来。'],
    ['shaiyin', '晒印五步：同一张纸的五种化学状态。'],
    ['shuzi', '标本馆的数字和标本管理员的一句话。'],
    ['yaoqing', '第二处高光：一张没晒的纸，读者用光标或手指挡光，当场晒出自己的影子，再收到大潮日的邀请。'],
    ['jiaozhu', '页脚：当天的潮汐表、导航和虚构声明。'],
  ].map(([name, serves]) => ({ custom: { file: `fragments/${name}.html` }, serves })),
};
