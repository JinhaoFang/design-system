/*
 * Entry point: regenerates the code-written parts of the cyanotype system. Run from the repository root:
 *   node systems/cyanotype/images/src/build.mjs
 * Writes the showcase「潮间带标本馆」(works/web.json and works/fragments/*.html from works/qingyu.mjs) and the five monochrome blueprint partner marks for the shared test content (images/mark-*.svg from art/marks.mjs).
 * All outputs are deterministic build products overwritten on every run. Raster cyanotype plates are produced separately by generate.mjs + finish.mjs.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { marks } from './art/marks.mjs';
import { COLORS } from './finish.mjs';
import { FRAGMENTS, WORK } from './works/qingyu.mjs';

const at = (rel) => fileURLToPath(new URL(rel, import.meta.url));

export function buildAll() {
  const written = [];
  mkdirSync(at('../../works/fragments/'), { recursive: true });
  for (const [name, text] of Object.entries(FRAGMENTS)) {
    writeFileSync(at(`../../works/fragments/${name}`), text);
    written.push(`works/fragments/${name}`);
  }
  writeFileSync(at('../../works/web.json'), `${JSON.stringify(WORK, null, 2)}\n`);
  written.push('works/web.json');
  mkdirSync(at('../../images/'), { recursive: true });
  for (const [id, svg] of Object.entries(marks(COLORS))) {
    writeFileSync(at(`../../images/${id}.svg`), svg);
    written.push(`images/${id}.svg`);
  }
  return written;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(buildAll().join('\n'));
