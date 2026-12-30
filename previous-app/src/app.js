import { familyPage, bindFamily } from './game-pages.js';
import { APP_NAME, GAMES } from './catalog.js';
import { settleDeal } from './auction.js';

const main = document.querySelector('main');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'nans-table-v1';
const fresh = () => ({ scores: [0, 0], names: ['Us', 'Them'], history: [], notes: {}, settings: { thirtyForSixty: true, lockAt100: true, minimumAt100: true } });
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved || !Array.isArray(saved.scores) || saved.scores.length !== 2 || saved.scores.some(n => !Number.isSafeInteger(n) || n % 5) || !Array.isArray(saved.history) || !saved.notes || !saved.settings || !Array.isArray(saved.names) || saved.names.length !== 2 || saved.names.some(n => typeof n !== 'string')) return fresh();
    return saved;
  } catch { return fresh(); }
}
let state = readState();
let rules;
let errorMessage = '';
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { errorMessage = 'Your browser could not save this change. Keep the tab open or export the score record.'; return false; }
}
const fan = () => `<div class="fan" role="img" aria-label="Five highest cards with spades as trump: five of spades, jack of spades, ace of hearts, ace of spades, king of spades">${[['5', '♠'], ['J', '♠'], ['A', '♥'], ['A', '♠'], ['K', '♠']].map(([r, s], i) => `<span class="playing-card ${s === '♥' ? 'red' : ''}" style="--i:${i}" aria-hidden="true"><b>${r}<small>${s}</small></b><em>${s}</em></span>`).join('')}</div>`;
const back = () => '<a class="back" href="#home">← Back to the games</a>';
function home() {
  return `<section class="hero"><div class="hero-copy"><p class="eyebrow">A NEWFOUNDLAND KITCHEN TABLE</p><h1>Pull up<br>a chair.</h1><p>The kettle’s on. Pick a game and settle in for a few hands at Nan’s.</p><a class="button primary" href="#game/auction-120s">Open Auction 120s <span>↗</span></a></div><div class="hero-cards">${fan()}<p>Five good reasons to stay for another.</p></div></section><section class="game-section"><div class="section-intro"><div><p class="eyebrow">THE GAMES</p><h2>What are we playing?</h2></div><p>Six favourites. One familiar table.</p></div><div class="games">${GAMES.map((g, i) => `<a class="game-tile" href="#game/${g.id}"><span class="game-index">0${i + 1}</span><span class="mini-card ${/[♥♦]/.test(g.mark) ? 'red' : ''}">${g.mark}</span><h3>${g.name}</h3><p>${g.tagline}</p><span class="tile-bottom"><small>${g.status}</small><span aria-hidden="true">↗</span></span></a>`).join('')}</div></section>`;
}
function gamePage(game) {

  return `${back()}<section class="table-heading"><div><p class="eyebrow">FOUR PLAYERS · FORTY CARDS</p><h1>Auction 120s</h1><p>Rules and a score pad for your game around the table.</p></div><a class="button secondary" href="#rules">Read the rules</a></section><div class="table-layout"><section class="kitchen-table" aria-label="Auction 120s table illustration"><div class="seat top">Your partner</div><div class="seat left">Opponent</div><div class="seat right">Opponent</div><div class="table-centre">${fan()}<p>5♠ · J♠ · A♥ · A♠ · K♠</p><span class="table-note">Digital gameplay is the next build.<br>Use the score pad for a game with real cards.</span></div><div class="seat bottom">You</div></section><aside class="scorepad"><p class="eyebrow">THE SCORE PAD</p><div class="scores">${state.scores.map((score, i) => `<div><label for="team-${i}" class="sr-only">Team ${i + 1} name</label><input id="team-${i}" maxlength="24" value="${escape(state.names[i])}" aria-label="Team ${i + 1} name"><strong>${score}</strong></div>`).join('')}</div><p class="error" role="alert">${escape(errorMessage)}</p><form id="score-form"><label for="bidder">Who took the bid?</label><select id="bidder"><option value="0">${escape(state.names[0])}</option><option value="1">${escape(state.names[1])}</option></select><div class="two-col"><div><label for="bid">Bid</label><select id="bid"><option>15</option><option>20</option><option>25</option><option>30</option></select></div><div><label for="trump">Trump</label><select id="trump"><option>Spades ♠</option><option>Hearts ♥</option><option>Diamonds ♦</option><option>Clubs ♣</option></select></div></div><div class="two-col">${state.names.map((name, i) => `<div><label for="points-${i}">${escape(name)} points won</label><select id="points-${i}">${[0, 5, 10, 15, 20, 25, 30].map(n => `<option${n === (i === 0 ? 20 : 10) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')}</div><p class="help">Include the 5-point bonus in the points won. Enter the points captured, even if the bid was missed.</p><button class="button primary" type="submit">Record the deal</button></form><details class="settings"><summary>House-rule settings</summary><p>These are provisional presets from the rule document.</p>${[['thirtyForSixty', '30 for 60'], ['lockAt100', 'Score only by bidding from 100'], ['minimumAt100', 'Minimum bid 20 from 100']].map(([k, label]) => `<label class="checkbox"><input type="checkbox" data-setting="${k}"${state.settings[k] ? ' checked' : ''}${state.history.length ? ' disabled' : ''}>${label}</label>`).join('')}<p class="help">Start a fresh score pad to change rules. The 40-card replacement-stock rule is still to be confirmed.</p></details><div class="score-actions"><button id="undo" ${state.history.length ? '' : 'disabled'}>Undo last deal</button><button id="export">Export scores</button><button id="reset">New score pad</button></div><p id="score-status" role="status"></p></aside></div><section class="paper history"><h2>Tonight’s deals</h2>${state.history.length ? `<div class="table-scroll"><table><thead><tr><th>Deal</th><th>Bid</th><th>Trump</th><th>Result</th><th>${escape(state.names[0])}</th><th>${escape(state.names[1])}</th></tr></thead><tbody>${state.history.map((h, i) => `<tr><td>${i + 1}</td><td>${escape(state.names[h.bidderTeam])}: ${h.bid}</td><td>${escape(h.trump)}</td><td>${h.made ? 'Made' : 'Down'}</td><td>${h.after[0]}</td><td>${h.after[1]}</td></tr>`).join('')}</tbody></table></div>` : '<p>No scores yet. Put the kettle on and deal the cards.</p>'}</section>`;
}
async function rulesPage() {
  try {
    rules ||= await fetch('./public/rules.json').then(r => { if (!r.ok) throw new Error(); return r.json(); });
    return `${back()}<section class="paper rules"><p class="eyebrow">OUR TABLE’S REFERENCE · ${escape(rules.revision)}</p><h1>Auction 120s rules</h1><p>“Hand” means one round of four played cards; “deal” means the full five hands. The dealer says “mine.” A 40-card deck is confirmed. Other choices are marked for review.</p><nav class="rule-nav" aria-label="Rule sections">${rules.sections.map((s, i) => `<a href="#rule-${i}" data-rule-jump="${i}">${escape(s.title)}</a>`).join('')}</nav>${rules.sections.map((s, i) => `<section id="rule-${i}"><h2>${i + 1}. ${escape(s.title)}</h2><ol>${s.rules.map(t => `<li>${escape(t)}</li>`).join('')}</ol></section>`).join('')}<p class="help">This is a bundled snapshot. It does not automatically sync later Drive edits.</p></section>`;
  } catch { return `${back()}<section class="paper"><h1>Couldn’t load the rules.</h1><p>Reconnect and reload this page to download the bundled reference.</p><button id="retry-rules">Try again</button></section>`; }
}
let routeVersion = 0;
async function render() {
  const version = ++routeVersion;
  const route = location.hash.slice(1) || 'home';
  const game = route.startsWith('game/') ? GAMES.find(g => g.id === route.slice(5)) : null;
  let html;
  if (route === 'rules') html = await rulesPage();
  else if (route === 'about') html = `${back()}<section class="paper missing"><p class="eyebrow">WELCOME TO NAN’S</p><h1>A familiar place<br>to play.</h1><p>${APP_NAME} brings the games from your family’s folder into one warm Newfoundland kitchen.</p><p>All six games include rule references and score pads or progress tracking. Automated card play is not implemented yet. Draft rules are marked for review, and score pads let your table apply its agreed rules.</p><p>Scores and notes stay in this browser. There is no account, tracking, cloud save or paid service.</p><p>On iPad, use Safari’s Share menu and “Add to Home Screen.” After the first online visit and cache setup, the app can reopen offline.</p></section>`;
  else if (game) html = game.id === 'auction-120s' ? gamePage(game) : await familyPage(game, state.notes[game.id] || '');
  else html = home();
  if (version !== routeVersion) return;
  main.innerHTML = html;
  document.title = `${game ? game.name + ' | ' : ''}${APP_NAME}`;
  bind(game);
  if (game && game.id !== 'auction-120s') bindFamily(game, render);
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function bind(game) {
  document.querySelectorAll('[data-rule-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById('rule-' + a.dataset.ruleJump)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }));
  document.getElementById('retry-rules')?.addEventListener('click', render);
  document.getElementById('save-notes')?.addEventListener('click', () => { state.notes[game.id] = document.getElementById('notes').value; document.getElementById('notes-status').textContent = save() ? 'House rules saved on this device.' : errorMessage; });
  document.querySelectorAll('[data-setting]').forEach(c => c.addEventListener('change', () => { state.settings[c.dataset.setting] = c.checked; if (!save()) { const alert = document.querySelector('.error'); if (alert) alert.textContent = errorMessage; } }));
  for (let i = 0; i < 2; i++) document.getElementById('team-' + i)?.addEventListener('change', e => { state.names[i] = e.target.value.trim() || (i === 0 ? 'Us' : 'Them'); save(); render(); });
  document.getElementById('score-form')?.addEventListener('submit', e => {
    e.preventDefault();
    try {
      if (state.history.at(-1)?.winner != null) throw new Error('The game is finished. Start a new score pad.');
      const bidderTeam = Number(document.getElementById('bidder').value);
      const bid = Number(document.getElementById('bid').value);
      const trump = document.getElementById('trump').value;
      const captured = [0, 1].map(i => Number(document.getElementById('points-' + i).value));
      const before = [...state.scores];
      const result = settleDeal({ scores: before, bidderTeam, bid, captured, ...state.settings });
      state.scores = result.scores;
      state.history.push({ bidderTeam, bid, trump, captured, before, after: [...result.scores], made: result.made, winner: result.winner, settings: { ...state.settings } });
      errorMessage = ''; save(); render().then(() => { document.getElementById('score-status').textContent = result.winner == null ? 'Deal recorded.' : state.names[result.winner] + ' win the game!'; });
    } catch (err) { document.querySelector('.error').textContent = err.message; }
  });
  document.getElementById('undo')?.addEventListener('click', () => { const last = state.history.pop(); if (last) state.scores = last.before; errorMessage = ''; save(); render(); });
  document.getElementById('reset')?.addEventListener('click', () => { if (!state.history.length || confirm('Start a new score pad? The current score record will be cleared. Export it first if you want a copy.')) { state = { ...fresh(), names: state.names, notes: state.notes, settings: state.settings }; errorMessage = ''; save(); render(); } });
  document.getElementById('export')?.addEventListener('click', () => {
    const data = JSON.stringify({ app: APP_NAME, exportedAt: new Date().toISOString(), ...state }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'Nans-Auction-120s-Scores.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
window.addEventListener('hashchange', () => { errorMessage = ''; render(); });
render();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

