import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GAMES} from '../src/catalog.js';
globalThis.localStorage={getItem:()=>null};
const bundled=JSON.parse(await readFile(new URL('../public/game-rules.json',import.meta.url),'utf8'));
globalThis.fetch=async()=>({ok:true,json:async()=>bundled});
const {familyPage}=await import('../src/game-pages.js');
test('five added games render score forms, full references and escaped local notes',async()=>{
 for(const game of GAMES.filter(g=>g.id!=='auction-120s')) {
  const html=await familyPage(game,'<img onerror="bad">');
  assert.ok(game.available);assert.match(html,/id="family-score-form"/);assert.match(html,/class="rule-text"/);assert.ok(bundled[game.id].text.length>1000);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img onerror/);assert.doesNotMatch(html,/House rules needed/);
 }
});
