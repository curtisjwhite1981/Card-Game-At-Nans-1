import { SUIT_ORDER, Rank, Suit } from './types';
export type HandCard = {id:string;rank:Rank|'Joker';suit:Suit};
export type HandOrderMode = 'suit'|'rank'|'trump'|'manual';
export type HandPreference = {mode:HandOrderMode;ids:string[]};
const order=['A','2','3','4','5','6','7','8','9','10','J','Q','K','Joker'];
export function arrangeHand<T extends HandCard>(cards:readonly T[], preference:HandPreference, trumpSort?:(cards:readonly T[])=>T[]):T[]{
 if(preference.mode==='manual'){
  const ids=new Map(preference.ids.map((id,i)=>[id,i]));
  return [...cards].sort((a,b)=>(ids.get(a.id)??Number.MAX_SAFE_INTEGER)-(ids.get(b.id)??Number.MAX_SAFE_INTEGER));
 }
 if(preference.mode==='trump'&&trumpSort)return trumpSort(cards);
 const byRank=(a:T,b:T)=>order.indexOf(a.rank)-order.indexOf(b.rank);
 const bySuit=(a:T,b:T)=>SUIT_ORDER.indexOf(a.suit)-SUIT_ORDER.indexOf(b.suit);
 return [...cards].sort((a,b)=>a.rank==='Joker'&&b.rank!=='Joker'?1:b.rank==='Joker'&&a.rank!=='Joker'?-1:preference.mode==='rank'?byRank(a,b)||bySuit(a,b):bySuit(a,b)||byRank(a,b));
}
export function moveHandCard(ids:readonly string[],id:string,direction:-1|1):string[]{
 const result=[...ids],i=result.indexOf(id),j=i+direction;
 if(i>=0&&j>=0&&j<result.length)[result[i],result[j]]=[result[j],result[i]];
 return result;
}
