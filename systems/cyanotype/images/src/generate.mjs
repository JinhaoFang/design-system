/*
 * Calls the requester's image model for one prompt file and saves the raw picture (方案 5.4 生图方式). Run from the repository root:
 *   node systems/cyanotype/images/src/generate.mjs <prompts/名字.txt> <输出.png>
 * Reads openai_url, openai_apikey and image_model from the git-ignored .env in the repository root (key = "value" lines); nothing secret lives in this file.
 * The first line of a prompt file is "#size WxH"; the rest is the prompt, followed by the shared style paragraph prompts/_style.txt. Raw pictures are not committed; finish.mjs turns them into images/*.webp.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';

const [promptFile, out] = process.argv.slice(2);
if (!promptFile || !out) {
  console.error('用法：node systems/cyanotype/images/src/generate.mjs <提示词.txt> <输出.png>');
  process.exit(2);
}
const env = Object.fromEntries(readFileSync(resolve('.env'), 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => {
  const i = l.indexOf('=');
  return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, '')];
}));
const text = readFileSync(resolve(promptFile), 'utf8');
const size = /^#size\s+(\S+)/.exec(text)?.[1] ?? '1024x1536';
const style = text.includes('#nostyle') ? '' : readFileSync(join(dirname(resolve(promptFile)), '_style.txt'), 'utf8');
const prompt = `${text.replace(/^#.*\n/gm, '').trim()}\n\n${style.trim()}`;
let lastError;
for (let attempt = 0; attempt < 3; attempt += 1) {
  try {
    const response = await fetch(`${env.openai_url.replace(/\/$/, '')}/images/generations`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.openai_apikey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.image_model, prompt, size, quality: 'high', n: 1 }),
      signal: AbortSignal.timeout(420000),
    });
    const json = await response.json();
    const item = json.data?.[0];
    if (!item) throw new Error(JSON.stringify(json).slice(0, 300));
    const buffer = item.b64_json ? Buffer.from(item.b64_json, 'base64') : Buffer.from(await (await fetch(item.url)).arrayBuffer());
    writeFileSync(resolve(out), buffer);
    console.log(out);
    process.exit(0);
  } catch (error) {
    lastError = error;
  }
}
console.error(`生图失败：${lastError?.message}`);
process.exit(1);
