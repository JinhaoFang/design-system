/*
 * Five monochrome blueprint partner marks for the shared test content (images/mark-*.svg, 640x200, transparent ground):
 * crisp Prussian blue engineering linework paired with outlined Zhuque Fangsong typography, obeying cyanotype's "paper, tags and hairlines" form rule.
 *   mark-beizhu-univ   北渚大学天文系: concentric celestial meridian rings with calibration crosshairs.
 *   mark-xingye-optics 星野光学仪器: biconvex optical lens element with three collimated ray lines.
 *   mark-luxi-town     鹿溪镇人民政府: square blueprint frame holding mountain ridges over three stream lines.
 *   mark-wandu-society 晚渡业余天文协会: quiet ferry silhouette beneath a four-point navigation star.
 *   mark-jiahe-school  嘉禾中学天文社: slender grain-and-star meridian stem enclosed in a hexagonal aperture.
 * marks(colors) -> { id: svg string }; colors maps token names to hex.
 */
import { textPath } from '../lib/glyphs.mjs';

const W = 640;
const H = 200;
const file = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>\n`;

export function marks(c) {
  const deep = c.deep;
  const ink = c.prussian;
  const mid = c.blue;
  const name = (text) => textPath(text, { font: 'fangsong400', size: 42, x: 184, y: 116, track: 0.04, fill: deep }).svg;
  const rule = `<line x1="154" y1="54" x2="154" y2="146" stroke="${mid}" stroke-width="1.5" stroke-dasharray="3 5"/>`;

  return {
    'mark-beizhu-univ': file(
      `<circle cx="88" cy="100" r="46" fill="none" stroke="${ink}" stroke-width="2.5"/>` +
      `<circle cx="88" cy="100" r="24" fill="none" stroke="${mid}" stroke-width="1.6"/>` +
      `<ellipse cx="88" cy="100" rx="46" ry="18" fill="none" stroke="${mid}" stroke-width="1.4" stroke-dasharray="4 4"/>` +
      `<line x1="88" y1="38" x2="88" y2="162" stroke="${ink}" stroke-width="1.6"/>` +
      `<line x1="28" y1="100" x2="148" y2="100" stroke="${ink}" stroke-width="1.6"/>` +
      `<circle cx="88" cy="100" r="4.5" fill="${deep}"/>` +
      `${rule}${name('北渚大学天文系')}`,
    ),
    'mark-xingye-optics': file(
      `<path d="M84 44 C62 72 62 128 84 156 C106 128 106 72 84 44 Z" fill="none" stroke="${ink}" stroke-width="2.5"/>` +
      `<line x1="30" y1="74" x2="140" y2="100" stroke="${mid}" stroke-width="1.6"/>` +
      `<line x1="30" y1="100" x2="142" y2="100" stroke="${ink}" stroke-width="1.8" stroke-dasharray="5 4"/>` +
      `<line x1="30" y1="126" x2="140" y2="100" stroke="${mid}" stroke-width="1.6"/>` +
      `<circle cx="140" cy="100" r="4.5" fill="${deep}"/>` +
      `${rule}${name('星野光学仪器')}`,
    ),
    'mark-luxi-town': file(
      `<rect x="40" y="52" width="96" height="96" rx="2" fill="none" stroke="${ink}" stroke-width="2.5"/>` +
      `<rect x="47" y="59" width="82" height="82" fill="none" stroke="${mid}" stroke-width="1.2"/>` +
      `<path d="M52 108 L74 74 L92 98 L106 82 L124 108" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="miter"/>` +
      `<line x1="54" y1="118" x2="122" y2="118" stroke="${mid}" stroke-width="1.6"/>` +
      `<line x1="60" y1="126" x2="116" y2="126" stroke="${mid}" stroke-width="1.6"/>` +
      `<line x1="68" y1="134" x2="108" y2="134" stroke="${ink}" stroke-width="1.6"/>` +
      `${rule}${name('鹿溪镇人民政府')}`,
    ),
    'mark-wandu-society': file(
      `<path d="M40 124 H136 L122 142 H54 Z" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="miter"/>` +
      `<line x1="34" y1="148" x2="142" y2="148" stroke="${mid}" stroke-width="1.6" stroke-dasharray="6 4"/>` +
      `<path d="M88 52 L93 74 L115 79 L93 84 L88 106 L83 84 L61 79 L83 74 Z" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="miter"/>` +
      `<circle cx="54" cy="64" r="3" fill="${mid}"/>` +
      `<circle cx="122" cy="68" r="2.5" fill="${mid}"/>` +
      `${rule}${name('晚渡业余天文协会')}`,
    ),
    'mark-jiahe-school': file(
      `<polygon points="88,46 132,72 132,128 88,154 44,128 44,72" fill="none" stroke="${ink}" stroke-width="2.4"/>` +
      `<line x1="88" y1="62" x2="88" y2="138" stroke="${ink}" stroke-width="2"/>` +
      `<line x1="88" y1="84" x2="68" y2="72" stroke="${mid}" stroke-width="1.8"/>` +
      `<line x1="88" y1="84" x2="108" y2="72" stroke="${mid}" stroke-width="1.8"/>` +
      `<line x1="88" y1="104" x2="66" y2="92" stroke="${mid}" stroke-width="1.8"/>` +
      `<line x1="88" y1="104" x2="110" y2="92" stroke="${mid}" stroke-width="1.8"/>` +
      `<line x1="88" y1="124" x2="70" y2="114" stroke="${mid}" stroke-width="1.8"/>` +
      `<line x1="88" y1="124" x2="106" y2="114" stroke="${mid}" stroke-width="1.8"/>` +
      `<circle cx="88" cy="62" r="4" fill="${deep}"/>` +
      `${rule}${name('嘉禾中学天文社')}`,
    ),
  };
}
