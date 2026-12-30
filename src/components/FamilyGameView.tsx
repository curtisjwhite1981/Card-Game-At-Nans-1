import { useEffect, useState } from 'react';
import { RotateCcw, BookOpen, Undo2 } from 'lucide-react';
import { Action, Card, FamilyId,  botAction, legalPlay, canMeld, canPile, scatValue, isWild, bitchValue, bitchScore } from '../game/familyEngine';
import { SUIT_ORDER, SUIT_META, PlayingCard, Suit } from '../game/types';
import { getGameById } from '../game/registry';
import { PlayingCardView, CardBack } from './PlayingCard';
import familyRules from '../game/family-rules.json';
import { safeReadJSON, safeWriteJSON } from '../game/storage';
import { HandOrderControls,useHandOrganizer } from './HandOrganizer';
import { advanceFamilySession, newFamilySession, restoreFamilySession, saveFamilySession, undoFamilyMove } from '../game/familySession';
import { PlayerNames } from '../game/playerNames';
import { sortHandForDisplay } from '../game/auction120s/cards';

const btn='touch-target rounded-lg bg-[#1B3B2B] text-white px-4 py-2 font-semibold hover:bg-[#28523D] disabled:opacity-40 disabled:cursor-not-allowed';
const secondary='touch-target rounded-lg border border-[#3B261B]/30 bg-[#FCF8EE] px-3 py-2 font-semibold text-[#241913] hover:bg-[#EFE4CE] disabled:opacity-40';
const signed=(n:number)=>n>0?'+'+n:String(n);
const defaults:Record<FamilyId,string>={bitch:"Individual play, own sets only, no bonus, final discard optional, and end/score on empty stock.",scat:"One deck, three cards, same-suit sum, one final turn after knock, tied lowest players lose in seat order, 31 ends the hand.","45s":"Finish the hand before checking 45; no robbing the turned card.","crazy-8s":"Last-card calls are checked automatically.","crazy-8-countdowns":"Last-card calls are checked automatically; short-stock fallback redeals at current levels."};
function CardFace({card,selected,onClick,legal=true,trump,small=false,hand=false}:{card:Card;selected?:boolean;onClick?:()=>void;legal?:boolean;trump?:Suit;small?:boolean;hand?:boolean}){
 if(card.rank==='Joker')return <button type="button" disabled={!onClick} onClick={onClick} aria-pressed={selected} className={'rounded-lg bg-[#FFFDF8] border border-[#C9BC9E] text-[#9F2A22] font-bold shrink-0 '+(small?'w-11 h-[62px]':hand?'w-14 h-[80px] sm:w-16 sm:h-[92px]':'w-[68px] h-[98px]')+(selected?' ring-2 ring-[#C8862B] -translate-y-2':'')}>JOKER<br/>★</button>;
 return <PlayingCardView card={card as PlayingCard} size={small?'xs':hand?'sm':'md'} trump={trump} selected={selected} selectable={!!onClick} onClick={onClick} legal={legal} dimmed={!legal}/>;
}
export function FamilyGameView({gameId,playerNames,onOpenSettings,feedbackOpen,onToggleFeedback}:{gameId:FamilyId;onBackHome:()=>void;playerNames:PlayerNames;onOpenSettings:()=>void;feedbackOpen:boolean;onToggleFeedback:()=>void}){
 const key='nans.family.'+gameId+'.v1';
 const [session,setSession]=useState(()=>restoreFamilySession(safeReadJSON<unknown>(key,null).value,gameId,playerNames));
 const {state:s,lastLay}=session;
 const name=(p:number)=>playerNames[p];
 const organizer=useHandOrganizer(s.hands[0],gameId+'-0',gameId==='bitch'?'rank':gameId==='45s'?'trump':'suit',gameId==='45s'?(cards=>sortHandForDisplay(cards as PlayingCard[],s.trump,false)):undefined);
 const [chosen,setChosen]=useState<string[]>([]);
 const [suitChoice,setSuitChoice]=useState<string|null>(null);
 const [called,setCalled]=useState(false);
 const [error,setError]=useState('');
 const [showRules,setShowRules]=useState(false);
 const [reset,setReset]=useState(false);
 const [showOrganizer,setShowOrganizer]=useState(false);
 const human=s.turn===0&&s.phase==='play';
 const crazy=gameId==='crazy-8s'||gameId==='crazy-8-countdowns';
 const count=gameId==='crazy-8-countdowns',scat=gameId==='scat',bitch=gameId==='bitch',forty=gameId==='45s';
 const rule=familyRules[gameId];
 const entry=getGameById(gameId);
 useEffect(()=>{safeWriteJSON(key,saveFamilySession(session));},[key,session]);
 useEffect(()=>{setSession(old=>old.state.playerNames?.join('|')===playerNames.join('|')?old:{...old,state:{...old.state,playerNames}});},[playerNames.join('|')]);
 useEffect(()=>{if(showRules||feedbackOpen||reset||s.phase!=='play'||s.turn===0)return;const t=window.setTimeout(()=>setSession(old=>old===session?advanceFamilySession(old,botAction(old.state),'bot'):old),1100);return()=>window.clearTimeout(t);},[session,showRules,feedbackOpen,reset]);
 function clearSelection(){setChosen([]);setSuitChoice(null);setCalled(false);setError('');}
 function act(a:Action){const ns=advanceFamilySession(session,a,'human');if(ns===session){setError('That move is not allowed right now. Check the active rule or choose another card.');return;}setSession(ns);clearSelection();}
 function undo(){if(!session.history.length)return;setSession(undoFamilyMove(session));clearSelection();}
 function choose(c:Card){if(!human)return;if(crazy||forty){if(!legalPlay(s,0,c)){setError('That card cannot be played on this turn.');return;}if(crazy&&isWild(s,0,c)){setSuitChoice(c.id);return;}act({type:'play',id:c.id,called});}else if(scat){if(s.drawn)act({type:'discard',id:c.id});}else if(bitch&&s.drawn){setChosen(prev=>prev.includes(c.id)?prev.filter(x=>x!==c.id):[...prev,c.id]);setError('');}}
 const top=s.discards.at(-1);
 const instruction=s.phase!=='play'?'Review the result before continuing.':!human?'Computer player is thinking…':crazy?(s.penalty?'Stack another 2 or pick up '+s.penalty+' cards.':'Match the active suit or rank, play your wild, or draw.'):forty?'Select a legal card. Trump and the lead suit are enforced.':scat?(s.drawn?'Select one card to discard.':'Draw from the stock or discard pile, or knock.'):s.drawn?'Select cards to lay as a set, or select one to discard.':'Draw a card or take the discard pile if eligible.';
 return <main className="beadboard-surface family-main flex-1 py-2">
  <div className="family-main-inner max-w-7xl w-full mx-auto px-2 sm:px-4">
   <div className="flex flex-wrap items-center justify-between gap-2 mb-2"><h1 className="font-display text-xl sm:text-2xl font-bold">{entry.name}</h1><div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>setShowRules(v=>!v)}><BookOpen className="inline w-4 h-4 mr-1"/> {showRules?'Return to game':'House rules'}</button><button className={secondary} onClick={onOpenSettings}>Player names</button><button className={secondary} aria-expanded={feedbackOpen} onClick={onToggleFeedback}>{feedbackOpen?'Close feedback':'Feedback'}</button><button className={secondary} onClick={()=>setReset(true)}><RotateCcw className="inline w-4 h-4 mr-1"/> New game</button></div></div>
   {showRules&&<section className="rounded-xl bg-[#FFFDF8] border border-[#3B261B]/20 p-4 mb-4"><h2 className="font-display text-xl mb-2">Current family rules</h2><pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed max-h-[55vh] overflow-auto">{rule.text}</pre><p className="mt-3 text-xs text-[#5D4A3C]">Playtest defaults for {entry.name}: {defaults[gameId]}</p></section>}
   {reset&&<div role="alert" className="bg-[#FFFDF8] border border-[#9F2A22] rounded-lg p-3 my-3 flex flex-wrap items-center gap-2"><span>Clear this game's saved match?</span><button className={btn} onClick={()=>{setSession(newFamilySession(gameId,playerNames));setReset(false);clearSelection();}}>Start fresh</button><button className={secondary} onClick={()=>setReset(false)}>Cancel</button></div>}
   <div className="family-board rounded-xl border-2 border-[#A57843] bg-[#563922] p-2 sm:p-3 shadow-xl text-[#FCF8EE]" style={{backgroundImage:'linear-gradient(#3B261B44,#3B261B55),url(/src/assets/images/nans_table_wood_1798601100446.jpg)',backgroundSize:'cover'}}>
    <div className="flex flex-wrap justify-between items-center gap-2 pb-2 text-xs sm:text-sm"><span className="font-semibold">Hand {s.round} · Dealer: {name(s.dealer)}</span><span className="text-sm">{forty?name(0)+' & '+name(2)+': '+s.scores[0]+'  |  '+name(1)+' & '+name(3)+': '+s.scores[1]:count?'Race down to zero':scat?'5 marks = out (first gets one extra)':bitch?'Target: 2,000':'Lowest score wins · 100 limit'}</span></div>
    <div className="family-playing-grid">
    <section className="family-table-pane" aria-label="Playing table">
    <div className="grid grid-cols-4 gap-1 mb-2">
     {s.hands.map((h,p)=><div key={p} className={'rounded-lg border p-1 text-center min-w-0 '+(s.turn===p&&s.phase==='play'?'border-[#EEC987] bg-[#1B3B2B] ring-2 ring-[#EEC987]':'border-[#DFD3BA]/55 bg-[#241711]/70')}>
      <div className="font-display font-bold text-xs sm:text-sm truncate" title={name(p)}>{name(p)}{forty&&p===2?' · Partner':''}</div>
      <p className="text-xs">{count?'Level '+s.levels[p]:scat?'Marks '+s.marks[p]+(s.freeLife===p?' · Free life':''):forty?'Team '+(p%2+1):'Score '+s.scores[p]}</p>
      <p className="text-xs">{h.length} cards</p>
      {scat&&s.revealed&&<div className="flex justify-center gap-1 flex-wrap mt-1">{h.map(c=><CardFace key={c.id} card={c} small/>)}</div>}
     </div>)}
    </div>
    <div className="rounded-xl bg-[#1B3B2B]/95 border border-[#D8B67A]/65 p-2 shrink-0">
     {forty?<><p className="font-semibold text-center">Trump {SUIT_META[s.trump].symbol} {SUIT_META[s.trump].plural} · Tricks {s.trickCounts[0]}–{s.trickCounts[1]}</p><div className="flex items-center justify-center gap-2 sm:gap-5 mt-3 flex-wrap">{(s.trick.length?s.trick:s.lastTrick).map(t=><div key={t.card.id} className="text-center"><CardFace card={t.card} trump={s.trump} small/><p className="text-xs mt-1">{name(t.seat)}</p></div>)}{!s.trick.length&&!s.lastTrick.length&&<p className="text-sm py-5">Waiting for first lead.</p>}</div>{!s.trick.length&&s.lastTrick.length>0&&<p className="text-xs text-center mt-2">Previous trick</p>}</>:<div className="flex justify-center items-center gap-2">
      <div className="text-center"><CardBack size="xs"/><p className="text-xs mt-1">{s.stock.length} off stock</p></div>
      <div className="text-center">{top?<CardFace card={top} small/>:<div className="w-11 h-[62px] border border-dashed rounded-lg"/>}<p className="text-xs mt-1">Discard · {s.discards.length}</p></div>
      {crazy&&<div><p className="text-lg font-semibold">{SUIT_META[s.calledSuit].symbol} {SUIT_META[s.calledSuit].plural}</p>{s.penalty>0&&<p className="text-[#FFD29D] font-bold">Pick up {s.penalty}</p>}</div>}
      {scat&&s.knocked!==null&&<p>{name(s.knocked)} knocked</p>}
      {bitch&&lastLay&&<div className="rounded-lg border border-[#EEC987]/65 p-1 min-w-0 flex-1 max-w-[280px]" aria-label="Most recent collection play">
       <p className="text-xs font-semibold text-center truncate" title={name(lastLay.seat)}>{name(lastLay.seat)} last laid</p>
       <div className="flex gap-1 overflow-x-auto min-w-0">{lastLay.cards.map(c=><CardFace key={c.id} card={c} small/>)}</div>
      </div>}

     </div>}
     <p role="status" aria-live="polite" className="text-center mt-1 text-xs sm:text-sm font-medium">{s.message}</p>
    </div>
    {bitch&&<section className="family-collection-pane mt-2">
     <h2 className="font-display font-semibold text-sm mb-1">Collections on the table</h2>
     {s.phase!=='play'&&<div className="mb-2 rounded-xl bg-[#FCF8EE] text-[#241913] p-4"><h3 className="font-display text-xl font-bold">Hand scoring</h3><p className="text-sm mt-1">Collected points minus points left in hand. Negative scores carry forward.</p><div className="overflow-x-auto"><table className="w-full text-sm mt-3 text-right tabular-nums"><thead><tr className="border-b border-[#3B261B]/20"><th className="text-left py-2">Player</th><th>Collected</th><th>Held</th><th>Hand net</th><th>Total</th></tr></thead><tbody>{s.hands.map((_,p)=>{const r=bitchScore(s,p);return <tr key={p} className="border-b border-[#3B261B]/10"><td className="text-left py-2 font-semibold">{name(p)}</td><td>{r.collected}</td><td>−{r.held}</td><td className={r.net<0?'text-[#9F2A22] font-semibold':'font-semibold'}>{signed(r.net)}</td><td className={s.scores[p]<0?'text-[#9F2A22]':''}>{s.scores[p]}</td></tr>})}</tbody></table></div></div>}
     <div className="grid grid-cols-2 gap-1.5">{s.melds.map((ms,p)=><div key={p} className="bg-[#241711]/75 rounded-lg border border-[#DFD3BA]/35 p-2 min-w-0">
      <div className="flex flex-wrap justify-between gap-1 text-xs"><strong>{p===0?'Your collection':name(p)+'’s collection'}</strong><span>{bitchScore(s,p).collected} points</span></div>
      {ms.map((m,i)=><div key={i} className="mt-1 rounded-lg bg-[#1B3B2B]/65 p-1"><div className="flex gap-1 overflow-x-auto">{m.cards.map(c=><CardFace key={c.id} card={c} small/>)}</div><p className="mt-1 text-xs">{m.cards.map(c=>c.rank==='Joker'?'Joker':c.rank+SUIT_META[c.suit].symbol).join(' · ')}</p></div>)}
      {!ms.length&&<p className="text-xs opacity-75 mt-2">No cards laid yet</p>}
     </div>)}</div>

    </section>}
    </section>
    <section className="family-hand-pane p-2 sm:p-3 rounded-xl bg-[#FCF8EE] text-[#241913]" aria-label="Your hand"><div className="family-hand-heading flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-bold">Your hand {scat&&!s.drawn?'· '+scatValue(s.hands[0]):count?'· Level '+s.levels[0]:''}</h2><div className="flex items-center gap-2"><button type="button" className={secondary+' text-xs'} disabled={!session.history.length} onClick={undo} title="Undo your last move, including any computer replies"><Undo2 className="inline w-4 h-4 mr-1"/> Undo</button><p className="text-sm text-[#5D4A3C]">{human?'Your turn':s.phase==='play'?name(s.turn)+'’s turn':'Hand complete'}</p></div></div>
     {bitch&&<div className="family-hand-score mb-1"><div className="flex gap-2 flex-wrap text-sm font-medium"><span>Collected: {bitchScore(s,0).collected}</span><span>− In hand: {bitchScore(s,0).held}</span><span className={bitchScore(s,0).net<0?'font-bold text-[#9F2A22]':'font-bold'}>= {signed(bitchScore(s,0).net)}{s.phase==='play'?' if hand ended now':''}</span></div></div>}
     {human&&bitch?<section className="mb-2 rounded-lg border border-[#1B3B2B]/35 bg-[#E9EEDC] p-2"><h3 className="font-display text-sm font-bold">{s.drawn?'2. Lay cards or discard to finish':'1. Choose where to pick up cards'}</h3>
     <div className="flex flex-wrap gap-1 mt-1">{!s.drawn?<><button className={btn} onClick={()=>act({type:'draw'})}>Pick from deck</button><button className={secondary} disabled={!canPile(s,0)} onClick={()=>act({type:'pile'})}>Take the pile</button></>:<><button className={btn} disabled={!canMeld(s,0,chosen)} onClick={()=>act({type:'meld',ids:chosen})}>Lay to collection ({chosen.length})</button><button className={secondary} disabled={chosen.length!==1} onClick={()=>act({type:'discard',id:chosen[0]})}>Discard · End turn</button></>}</div>
     {s.drawn&&chosen.length>0&&!canMeld(s,0,chosen)&&<p className="text-xs mt-1 text-[#5D4A3C]">{!s.opened[0]?'Open with at least three natural matching cards.':'Select matching ranks, using any number of 2s as wild cards to make a set of at least three; or add to an existing set.'}</p>}
     {!s.drawn&&!canPile(s,0)&&<p className="text-xs mt-2 text-[#5D4A3C]">{!s.opened[0]?'Lay a natural set first to open your collection.':s.discards.length<3?'The draft rule requires at least three cards in the pile.':'You need two matching natural cards for the top discard, and no matching set already laid.'}</p>}
     </section>:<p className="text-sm mt-1 mb-3">{instruction}</p>}
     <button type="button" className="text-xs font-semibold underline self-start min-h-8" onClick={()=>setShowOrganizer(v=>!v)} aria-expanded={showOrganizer}>{showOrganizer?'Hide hand organizer':'Organize hand'}</button>
     {showOrganizer&&<HandOrderControls organizer={organizer}/>}
     <div className="family-hand-cards flex gap-2 pt-3 pb-2">{organizer.ordered.map(c=><CardFace key={c.id} card={c} hand selected={chosen.includes(c.id)||suitChoice===c.id} legal={!human||legalPlay(s,0,c)} trump={forty?s.trump:undefined} onClick={human?()=>choose(c):undefined}/>)}</div>
     {suitChoice&&human&&<div className="mt-4 bg-[#EFE4CE] rounded-lg p-3"><p className="font-bold mb-2">Choose the next suit</p><div className="flex gap-2 flex-wrap">{SUIT_ORDER.map(suit=><button key={suit} className={secondary} onClick={()=>act({type:'play',id:suitChoice,suit,called})}>{SUIT_META[suit].symbol} {SUIT_META[suit].plural}</button>)}<button className={secondary} onClick={()=>setSuitChoice(null)}>Cancel</button></div></div>}
     {error&&<p role="alert" className="text-[#9F2A22] text-sm mt-2">{error}</p>}
     {human&&(crazy||scat&&!s.drawn)&&<div className="flex flex-wrap gap-2 items-center mt-2">
      {crazy&&<><button className={btn} onClick={()=>act({type:'draw'})}>Draw {s.penalty||1}</button><label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={called} onChange={e=>setCalled(e.target.checked)}/> Call last card</label></>}
      {scat&&!s.drawn&&<><button className={btn} onClick={()=>act({type:'draw'})}>Draw stock</button><button className={secondary} disabled={!top} onClick={()=>act({type:'pile'})}>Take discard</button><button className={secondary} disabled={s.knocked!==null} onClick={()=>act({type:'knock'})}>Knock</button>{s.firstTurn&&<button className={secondary} onClick={()=>act({type:'roll'})}>Roll hand</button>}</>}

     </div>}
     {s.phase==='round-end'&&<button className={btn+' mt-4'} onClick={()=>act({type:'next'})}>Deal next hand</button>}
     {s.phase==='game-over'&&<button className={btn+' mt-4'} onClick={()=>{setSession(newFamilySession(gameId,playerNames));clearSelection();}}>Play again</button>}
    </section>
    </div>
   </div>
  </div>
 </main>;
}
