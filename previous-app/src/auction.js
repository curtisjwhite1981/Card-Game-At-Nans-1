// Pure rules helpers. UI and future bots share these functions.
export const SUITS = ['S', 'H', 'D', 'C'];
export const SYMBOLS = { S: '♠', H: '♥', D: '♦', C: '♣' };
const RED = new Set(['H', 'D']);
export function makeDeck() {
  return SUITS.flatMap(suit => (RED.has(suit)
    ? ['A', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
    : ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K']).map(rank => ({ rank, suit, id: rank + suit })));
}
export function isTrump(card, trump) { return card.suit === trump || card.id === 'AH'; }
export function trumpOrder(trump) {
  const tail = RED.has(trump) ? ['10', '9', '8', '7', '6'] : ['2', '3', '4', '6', '7'];
  return ['5' + trump, 'J' + trump, 'AH', ...(trump === 'H' ? [] : ['A' + trump]), 'K' + trump, 'Q' + trump, ...tail.map(r => r + trump)];
}
export function plainOrder(suit, acesHigh = true) {
  const ranks = RED.has(suit) ? ['10', '9', '8', '7', '6', '5'] : ['2', '3', '4', '5', '6', '7'];
  if (suit === 'H') return ['K', 'Q', 'J', ...ranks].map(r => r + suit);
  return (acesHigh ? ['A', 'K', 'Q', 'J', ...ranks] : RED.has(suit) ? ['K', 'Q', 'J', ...ranks, 'A'] : ['K', 'Q', 'J', 'A', ...ranks]).map(r => r + suit);
}
export function legalCards(cards, lead, trump, { plainFollow = true, reneging = true } = {}) {
  if (!lead) return [...cards];
  const trumps = cards.filter(c => isTrump(c, trump));
  if (isTrump(lead, trump)) {
    if (!trumps.length) return [...cards];
    const order = trumpOrder(trump);
    const protectedAgainstLead = c => reneging && order.indexOf(c.id) < 3 && order.indexOf(c.id) < order.indexOf(lead.id);
    return trumps.every(protectedAgainstLead) ? [...cards] : trumps;
  }
  if (!plainFollow) return [...cards];
  const follows = cards.filter(c => c.suit === lead.suit && !isTrump(c, trump));
  return follows.length ? cards.filter(c => isTrump(c, trump) || follows.some(f => f.id === c.id)) : [...cards];
}
export function winningCard(played, trump, acesHigh = true) {
  if (!played.length) return null;
  const trumps = played.filter(c => isTrump(c, trump));
  const order = trumps.length ? trumpOrder(trump) : plainOrder(played[0].suit, acesHigh);
  const eligible = trumps.length ? trumps : played.filter(c => c.suit === played[0].suit);
  return eligible.reduce((best, c) => order.indexOf(c.id) < order.indexOf(best.id) ? c : best);
}
export function settleDeal({ scores, bidderTeam, bid, captured, thirtyForSixty = true, lockAt100 = true, minimumAt100 = true }) {
  if (!Array.isArray(scores) || scores.length !== 2 || scores.some(n => !Number.isSafeInteger(n) || n % 5)) throw new Error('Scores must be whole multiples of five.');
  if (![0, 1].includes(bidderTeam) || ![15, 20, 25, 30].includes(bid)) throw new Error('Choose a bidding side and a valid bid.');
  if (!Array.isArray(captured) || captured.length !== 2 || captured.some(n => !Number.isInteger(n) || n < 0 || n > 30 || n % 5) || ![25, 30].includes(captured[0] + captured[1])) throw new Error('Points must be multiples of five totalling 30, or 25 when no trump was played.');
  if (minimumAt100 && scores[bidderTeam] >= 100 && bid < 20) throw new Error('From 100, the minimum bid is 20 in this preset.');
  const made = captured[bidderTeam] >= bid;
  const changes = captured.map((points, team) => team === bidderTeam ? (made ? (bid === 30 && thirtyForSixty ? 60 : points) : -bid) : (lockAt100 && scores[team] >= 100 ? 0 : points));
  const next = scores.map((s, i) => s + changes[i]);
  const eligible = next.map((s, team) => s >= 120 && (!lockAt100 || team === bidderTeam && made));
  const winner = eligible[bidderTeam] ? bidderTeam : eligible[1 - bidderTeam] ? 1 - bidderTeam : null;
  return { scores: next, changes, made, winner };
}
