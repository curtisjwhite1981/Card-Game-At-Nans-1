import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
test('all initial HTML assets and service-worker cache entries ship with the app', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)].map(m => m[1]);
  const sw = await readFile(new URL('sw.js', root), 'utf8');
  const files = sw.match(/const FILES = \[([^\]]+)\]/)[1];
  for (const m of files.matchAll(/'(\.\/[^']*)'/g)) if (m[1] !== './') paths.push(m[1]);
  for (const path of paths) await access(new URL(path, root));
});
test('home-screen PNG icons have their declared dimensions', async () => {
  for (const size of [192,512]) {
    const png = await readFile(new URL(`public/icon-${size}.png`, root));
    assert.equal(png.readUInt32BE(16), size); assert.equal(png.readUInt32BE(20), size);
  }
});
test('bundled rules retain all 83 numbered entries and confirmed 40-card update', async () => {
  const rules = JSON.parse(await readFile(new URL('public/rules.json', root), 'utf8'));
  assert.equal(rules.sections.reduce((n,s) => n+s.rules.length, 0),83);
  assert.ok(rules.sections.flatMap(s=>s.rules).some(t=>t.startsWith('Deck and score: Use 40 cards')));
});
