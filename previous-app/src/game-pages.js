import { TYPES, newBook, validateBook, record, undo, result } from './scorebooks.js';
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='nans-other-games-v1';
let books={};
try {const saved=JSON.parse(localStorage.getItem(KEY));for(const id of Object.keys(TYPES)) if(validateBook(id,saved?.[id])) books[id]=saved[id];} catch {}
let reference;
export async function familyRules(id) {
  reference ||= await fetch('./public/game-rules.json').then(r=>{if(!r.ok)throw new Error('Rules could not load.');return r.json();});
  return reference[id];
}
export async function familyPage(game, notes='') {
  const id=game.id, type=TYPES[id], b=books[id] ||= newBook(id);
  let rules;
  try {rules=await familyRules(id);} catch {rules=null;}
  return `<a class="back" href="#home">← Back to the games</a><section class="table-heading"><div><p class="eyebrow">OUR FAMILY’S TABLE</p><h1>${escape(game.name)}</h1><p>Rules and a score pad for playing with real cards.</p></div><a class="button secondary" href="#family-rules" id="jump-family-rules">Read the rules</a></section><section class="paper family-pad"><p class="eyebrow">${escape(type.label.toUpperCase())}</p><p>${escape(type.help)}</p><p class="help">Digital dealing and card play are not included. Draft and provisional rules are identified in the reference below.</p><div class="family-scores">${b.names.map((name,i)=>`<div><label for="player-${i}">${id==='45s'?'Partnership':'Player'} ${i+1}</label><input id="player-${i}" data-player="${i}" maxlength="24" value="${escape(name)}"><strong>${b.values[i]}</strong>${id==='scat'?`<small>${b.values[i]>=(b.freeLife===i?6:5)?'Out':b.freeLife===i?'Free life awarded':'In'}</small>`:''}</div>`).join('')}</div><p class="game-result" role="status">${escape(result(id,b))}</p><form id="family-score-form">${id==='scat'||id==='crazy-8-countdowns'?`<label for="record-player">Player</label><select id="record-player">${b.names.map((n,i)=>`<option value="${i}">${escape(n)}</option>`).join('')}</select><button class="button primary">${id==='scat'?'Record one loss':'Hand emptied — move down one'}</button>`:`<div class="family-entry">${b.names.map((name,i)=>`<div><label for="entry-${i}">${escape(name)} — this hand</label><input id="entry-${i}" type="number" step="1" ${id==='bitch'?'':'min="0"'} required value="0"></div>`).join('')}</div><button class="button primary">Record the hand</button>`}</form><p id="family-status" role="alert"></p><div class="score-actions"><button id="family-undo" ${b.history.length?'':'disabled'}>Undo last entry</button><button id="family-export">Export scores</button><button id="family-reset">New score pad</button></div>${id==='45s'?'':`<label for="player-count">Players for a new score pad</label><select id="player-count">${[2,3,4,5,6,7,8].map(n=>`<option ${n===b.names.length?'selected':''}>${n}</option>`).join('')}</select><p class="help">This sets score-pad seats only. Deck sizes and supported player counts still follow the rule document.</p>`}<details class="history"><summary>Tonight’s record (${b.history.length} entries)</summary><ol>${b.history.map(h=>`<li>${b.names.map((n,i)=>`${escape(n)}: ${h.deltas[i]>0?'+':''}${h.deltas[i]}`).join(' · ')}</li>`).join('')}</ol></details></section><section class="paper rules" id="family-rules"><p class="eyebrow">BUNDLED REFERENCE · DRAFT 01</p><h2>${escape(game.name)} rules</h2>${rules?`<div class="rule-text">${escape(rules.text)}</div>`:'<p>Couldn’t load the rules. Reconnect and reload to try again.</p>'}<p class="help">Snapshot from 30 December 2026. Later Drive edits do not sync automatically.</p></section><section class="paper family-notes"><h2>Our house-rule notes</h2><label for="notes">Notes for ${escape(game.name)}</label><textarea id="notes" rows="5">${escape(notes)}</textarea><button class="button secondary" id="save-notes">Save notes on this device</button><p id="notes-status" role="status"></p></section>`;
}
export function bindFamily(game, rerender) {
  const id=game.id;
  const status=message=>{document.getElementById('family-status').textContent=message;};
  function commit(next){
    try {localStorage.setItem(KEY,JSON.stringify({...books,[id]:next}));books[id]=next;rerender();}
    catch {status('Could not save. This change was not recorded. Export your current scores before closing the tab.');}
  }
  document.getElementById('jump-family-rules')?.addEventListener('click',e=>{e.preventDefault();document.getElementById('family-rules').scrollIntoView({behavior:'smooth'});});
  document.querySelectorAll('[data-player]').forEach(input=>input.addEventListener('change',()=>{const next=structuredClone(books[id]);next.names[Number(input.dataset.player)]=input.value.trim()||`Player ${Number(input.dataset.player)+1}`;commit(next);}));
  document.getElementById('family-score-form').addEventListener('submit',e=>{e.preventDefault();try {
    const b=books[id];let deltas;
    if(id==='scat'||id==='crazy-8-countdowns') {deltas=b.values.map(()=>0);deltas[Number(document.getElementById('record-player').value)]=id==='scat'?1:-1;}
    else deltas=b.values.map((_,i)=>Number(document.getElementById('entry-'+i).value));
    commit(record(id,b,deltas));
  } catch(err){status(err.message);}});
  document.getElementById('family-undo').addEventListener('click',()=>commit(undo(books[id])));
  document.getElementById('family-reset').addEventListener('click',()=>{if(books[id].history.length && !confirm('Start a new score pad? Export first to keep tonight’s record.'))return;const count=id==='45s'?2:Number(document.getElementById('player-count').value);const next=newBook(id,count);if(count===books[id].names.length)next.names=[...books[id].names];commit(next);});
  document.getElementById('family-export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({game:id,exportedAt:new Date().toISOString(),...books[id]},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`Nans-${id}-Scores.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
