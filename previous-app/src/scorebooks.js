export const TYPES = {
  bitch: { start: 0, count: 4, target: 2000, label: 'Points', help: 'Enter the agreed net points for each hand. Queen of spades 100; joker 50; 2s 25; aces 20; 10/J/Q/K 10; 3–9 5. Scoring and finishing details remain provisional.' },
  'crazy-8s': { start: 0, count: 4, target: 100, label: 'Penalty points', help: 'Draft scoring: add cards left in hand. 8 = 50; faces = 10; ace = 1; others face value. At 100, lowest total wins; play another hand if tied.' },
  'crazy-8-countdowns': { start: 8, count: 4, label: 'Level', help: 'Record “Hand emptied” only for the player who goes out: 8 → 7 → … → 1 → 0. Other players keep their level. First to zero wins.' },
  scat: { start: 0, count: 4, label: 'Losses', help: 'One mark per loss. First to five gets the only free life; their next loss puts them out. Everyone else is out at five. For simultaneous losses or a double loss crossing five, agree the outcome before recording individual marks.' },
  '45s': { start: 0, count: 2, target: 45, label: 'Team points', help: 'Partners · 40 cards. Enter the points agreed at your table. Trump selection, bonus points and the finish at 45 remain provisional; this pad does not choose a winner.' }
};
export function newBook(id, count = TYPES[id]?.count) {
  const type = TYPES[id];
  if (!type || !Number.isInteger(count) || count < 2 || count > 8 || (id === '45s' && count !== 2)) throw new Error('Choose 2–8 players; 45s uses two partnerships.');
  return { names: Array.from({length:count}, (_,i) => id === '45s' ? ['Us','Them'][i] : `Player ${i+1}`), values: Array(count).fill(type.start), history: [], freeLife: null };
}
export function validateBook(id, b) {
  return !!TYPES[id] && b && Array.isArray(b.names) && b.names.length >= 2 && b.names.length <= 8 && (id !== '45s' || b.names.length === 2) && b.names.every(n=>typeof n==='string') && Array.isArray(b.values) && b.values.length===b.names.length && b.values.every(n=>Number.isSafeInteger(n) && (id==='bitch' || n>=0) && (id!=='crazy-8-countdowns'||n<=8)) && Array.isArray(b.history) && b.history.every(h=>h && Array.isArray(h.values) && h.values.length===b.names.length && h.values.every(Number.isSafeInteger)) && (b.freeLife===null || Number.isInteger(b.freeLife) && b.freeLife>=0 && b.freeLife<b.names.length);
}
export function record(id, book, deltas) {
  if (!validateBook(id,book) || !Array.isArray(deltas) || deltas.length!==book.values.length || deltas.some(n=>!Number.isSafeInteger(n))) throw new Error('Enter a whole number for every player.');
  if (id==='crazy-8-countdowns' && book.values.includes(0)) throw new Error('The countdown is finished. Start a new score pad.');
  if (id==='scat' && deltas.some(n=>n!==0&&n!==1) || id==='crazy-8-countdowns' && (deltas.filter(n=>n===-1).length!==1 || deltas.some(n=>n!==0&&n!==-1))) throw new Error('Record one player at a time.');
  if (id!=='bitch' && id!=='crazy-8-countdowns' && deltas.some(n=>n<0)) throw new Error('Points cannot be negative. Use Undo to correct a hand.');
  if (id==='scat' && deltas.filter(n=>n===1).length!==1) throw new Error('Record one loss at a time.');
  const next=structuredClone(book);
  if (id==='scat') {
    const i=deltas.indexOf(1);
    if (book.values[i] >= (book.freeLife===i?6:5)) throw new Error('That player is already out.');
  }
  next.values=book.values.map((n,i)=>n+deltas[i]);
  if (next.values.some(n=>!Number.isSafeInteger(n))) throw new Error('The total is too large.');
  next.history.push({values:[...book.values],freeLife:book.freeLife,deltas:[...deltas]});
  if (id==='scat' && next.freeLife===null) { const i=next.values.findIndex(n=>n===5); if(i>=0) next.freeLife=i; }
  return next;
}
export function undo(book) {
  const next=structuredClone(book), previous=next.history.pop();
  if(previous) {next.values=previous.values;next.freeLife=previous.freeLife;}
  return next;
}
export function result(id,b) {
  if(id==='crazy-8-countdowns' && b.values.includes(0)) return b.names[b.values.indexOf(0)]+' wins!';
  if(id==='scat') { const active=b.values.map((n,i)=>n<(b.freeLife===i?6:5)?i:null).filter(i=>i!==null); if(active.length===1)return b.names[active[0]]+' is the last player remaining.'; }
  if(id==='crazy-8s' && Math.max(...b.values)>=100) {const low=Math.min(...b.values), winners=b.names.filter((_,i)=>b.values[i]===low);return winners.length===1?winners[0]+' wins on the draft scoring rules.':'Lowest score tied. Play another hand.';}
  if(id==='bitch' && Math.max(...b.values)>=2000) return '2,000 reached. Agree the finishing order and any tie at your table.';
  if(id==='45s' && Math.max(...b.values)>=45) return '45 reached. Apply your agreed finishing rule.';
  return '';
}
