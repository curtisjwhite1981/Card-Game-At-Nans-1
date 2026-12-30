import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, BookOpen } from 'lucide-react';
import { Action, Card, FamilyId, FamilyState, newFamilyGame, applyFamilyAction, botAction, legalPlay, canMeld, canPile, scatValue, isWild, bitchValue, bitchScore } from '../game/familyEngine';
import { SUIT_ORDER, SUIT_META, PlayingCard, Suit } from '../game/types';
import { getGameById } from '../game/registry';
import { PlayingCardView, CardBack } from './PlayingCard';
import familyRules from '../game/family-rules.json';
import { safeReadJSON, safeWriteJSON } from '../game/storage';
import { HandOrderControls,useHandOrganizer } from './HandOrganizer';
import { PlayerNames } from '../game/playerNames';
import { sortHandForDisplay } from '../game/auction120s/cards';

const btn='touch-target rounded-lg bg-[#1B3B2B] text-white px-4 py-2 font-semibold hover:bg-[#28523D] disabled:opacity-40 disabled:cursor-not-allowed';
const secondary='touch-target rounded-lg border border-[#3B261B]/30 bg-[#FCF8EE] px-3 py-2 font-semibold text-[#241913] hover:bg-[#EFE4CE] disabled:opacity-40';
const signed=(n:number)=>n>0?'+'+n:String(n);
const defaults:Record<FamilyId,string>={bitch:"Individual play, own sets only, no bonus, final discard optional, and end/score on empty stock.",scat:"One deck, three cards, same-suit sum, one final turn after knock, tied lowest players lose in seat order, 31 ends the hand.","45s":"Finish the hand before checking 45; no robbing the turned card.","crazy-8s":"Last-card calls are checked automatically.","crazy-8-countdowns":"Last-card calls are checked automatically; short-stock fallback redeals at current levels."};
function CardFace({card,selected,onClick,legal=true,trump,small=false}:{card:Card;selected?:boolean;onClick?:()=>void;legal?:boolean;trump?:Suit;small?:boolean}){
 if(card.rank==='Joker')return <button type="button" disabled={!onClick} onClick={onClick} aria-pressed={selected} className={'rounded-lg bg-[#FFFDF8] border border-[#C9BC9E] text-[#9F2A22] font-bold shrink-0 '+(small?'w-11 h-[62px]':'w-[68px] h-[98px]')+(selected?' ring-2 ring-[#C8862B] -translate-y-2':'')}>JOKER<br/>★</button>;
 return <PlayingCardView card={card as PlayingCard} size={small?'xs':'md'} trump={trump} selected={selected} selectable={!!onClick} onClick={onClick} legal={legal} dimmed={!legal}/>;
}
export function FamilyGameView({gameId,onBackHome,playerNames,onOpenSettings}:{gameId:FamilyId;onBackHome:()=>void;playerNames:PlayerNames;onOpenSettings:()=>void}){
 const key='nans.family.'+gameId+'.v1';
 const [s,setS]=useState<FamilyState>(()=>safeReadJSON<FamilyState>(key,newFamilyGame(gameId,playerNames),(v):v is FamilyState=>!!v&&typeof v==='object'&&(v as FamilyState).game===gameId&&Array.isArray((v as FamilyState).hands)&&(v as FamilyState).hands.length===4).value);
 const name=(p:number)=>playerNames[p];
 const organizer=useHandOrganizer(s.hands[0],gameId+'-0',gameId==='bitch'?'rank':gameId==='45s'?'trump':'suit',gameId==='45s'?(cards=>sortHandForDisplay(cards as PlayingCard[],s.trump,false)):undefined);
 const [chosen,setChosen]=useState<string[]>([]);
 const [suitChoice,setSuitChoice]=useState<string|null>(null);
 const [called,setCalled]=useState(false);
 const [error,setError]=useState('');
 const [showRules,setShowRules]=useState(false);
 const [reset,setReset]=useState(false);
 const human=s.turn===0&&s.phase==='play';
 const crazy=gameId==='crazy-8s'||gameId==='crazy-8-countdowns';
 const count=gameId==='crazy-8-countdowns',scat=gameId==='scat',bitch=gameId==='bitch',forty=gameId==='45s';
 const rule=familyRules[gameId];
 const entry=getGameById(gameId);
 useEffect(()=>{safeWriteJSON(key,s);},[key,s]);
 useEffect(()=>{setS(old=>old.playerNames?.join('|')===playerNames.join('|')?old:{...old,playerNames});},[playerNames.join('|')]);
 useEffect(()=>{if(showRules||s.phase!=='play'||s.turn===0)return;const t=window.setTimeout(()=>setS(old=>old===s?applyFamilyAction(old,botAction(old)):old),650);return()=>window.clearTimeout(t);},[s,showRules]);
 function act(a:Action){const ns=applyFamilyAction(s,a);if(ns===s){setError('That move is not allowed right now. Check the active rule or choose another card.');return;}setS(ns);setError('');setChosen([]);setSuitChoice(null);setCalled(false);}
 function choose(c:Card){if(!human)return;if(crazy||forty){if(!legalPlay(s,0,c)){setError('That card cannot be played on this turn.');return;}if(crazy&&isWild(s,0,c)){setSuitChoice(c.id);return;}act({type:'play',id:c.id,called});}else if(scat){if(s.drawn)act({type:'discard',id:c.id});}else if(bitch&&s.drawn){setChosen(prev=>prev.includes(c.id)?prev.filter(x=>x!==c.id):[...prev,c.id]);setError('');}}
 const top=s.discards.at(-1);
 const instruction=s.phase!=='play'?'Review the result before continuing.':!human?'Computer player is thinking…':crazy?(s.penalty?'Stack another 2 or pick up '+s.penalty+' cards.':'Match the active suit or rank, play your wild, or draw.'):forty?'Select a legal card. Trump and the lead suit are enforced.':scat?(s.drawn?'Select one card to discard.':'Draw from the stock or discard pile, or knock.'):s.drawn?'Select cards to lay as a set, or select one to discard.':'Draw a card or take the discard pile if eligible.';
 return <main className="beadboard-surface flex-1 py-5">
  <div className="max-w-5xl mx-auto px-3 sm:px-6">
   <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><button className={secondary} onClick={onBackHome}><ArrowLeft className="inline w-4 h-4 mr-1"/> Games</button><div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>setShowRules(v=>!v)}><BookOpen className="inline w-4 h-4 mr-1"/> {showRules?'Return to game':'House rules'}</button><button className={secondary} onClick={onOpenSettings}>Player names</button><button className={secondary} onClick={()=>setReset(true)}><RotateCcw className="inline w-4 h-4 mr-1"/> New game</button></div></div>
   <div className="flex flex-wrap gap-3 items-center justify-between"><h1 className="font-display text-3xl sm:text-4xl font-bold">{entry.name}</h1><span className="rounded-full bg-[#E9D9B9] text-[#5D3F20] text-xs font-bold px-3 py-1">Family playtest · Draft 01</span></div>
   <p className="text-sm my-2 text-[#5D4A3C]">Play against three computer opponents. Unconfirmed house rules use labelled draft defaults.</p>
   {showRules&&<section className="rounded-xl bg-[#FFFDF8] border border-[#3B261B]/20 p-4 mb-4"><h2 className="font-display text-xl mb-2">Current family rules</h2><pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed max-h-[55vh] overflow-auto">{rule.text}</pre><p className="mt-3 text-xs text-[#5D4A3C]">Playtest defaults for {entry.name}: {defaults[gameId]}</p></section>}
   {reset&&<div role="alert" className="bg-[#FFFDF8] border border-[#9F2A22] rounded-lg p-3 my-3 flex flex-wrap items-center gap-2"><span>Clear this game's saved match?</span><button className={btn} onClick={()=>{setS(newFamilyGame(gameId,playerNames));setReset(false);setChosen([]);setSuitChoice(null);setCalled(false);setError('');}}>Start fresh</button><button className={secondary} onClick={()=>setReset(false)}>Cancel</button></div>}
   <div className="rounded-2xl border-4 border-[#A57843] bg-[#563922] p-3 sm:p-5 shadow-xl text-[#FCF8EE]" style={{backgroundImage:'linear-gradient(#3B261B44,#3B261B55),url(/src/assets/images/nans_table_wood_1798601100446.jpg)',backgroundSize:'cover'}}>
    <div className="flex flex-wrap justify-between items-center gap-2 pb-3"><span className="font-semibold">Hand {s.round} · Dealer: {name(s.dealer)}</span><span className="text-sm">{forty?name(0)+' & '+name(2)+': '+s.scores[0]+'  |  '+name(1)+' & '+name(3)+': '+s.scores[1]:count?'Race down to zero':scat?'5 marks = out (first gets one extra)':bitch?'Target: 2,000':'Lowest score wins · 100 limit'}</span></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
     {s.hands.map((h,p)=><div key={p} className={'rounded-lg border p-2 text-center '+(s.turn===p&&s.phase==='play'?'border-[#EEC987] bg-[#1B3B2B] ring-2 ring-[#EEC987]':'border-[#DFD3BA]/55 bg-[#241711]/70')}>
      <div className="font-display font-bold">{name(p)}{forty&&p===2?' · Partner':''}</div>
      <p className="text-xs">{count?'Level '+s.levels[p]:scat?'Marks '+s.marks[p]+(s.freeLife===p?' · Free life':''):forty?'Team '+(p%2+1):'Score '+s.scores[p]}</p>
      <p className="text-xs mt-1">{h.length} cards</p>{p!==0&&s.phase==='play'&&h.length>0&&<div className="flex justify-center mt-2" aria-label={h.length+' face-down cards'}>{Array.from({length:Math.min(h.length,13)},(_,i)=><div key={i} className={i?' -ml-5':''}><CardBack size="xs"/></div>)}</div>}
      {scat&&s.revealed&&<div className="flex justify-center gap-1 flex-wrap mt-1">{h.map(c=><CardFace key={c.id} card={c} small/>)}</div>}
     </div>)}
    </div>
    <div className="rounded-xl bg-[#1B3B2B]/95 border border-[#D8B67A]/65 p-3 sm:p-5 min-h-[150px]">
     {forty?<><p className="font-semibold text-center">Trump {SUIT_META[s.trump].symbol} {SUIT_META[s.trump].plural} · Tricks {s.trickCounts[0]}–{s.trickCounts[1]}</p><div className="flex items-center justify-center gap-2 sm:gap-5 mt-3 flex-wrap">{(s.trick.length?s.trick:s.lastTrick).map(t=><div key={t.card.id} className="text-center"><CardFace card={t.card} trump={s.trump} small/><p className="text-xs mt-1">{name(t.seat)}</p></div>)}{!s.trick.length&&!s.lastTrick.length&&<p className="text-sm py-5">Waiting for first lead.</p>}</div>{!s.trick.length&&s.lastTrick.length>0&&<p className="text-xs text-center mt-2">Previous trick</p>}</>:<div className="flex justify-center items-center gap-5 flex-wrap">
      <div className="text-center"><CardBack size="md"/><p className="text-xs mt-1">{s.stock.length} off stock</p></div>
      <div className="text-center">{top?<CardFace card={top}/>:<div className="w-[68px] h-[98px] border border-dashed rounded-lg"/>}<p className="text-xs mt-1">Discard · {s.discards.length}</p></div>
      {crazy&&<div><p className="text-lg font-semibold">{SUIT_META[s.calledSuit].symbol} {SUIT_META[s.calledSuit].plural}</p>{s.penalty>0&&<p className="text-[#FFD29D] font-bold">Pick up {s.penalty}</p>}</div>}
      {scat&&s.knocked!==null&&<p>{name(s.knocked)} knocked</p>}
     </div>}
     <p role="status" aria-live="polite" className="text-center mt-3 text-sm font-medium">{s.message}</p>
    </div>
    {bitch&&<section className="mt-4">
     <h2 className="font-display font-semibold text-lg mb-2">Collections on the table</h2>
     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{s.melds.map((ms,p)=><div key={p} className="bg-[#241711]/75 rounded-xl border border-[#DFD3BA]/35 p-3">
      <div className="flex justify-between gap-2 text-sm"><strong>{p===0?'Your collection':name(p)+'’s collection'}</strong><span>{bitchScore(s,p).collected} points</span></div>
      {ms.map((m,i)=><div key={i} className="mt-3 rounded-lg bg-[#1B3B2B]/65 p-2"><div className="flex flex-wrap gap-1.5">{m.cards.map(c=><CardFace key={c.id} card={c} small/>)}</div><p className="mt-1 text-xs">{m.cards.map(c=>c.rank==='Joker'?'Joker':c.rank+SUIT_META[c.suit].symbol).join(' · ')}</p></div>)}
      {!ms.length&&<p className="text-xs opacity-75 mt-2">No cards laid yet</p>}
     </div>)}</div>
     {s.phase!=='play'&&<div className="mt-4 rounded-xl bg-[#FCF8EE] text-[#241913] p-4"><h3 className="font-display text-xl font-bold">Hand scoring</h3><p className="text-sm mt-1">Collected points minus points left in hand. Negative scores carry forward.</p><div className="overflow-x-auto"><table className="w-full text-sm mt-3 text-right tabular-nums"><thead><tr className="border-b border-[#3B261B]/20"><th className="text-left py-2">Player</th><th>Collected</th><th>Held</th><th>Hand net</th><th>Total</th></tr></thead><tbody>{s.hands.map((_,p)=>{const r=bitchScore(s,p);return <tr key={p} className="border-b border-[#3B261B]/10"><td className="text-left py-2 font-semibold">{name(p)}</td><td>{r.collected}</td><td>−{r.held}</td><td className={r.net<0?'text-[#9F2A22] font-semibold':'font-semibold'}>{signed(r.net)}</td><td className={s.scores[p]<0?'text-[#9F2A22]':''}>{s.scores[p]}</td></tr>})}</tbody></table></div></div>}
    </section>}
    <div className="mt-5 p-3 sm:p-4 rounded-xl bg-[#FCF8EE] text-[#241913]"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-xl font-bold">Your hand {scat&&!s.drawn?'· '+scatValue(s.hands[0]):count?'· Level '+s.levels[0]:''}</h2><p className="text-sm text-[#5D4A3C]">{human?'Your turn':s.phase==='play'?name(s.turn)+'’s turn':'Hand complete'}</p></div>
     {bitch&&<div className="mb-4"><div className="flex gap-2 flex-wrap text-sm font-medium"><span>Collected: {bitchScore(s,0).collected}</span><span>− In hand: {bitchScore(s,0).held}</span><span className={bitchScore(s,0).net<0?'font-bold text-[#9F2A22]':'font-bold'}>= {signed(bitchScore(s,0).net)}{s.phase==='play'?' if hand ended now':''}</span></div></div>}
     {human&&bitch?<section className="mb-4 rounded-xl border border-[#1B3B2B]/35 bg-[#E9EEDC] p-3"><div className="text-xs font-bold text-[#1B3B2B]">{s.drawn?'STEP 2 OF 2':'STEP 1 OF 2'}</div><h3 className="font-display text-lg font-bold mt-1">{s.drawn?'Lay cards or discard to finish':'Choose where to pick up cards'}</h3><p className="text-sm mt-1">{s.drawn?'Select cards in your hand. Lay valid sets into your collection, then discard one card onto the pile to finish your turn.':'Pick one card from the deck, or take the discard pile if your hand qualifies.'}</p>
     <div className="flex flex-wrap gap-2 mt-3">{!s.drawn?<><button className={btn} onClick={()=>act({type:'draw'})}>Pick from deck</button><button className={secondary} disabled={!canPile(s,0)} onClick={()=>act({type:'pile'})}>Take the pile</button></>:<><button className={btn} disabled={!canMeld(s,0,chosen)} onClick={()=>act({type:'meld',ids:chosen})}>Lay to collection ({chosen.length})</button><button className={secondary} disabled={chosen.length!==1} onClick={()=>act({type:'discard',id:chosen[0]})}>Lay one card to pile · End turn</button></>}</div>
     {!s.drawn&&!canPile(s,0)&&<p className="text-xs mt-2 text-[#5D4A3C]">{!s.opened[0]?'Lay a natural set first to open your collection.':s.discards.length<3?'The draft rule requires at least three cards in the pile.':'You need two matching natural cards for the top discard, and no matching set already laid.'}</p>}
     </section>:<p className="text-sm mt-1 mb-3">{instruction}</p>}
     <HandOrderControls organizer={organizer}/>
     <div className="flex gap-2 flex-wrap pt-2">{organizer.ordered.map(c=><CardFace key={c.id} card={c} selected={chosen.includes(c.id)||suitChoice===c.id} legal={!human||legalPlay(s,0,c)} trump={forty?s.trump:undefined} onClick={human?()=>choose(c):undefined}/>)}</div>
     {suitChoice&&human&&<div className="mt-4 bg-[#EFE4CE] rounded-lg p-3"><p className="font-bold mb-2">Choose the next suit</p><div className="flex gap-2 flex-wrap">{SUIT_ORDER.map(suit=><button key={suit} className={secondary} onClick={()=>act({type:'play',id:suitChoice,suit,called})}>{SUIT_META[suit].symbol} {SUIT_META[suit].plural}</button>)}<button className={secondary} onClick={()=>setSuitChoice(null)}>Cancel</button></div></div>}
     {error&&<p role="alert" className="text-[#9F2A22] text-sm mt-2">{error}</p>}
     {human&&<div className="flex flex-wrap gap-2 items-center mt-4">
      {crazy&&<><button className={btn} onClick={()=>act({type:'draw'})}>Draw {s.penalty||1}</button><label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={called} onChange={e=>setCalled(e.target.checked)}/> Call last card</label></>}
      {scat&&!s.drawn&&<><button className={btn} onClick={()=>act({type:'draw'})}>Draw stock</button><button className={secondary} disabled={!top} onClick={()=>act({type:'pile'})}>Take discard</button><button className={secondary} disabled={s.knocked!==null} onClick={()=>act({type:'knock'})}>Knock</button>{s.firstTurn&&<button className={secondary} onClick={()=>act({type:'roll'})}>Roll hand</button>}</>}

     </div>}
     {s.phase==='round-end'&&<button className={btn+' mt-4'} onClick={()=>act({type:'next'})}>Deal next hand</button>}
     {s.phase==='game-over'&&<button className={btn+' mt-4'} onClick={()=>{setS(newFamilyGame(gameId,playerNames));setChosen([]);setSuitChoice(null);setError('');setCalled(false);}}>Play again</button>}
    </div>
   </div>
  </div>
 </main>;
}
