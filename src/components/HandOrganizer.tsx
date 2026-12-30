import { useEffect, useState } from 'react';
import { SUIT_META } from '../game/types';
import { arrangeHand, HandCard, HandOrderMode, HandPreference, moveHandCard } from '../game/handOrder';
import { safeReadJSON, safeWriteJSON } from '../game/storage';
const key='nans.handOrder.v1';
type Preferences=Record<string,HandPreference>;
export function useHandOrganizer<T extends HandCard>(cards:readonly T[],seatKey:string,defaultMode:HandOrderMode,trumpSort?:(cards:readonly T[])=>T[]){
 const [all,setAll]=useState<Preferences>(()=>safeReadJSON<Preferences>(key,{},(v):v is Preferences=>!!v&&typeof v==='object'&&!Array.isArray(v)).value);
 const pref=all[seatKey]??{mode:defaultMode,ids:[]};
 const ordered=arrangeHand(cards,pref,trumpSort);
 const [selection,setSelection]=useState('');
 const selected=ordered.some(c=>c.id===selection)?selection:ordered[0]?.id??'';
 const save=(p:HandPreference)=>setAll(old=>{const updated={...old,[seatKey]:p};safeWriteJSON(key,updated);return updated;});
 function change(mode:HandOrderMode){save({mode,ids:ordered.map(c=>c.id)});}
 function move(dir:-1|1){save({mode:'manual',ids:moveHandCard(ordered.map(c=>c.id),selected,dir)});}
 // Remember surviving order and append new cards, including those drawn after switching screens.
 const ids=ordered.map(c=>c.id);
 useEffect(()=>{if(pref.mode==='manual'&&ids.join('|')!==pref.ids.join('|'))save({mode:'manual',ids});},[seatKey,pref.mode,ids.join('|')]);
 return {ordered,mode:pref.mode,selected,setSelection,change,move,hasTrump:!!trumpSort};
}
type Organizer=ReturnType<typeof useHandOrganizer<HandCard>>;
export function HandOrderControls({organizer:o,dark=false}:{organizer:Organizer;dark?:boolean}){
 const control='touch-target rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] text-[#241913] px-3 py-2 text-sm';
 const index=o.ordered.findIndex(c=>c.id===o.selected);
 return <div className={'flex flex-wrap items-end gap-2 rounded-lg p-2 mb-3 '+(dark?'bg-[#241711]/70 text-[#FCF8EE]':'bg-[#EFE4CE] text-[#241913]')}>
  <label className="flex flex-col gap-1 text-xs font-semibold">Organize hand
   <select className={control} value={o.mode} onChange={e=>o.change(e.target.value as HandOrderMode)}>
    {o.hasTrump&&<option value="trump">Auto · Trump first</option>}<option value="suit">Auto · By suit</option><option value="rank">Auto · By rank</option><option value="manual">Manual</option>
   </select>
  </label>
  {o.mode==='manual'&&<><label className="flex flex-col gap-1 text-xs font-semibold">Card to move
   <select className={control} value={o.selected} onChange={e=>o.setSelection(e.target.value)} disabled={!o.ordered.length}>{o.ordered.map((c,i)=><option key={c.id} value={c.id}>{i+1}. {c.rank==='Joker'?'Joker':c.rank+SUIT_META[c.suit].symbol}</option>)}</select>
  </label><button type="button" className={control+' disabled:opacity-40'} disabled={index<=0} onClick={()=>o.move(-1)}>← Move left</button><button type="button" className={control+' disabled:opacity-40'} disabled={index<0||index>=o.ordered.length-1} onClick={()=>o.move(1)}>Move right →</button></>}
 </div>;
}
