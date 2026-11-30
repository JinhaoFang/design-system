/*
 * Finishing step for the cyanotype pictures: turns raw generated photograms into (1) light maps and (2) baked prints. Run from the repository root:
 *   node systems/cyanotype/images/src/finish.mjs <原图目录> [标识...]
 * A light map (images/<id>-light.webp, grey) stores how much sun reached the paper: the raw picture's red channel is levelled between its blue ground (median of the border ring, plus three sigma of ground noise) and its whitest tissue, then inverted.
 * A baked print (images/<id>.webp, transparent ground) is that light map exposed and washed by the same shader the page runs live (lib/sheet-runtime.js), so stills and motion share one chemistry, one palette (system.tokens.json) and one kind of brush edge.
 * JOBS lists every output: { id, raw, size [w, h] CSS px (baked at 2x), region [x, y, w, h] of the sheet the specimen may occupy, seed, state { expose, wash, wet }, lay (draw the specimen itself lying on the coat, for the "arrange" step), keepLight }.
 * Rendering happens in headless Chromium through Playwright (already a repository dependency). Deterministic for a given raw picture.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const at = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const tokens = JSON.parse(readFileSync(at('../../system.tokens.json'), 'utf8'));
const hex = (name) => tokens.color[name].$value.hex;
export const COLORS = { paper: hex('paper'), sensitizer: hex('sensitizer'), sensitizerDeep: hex('sensitizer-deep'), slate: hex('slate'), bluePale: hex('blue-pale'), blue: hex('blue'), prussian: hex('prussian'), deep: hex('prussian-deep') };
const DONE = { expose: 1, wash: 1.5, wet: 0 };
const plate = (id, size, seed, region = [0.08, 0.07, 0.84, 0.86]) => ({ id: `plate-${id}`, raw: id, size, region, seed, state: DONE });
const step = (n, state, extra = {}) => ({ id: `step-${n}`, raw: n === 1 ? null : 'shanhuzao', size: [300, 360], region: [0.1, 0.1, 0.8, 0.8], seed: 40 + n, state, pad: [20, 10], ...extra });

export const JOBS = [
  { id: 'hero', raw: 'hero-tongzao', size: [1400, 860], region: [0.42, 0.04, 0.57, 0.8], seed: 7, state: DONE, pad: [34, 16], keepLight: true },
  { id: 'hero-tall', raw: 'hero-tongzao', size: [350, 700], region: [-0.06, 0.03, 1.12, 0.46], seed: 7, state: DONE, pad: [16, 10] },
  plate('zicai', [560, 600], 11),
  plate('hutai', [440, 520], 12),
  plate('shichun', [680, 520], 13),
  plate('shuweizao', [400, 560], 14),
  plate('shihuacai', [640, 640], 15),
  plate('shanhuzao', [420, 440], 16),
  plate('qundaicai', [440, 640], 17),
  step(1, { expose: 0, wash: -0.4, wet: 0 }),
  step(2, { expose: 0, wash: -0.4, wet: 0 }, { lay: true }),
  step(3, { expose: 1, wash: -0.4, wet: 0 }),
  step(4, { expose: 1, wash: 0.52, wet: 1 }),
  step(5, DONE),
  { id: 'blank', raw: null, size: [620, 760], region: [0, 0, 1, 1], seed: 23, state: { expose: 0, wash: -0.4, wet: 0 }, pad: [30, 14] },
  { id: 'dome-night', raw: 'dome-night', size: [720, 480], region: [0.06, 0.07, 0.88, 0.86], seed: 31, state: DONE, pad: [26, 12] },
  { id: 'primary-mirror', raw: 'primary-mirror', size: [720, 480], region: [0.06, 0.07, 0.88, 0.86], seed: 32, state: DONE, pad: [26, 12] },
  { id: 'summit-road', raw: 'summit-road', size: [720, 480], region: [0.06, 0.07, 0.88, 0.86], seed: 33, state: DONE, pad: [26, 12] },
  { id: 'eyepiece-night', raw: 'eyepiece-night', size: [720, 480], region: [0.06, 0.07, 0.88, 0.86], seed: 34, state: DONE, pad: [26, 12] },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [rawDir, ...only] = process.argv.slice(2);
  if (!rawDir) {
    console.error('用法：node systems/cyanotype/images/src/finish.mjs <原图目录> [标识...]');
    process.exit(2);
  }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.addScriptTag({ content: readFileSync(at('lib/sheet-runtime.js'), 'utf8') });
  for (const job of JOBS) {
    if (only.length && !only.includes(job.id)) continue;
    const dataUrl = job.raw ? `data:image/png;base64,${readFileSync(resolve(rawDir, `${job.raw}.png`)).toString('base64')}` : null;
    const result = await page.evaluate(async ({ job, dataUrl, colors }) => {
      let light = null;
      let aspect = 1;
      if (dataUrl) {
        const img = new Image();
        img.src = dataUrl;
        await img.decode();
        const scale = Math.min(1, 1500 / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        aspect = w / h;
        light = document.createElement('canvas');
        light.width = w;
        light.height = h;
        const ctx = light.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h);
        const px = data.data;
        const ring = [];
        const all = [];
        const band = Math.round(Math.min(w, h) * 0.03);
        for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
          const r = px[(y * w + x) * 4];
          all.push(r);
          if (x < band || y < band || x >= w - band || y >= h - band) ring.push(r);
        }
        ring.sort((a, b) => a - b);
        all.sort((a, b) => a - b);
        const ground = ring[ring.length >> 1];
        const sigma = Math.sqrt(ring.reduce((sum, v) => sum + (v - ground) ** 2, 0) / ring.length);
        const lo = ground + Math.max(6, sigma * 3);
        const hi = all[Math.floor(all.length * 0.997)];
        for (let i = 0; i < px.length; i += 4) {
          const s = Math.pow(Math.max(0, Math.min(1, (px[i] - lo) / (hi - lo))), 0.8);
          const v = Math.round((1 - s) * 255);
          px[i] = v;
          px[i + 1] = v;
          px[i + 2] = v;
          px[i + 3] = 255;
        }
        ctx.putImageData(data, 0, 0);
      }
      const [W, H] = job.size;
      const canvas = document.createElement('canvas');
      canvas.style.cssText = `width:${W}px;height:${H}px;position:fixed;left:0;top:0`;
      document.body.append(canvas);
      const sheet = window.CySheet.create(canvas, { colors, seed: job.seed, pad: job.pad ?? [26, 12], preserve: true, width: W, height: H });
      if (!sheet) return { error: 'WebGL 不可用' };
      const [rx, ry, rw, rh] = job.region;
      const boxAspect = (rw * W) / (rh * H);
      const fw = aspect > boxAspect ? rw : (rh * H * aspect) / W;
      const fh = aspect > boxAspect ? (rw * W) / aspect / H : rh;
      const rect = [rx + (rw - fw) / 2, ry + (rh - fh) / 2, fw, fh];
      if (light && !job.lay) sheet.light(light, rect);
      Object.assign(sheet.state, job.state, { time: 3.1 });
      sheet.draw();
      let out = canvas;
      if (job.lay) {
        out = document.createElement('canvas');
        out.width = canvas.width;
        out.height = canvas.height;
        const ctx = out.getContext('2d');
        ctx.drawImage(canvas, 0, 0);
        const body = document.createElement('canvas');
        body.width = light.width;
        body.height = light.height;
        const bctx = body.getContext('2d');
        const src = light.getContext('2d').getImageData(0, 0, light.width, light.height);
        const dst = bctx.createImageData(light.width, light.height);
        for (let i = 0; i < src.data.length; i += 4) {
          const s = 1 - src.data[i] / 255;
          dst.data[i] = 96 - 40 * s;
          dst.data[i + 1] = 62 - 26 * s;
          dst.data[i + 2] = 58 - 20 * s;
          dst.data[i + 3] = Math.round(255 * Math.min(1, s * 1.5));
        }
        bctx.putImageData(dst, 0, 0);
        ctx.drawImage(body, rect[0] * out.width, rect[1] * out.height, rect[2] * out.width, rect[3] * out.height);
      }
      const print = out.toDataURL('image/webp', 0.9);
      canvas.remove();
      return { print, light: light && job.keepLight ? light.toDataURL('image/webp', 0.9) : null, rect, aspect };
    }, { job, dataUrl, colors: COLORS });
    if (result.error) throw new Error(result.error);
    writeFileSync(at(`../${job.id}.webp`), Buffer.from(result.print.split(',')[1], 'base64'));
    if (result.light) writeFileSync(at(`../${job.id}-light.webp`), Buffer.from(result.light.split(',')[1], 'base64'));
    console.log(job.id, result.rect.map((v) => v.toFixed(3)).join(','), result.aspect.toFixed(3));
  }
  await browser.close();
}
