import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, trumpOrder, plainOrder, legalCards, winningCard, settleDeal } from '../src/auction.js';
import { GAMES, APP_NAME } from '../src/catalog.js';
const c = id => ({ id, rank: id.slice(0, -1), suit: id.at(-1) });
test('40 cards, ten per suit, with all twelve old cards absent', () => {
  const deck = makeDeck();
  assert.equal(deck.length, 40); assert.equal(new Set(deck.map(c => c.id)).size, 40);
  for (const s of ['S', 'H', 'D', 'C']) assert.equal(deck.filter(c => c.suit === s).length, 10);
  for (const id of ['2H','3H','4H','2D','3D','4D','8S','9S','10S','8C','9C','10C']) assert.ok(!deck.some(c => c.id === id));
});
test('trump orders contain only retained cards and always put AH third', () => {
  const deck = new Set(makeDeck().map(c => c.id));
  for (const suit of ['S','H','D','C']) {
    const order = trumpOrder(suit); assert.equal(order.length, suit === 'H' ? 10 : 11);
    assert.equal(order[2], 'AH'); assert.equal(new Set(order).size, order.length);
    assert.ok(order.every(c => deck.has(c)));
  }
  assert.deepEqual(trumpOrder('S').slice(0,5), ['5S','JS','AH','AS','KS']);
});
test('plain aces have both specified rankings; AH never appears in plain hearts', () => {
  assert.equal(plainOrder('D')[0], 'AD'); assert.equal(plainOrder('D', false).at(-1), 'AD');
  assert.equal(plainOrder('S', false)[3], 'AS'); assert.ok(!plainOrder('H').includes('AH'));
});
test('top trumps may renege against lower lead only; ordinary trump forces following', () => {
  assert.deepEqual(legalCards(['JS','KC'].map(c), c('7S'), 'S').map(c => c.id), ['JS','KC']);
  assert.deepEqual(legalCards(['JS','KC'].map(c), c('5S'), 'S').map(c => c.id), ['JS']);
  assert.deepEqual(legalCards(['5S','AS','KC'].map(c), c('7S'), 'S').map(c => c.id), ['5S','AS']);
  assert.deepEqual(legalCards(['AH','KC'].map(c), c('JS'), 'S').map(c => c.id), ['AH']);
  assert.deepEqual(legalCards(['AH','KC'].map(c), c('7S'), 'S').map(c => c.id), ['AH','KC']);
});
test('plain follow permits trumping while holding suit, and permits discard when void', () => {
  assert.deepEqual(legalCards(['KH','AS','KC'].map(c), c('6H'), 'S').map(c => c.id), ['KH','AS']);
  assert.deepEqual(legalCards(['AH','AS','KC'].map(c), c('6H'), 'S').map(c => c.id), ['AH','AS','KC']);
});
test('highest trump or highest led plain suit wins; low black numerals outrank high', () => {
  assert.equal(winningCard(['JS','AH','5S','AS'].map(c), 'S').id, '5S');
  assert.equal(winningCard(['6C','2C','7C','AD'].map(c), 'S').id, '2C');
  assert.equal(winningCard(['KH','AH','QH','6H'].map(c), 'S').id, 'AH');
});
test('making and missing bids scores captured points or negative bid', () => {
  assert.deepEqual(settleDeal({ scores:[0,0], bidderTeam:0, bid:20, captured:[25,5] }).scores, [25,5]);
  assert.deepEqual(settleDeal({ scores:[0,0], bidderTeam:0, bid:25, captured:[20,10] }).scores, [-25,10]);
});
test('30 for 60, no bonus 25-point deal, and defensive endgame lock', () => {
  assert.deepEqual(settleDeal({ scores:[0,0], bidderTeam:1, bid:30, captured:[0,30] }).scores, [0,60]);
  assert.deepEqual(settleDeal({ scores:[0,0], bidderTeam:0, bid:20, captured:[20,5] }).scores, [20,5]);
  assert.deepEqual(settleDeal({ scores:[0,105], bidderTeam:0, bid:20, captured:[20,10] }).scores, [20,105]);
  assert.equal(settleDeal({ scores:[105,105], bidderTeam:0, bid:20, captured:[20,10] }).winner, 0);
  assert.throws(() => settleDeal({ scores:[100,0], bidderTeam:0, bid:15, captured:[15,15] }), /minimum bid/);
  assert.throws(() => settleDeal({ scores:[0,0], bidderTeam:0, bid:20, captured:[20,20] }), /totalling/);
});
test('menu matches all six folders; name replaces underscores without dropping 04', () => {
  assert.equal(GAMES.length, 6); assert.equal(APP_NAME, '04 Card Game At Nans');
  assert.deepEqual(GAMES.map(g => g.name), ['Auction 120s','Bitch','Crazy 8s','Crazy 8 Countdowns','Scat','45s']);
});
