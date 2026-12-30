import { createAuctionDeck, compareCardsInHand, effectiveSuit, isTrumpCard, trumpRankIndex } from './auction120s/cards';
import { DEFAULT_PLAYER_NAMES, PlayerNames } from './playerNames';
import { GameId, Rank, Suit, SUIT_ORDER, RANK_NAMES } from './types';

export type FamilyId = Exclude<GameId, 'auction-120s'>;
export type Card = {id:string; rank:Rank|'Joker'; suit:Suit};
export type Action = {type:'play'|'draw'|'pass'|'knock'|'roll'|'meld'|'pile'|'discard'|'next'; id?:string; ids?:string[]; suit?:Suit; called?:boolean};
type Trick = {seat:number;card:Card};
type Meld = {rank:Card['rank']; cards:Card[]};
export type FamilyState = {
  game:FamilyId; playerNames?:PlayerNames; turn:number; dealer:number; round:number; hands:Card[][]; stock:Card[]; discards:Card[];
  scores:number[]; levels:number[]; marks:number[]; freeLife:number|null; trump:Suit; calledSuit:Suit;
  wildLead:boolean; penalty:number; passes:number; drawn:boolean; phase:'play'|'round-end'|'game-over';
  winner:number|null; message:string; trick:Trick[]; lastTrick:Trick[]; bestTrump:Trick|null; trickCounts:number[];
  melds:Meld[][]; opened:boolean[]; knocked:number|null; lastTurns:number; firstTurn:boolean; revealed:boolean;
};
export const NAMES=DEFAULT_PLAYER_NAMES;
const names=(s:FamilyState)=>s.playerNames??NAMES;
const ranks=Object.keys(RANK_NAMES) as Rank[];
const n=4;
export function shuffle<T>(cards:T[]):T[]{const a=[...cards]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deck(copies=1,jokers=false):Card[]{let a:Card[]=[];for(let k=0;k<copies;k++){for(const suit of SUIT_ORDER)for(const rank of ranks)a.push({id:k+'-'+suit+'-'+rank,suit,rank});if(jokers)for(let j=0;j<2;j++)a.push({id:k+'-joker-'+j,suit:'spades',rank:'Joker'});}return shuffle(a);}
const next=(s:number,step=1)=>(s+step)%n;
const cardName=(c:Card)=>c.rank==='Joker'?'Joker':c.rank+' of '+c.suit;
const countdown=(g:FamilyId)=>g==='crazy-8-countdowns';
const crazy=(g:FamilyId)=>g==='crazy-8s'||countdown(g);
const wild=(s:FamilyState,p:number,c:Card)=>c.rank===(countdown(s.game)?(s.levels[p]===1?'A':String(s.levels[p])):'8');
const top=(s:FamilyState)=>s.discards.at(-1);
function drawCards(s:FamilyState,p:number,count:number){let got=0;for(let i=0;i<count;i++){if(s.game!=='bitch'&&!s.stock.length&&s.discards.length>1){s.stock=shuffle(s.discards.splice(0,s.discards.length-1));}const c=s.stock.pop();if(!c)break;s.hands[p].push(c);got++;}return got;}
const take=(s:FamilyState,p:number,id:string)=>{const i=s.hands[p].findIndex(c=>c.id===id);return i<0?undefined:s.hands[p].splice(i,1)[0];};
const alive=(s:FamilyState,p:number)=>s.game!=='scat'||s.marks[p]<(s.freeLife===p?6:5);
function nextAlive(s:FamilyState,p:number){for(let i=1;i<=n;i++)if(alive(s,next(p,i)))return next(p,i);return p;}
function finish(s:FamilyState,w:number,message:string){s.phase='game-over';s.winner=w;s.message=message;}
function roundEnd(s:FamilyState,message:string){s.phase='round-end';s.message=message;}
function freshRound(s:FamilyState):FamilyState{
 const g=s.game; const stock=g==='45s'?shuffle(createAuctionDeck()):g==='bitch'?deck(2,true):deck();
 const handSize=g==='bitch'?13:g==='scat'?3:g==='crazy-8-countdowns'?8:5;
 const t:FamilyState={...s,turn:0,hands:Array.from({length:n},()=>[]),stock,discards:[],wildLead:false,penalty:0,passes:0,drawn:false,phase:'play',winner:null,message:'',trick:[],lastTrick:[],bestTrump:null,trickCounts:[0,0],melds:Array.from({length:n},()=>[]),opened:[false,false,false,false],knocked:null,lastTurns:0,firstTurn:true,revealed:false};
 t.turn=nextAlive(t,t.dealer);
 for(let i=0;i<handSize;i++)for(let j=1;j<=n;j++){const p=next(t.dealer,j);if(alive(t,p)&&(g!=='crazy-8-countdowns'||i<t.levels[p]))t.hands[p].push(t.stock.pop()!);}
 if(g==='45s'){const c=t.stock.pop()!; t.discards=[c];t.trump=c.suit;}
 else {let c=t.stock.pop()!;if(crazy(g)){while(c.rank==='8'||(countdown(g)&&['2','J'].includes(c.rank))){t.stock.unshift(c);c=t.stock.pop()!;}}t.discards=[c];t.calledSuit=c.suit;}
 t.message=names(t)[t.turn]+' to play.';
 return t;
}
export function newFamilyGame(game:FamilyId,playerNames:PlayerNames=[...DEFAULT_PLAYER_NAMES]):FamilyState{return freshRound({game,playerNames, dealer:3,round:1,scores:[0,0,0,0],levels:[8,8,8,8],marks:[0,0,0,0],freeLife:null,trump:'spades',calledSuit:'spades'} as FamilyState);}
function legal45(s:FamilyState,p:number,c:Card):boolean{
 if(!s.trick.length)return true;
 const hand=s.hands[p] as import('./types').PlayingCard[],card=c as import('./types').PlayingCard;
 const led=s.trick[0].card as import('./types').PlayingCard;
 const suit=effectiveSuit(led,s.trump);
 if(suit!==s.trump)return isTrumpCard(card,s.trump)||effectiveSuit(card,s.trump)===suit||!hand.some(x=>effectiveSuit(x,s.trump)===suit);
 if(isTrumpCard(card,s.trump))return true;
 const li=trumpRankIndex(led,s.trump);
 return !hand.some(x=>isTrumpCard(x,s.trump)&&(trumpRankIndex(x,s.trump)>2||trumpRankIndex(x,s.trump)>li));
}
export function legalPlay(s:FamilyState,p:number,c:Card):boolean{
 if(s.phase!=='play'||s.turn!==p)return false;
 if(s.game==='45s')return legal45(s,p,c);
 if(crazy(s.game)){if(s.penalty)return c.rank==='2';return wild(s,p,c)||c.suit===s.calledSuit||(!s.wildLead&&c.rank===top(s)?.rank);}
 return true;
}
export function scatValue(cards:Card[]):number{
 if(cards.length===3&&cards.every(c=>c.rank===cards[0].rank))return 30.5;
 const v=(c:Card)=>c.rank==='A'?11:Math.min(10,Number(c.rank)||10);
 return Math.max(...SUIT_ORDER.map(s=>cards.filter(c=>c.suit===s).reduce((a,c)=>a+v(c),0)));
}
export function bitchValue(c:Card):number{return c.rank==='Joker'?50:c.rank==='Q'&&c.suit==='spades'?100:c.rank==='2'?25:c.rank==='A'?20:['10','J','Q','K'].includes(c.rank)?10:5;}
function crazyValue(c:Card){return c.rank==='8'?50:c.rank==='A'?1:['J','Q','K'].includes(c.rank)?10:Number(c.rank);}
function endCrazy(s:FamilyState){s.hands.forEach((h,p)=>s.scores[p]+=h.reduce((a,c)=>a+crazyValue(c),0));const min=Math.min(...s.scores);const winners=s.scores.map((x,p)=>x===min?p:-1).filter(p=>p>=0);if(Math.max(...s.scores)>=100&&winners.length===1)finish(s,winners[0],names(s)[winners[0]]+' wins with the lowest score.');else roundEnd(s,'Hand finished. Remaining-card points added.');}
export function bitchScore(s:FamilyState,p:number){const collected=s.melds[p].flatMap(m=>m.cards).reduce((a,c)=>a+bitchValue(c),0),held=s.hands[p].reduce((a,c)=>a+bitchValue(c),0);return {collected,held,net:collected-held};}
function endBitch(s:FamilyState){s.hands.forEach((_,p)=>s.scores[p]+=bitchScore(s,p).net);const max=Math.max(...s.scores);const w=s.scores.indexOf(max);if(max>=2000&&s.scores.filter(x=>x===max).length===1)finish(s,w,names(s)[w]+' wins with '+max+' points.');else roundEnd(s,'Hand finished. Laid points minus cards held.');}
function mark(s:FamilyState,p:number,k:number){for(let i=0;i<k;i++){if(!alive(s,p))break;s.marks[p]++;if(s.marks[p]===5&&s.freeLife===null)s.freeLife=p;}}
function endScat(s:FamilyState){const seats=[0,1,2,3].filter(p=>alive(s,p));const values=seats.map(p=>scatValue(s.hands[p]));s.revealed=true;const k=s.knocked;
 if(k!==null&&seats.filter(p=>p!==k).every(p=>scatValue(s.hands[p])>scatValue(s.hands[k])))mark(s,k,2);
 else {const low=Math.min(...values);for(const p of seats)if(scatValue(s.hands[p])===low)mark(s,p,1);}
 const remaining=seats.filter(p=>alive(s,p));const message=seats.map(p=>names(s)[p]+': '+scatValue(s.hands[p])).join(' · ');
 if(remaining.length===1)finish(s,remaining[0],message+' — '+names(s)[remaining[0]]+' wins!');
 else if(!remaining.length){finish(s,-1,message+' — tied game.');}
 else roundEnd(s,message+' — marks recorded.');
}
function advanceScat(s:FamilyState){s.firstTurn=false;s.drawn=false;if(s.knocked!==null&&--s.lastTurns<=0){endScat(s);return;}s.turn=nextAlive(s,s.turn);}
function finish45(s:FamilyState){s.scores[0]+=s.trickCounts[0]*5;s.scores[1]+=s.trickCounts[1]*5;if(s.bestTrump)s.scores[s.bestTrump.seat%2]+=5;const a=s.scores[0],b=s.scores[1];if(Math.max(a,b)>=45&&a!==b)finish(s,a>b?0:1,(a>b?names(s)[0]+' & '+names(s)[2]:names(s)[1]+' & '+names(s)[3])+' wins!');else roundEnd(s,'Five tricks scored; best trump bonus awarded.');}
export function canPile(s:FamilyState,p:number){const c=top(s);return s.game==='bitch'&&!s.drawn&&s.opened[p]&&s.discards.length>=3&&!!c&&c.rank!=='Joker'&&c.rank!=='2'&&!s.melds[p].some(m=>m.rank===c.rank)&&s.hands[p].filter(x=>x.rank===c.rank).length>=2;}
function meldChoice(s:FamilyState,p:number,ids:string[]):{rank:Card['rank'];cards:Card[];existing?:Meld}|null{
 const unique=[...new Set(ids)];const cards=unique.map(id=>s.hands[p].find(c=>c.id===id));if(!cards.length||cards.some(c=>!c))return null;const cs=cards as Card[];
 if(s.opened[p]&&cs.every(c=>c.rank==='Joker'))return {rank:'Joker',cards:cs};
 if(cs.some(c=>c.rank==='Joker'))return null;
 const natural=cs.filter(c=>c.rank!=='2');const rank=natural[0]?.rank??'2';
 if(natural.some(c=>c.rank!==rank))return null;
 const existing=s.melds[p].find(m=>m.rank===rank);
 if(!s.opened[p])return cs.length>=3&&cs.every(c=>c.rank===cs[0].rank)&&cs[0].rank!=='2'?{rank,cards:cs}:null;
 if(existing)return {rank,cards:cs,existing};
 // Once opened, any number of 2s can stand in for matching cards.
 if(cs.length>=3)return {rank,cards:cs};
 return null;
}
export function canMeld(s:FamilyState,p:number,ids:string[]){return s.game==='bitch'&&s.drawn&&!!meldChoice(s,p,ids);}
export function applyFamilyAction(state:FamilyState,a:Action):FamilyState {
 const s=structuredClone(state),p=s.turn,g=s.game;
 if(a.type==='next'&&s.phase==='round-end')return freshRound({...s,round:s.round+1,dealer:next(s.dealer)});
 if(s.phase!=='play')return state;
 const c=s.hands[p].find(x=>x.id===a.id);
 if(crazy(g)){
   if(a.type==='draw'){
     const amount=s.penalty||1;const got=drawCards(s,p,amount);s.message=names(s)[p]+' drew '+got+' card(s).';
     if(s.penalty){s.penalty=0;s.turn=next(p);s.passes=0;}
     else if(!got){s.passes++;s.turn=next(p);if(s.passes>=n){if(countdown(g))return freshRound({...s,round:s.round+1,dealer:next(s.dealer)});endCrazy(s);}}else s.passes=0;
   }else if(a.type==='play'&&c&&legalPlay(s,p,c)){
     const isWild=wild(s,p,c);if(isWild&&!a.suit)return state;
     take(s,p,c.id);s.discards.push(c);s.wildLead=isWild;s.calledSuit=isWild?a.suit!:c.suit;s.passes=0;
     if(countdown(g)&&c.rank==='2')s.penalty+=c.suit==='spades'?4:2;
     s.message=names(s)[p]+' played '+cardName(c)+(isWild?' — called '+s.calledSuit:'')+'.';
     if(!s.hands[p].length){if(countdown(g)){s.levels[p]--;if(!s.levels[p]){finish(s,p,names(s)[p]+' counted down to zero!');return s;}const got=drawCards(s,p,s.levels[p]);if(got<s.levels[p])return freshRound({...s,round:s.round+1,dealer:next(s.dealer)});s.message+=' Down to '+s.levels[p]+'!';}else{endCrazy(s);return s;}}
     else if(s.hands[p].length===1&&!a.called){drawCards(s,p,2);s.message+=' Missed last-card call: draw two.';}
     s.turn=next(p,countdown(g)&&c.rank==='J'?2:1);
   }else return state;
 }else if(g==='45s'){
   if(a.type!=='play'||!c||!legal45(s,p,c))return state;
   take(s,p,c.id);s.trick.push({seat:p,card:c});s.message=names(s)[p]+' played '+cardName(c)+'.';
   if(isTrumpCard(c as import('./types').PlayingCard,s.trump)&&(!s.bestTrump||trumpRankIndex(c as import('./types').PlayingCard,s.trump)<trumpRankIndex(s.bestTrump.card as import('./types').PlayingCard,s.trump)))s.bestTrump={seat:p,card:c};
   if(s.trick.length===4){const led=effectiveSuit(s.trick[0].card as import('./types').PlayingCard,s.trump);const w=s.trick.reduce((best,x)=>compareCardsInHand(x.card as import('./types').PlayingCard,best.card as import('./types').PlayingCard,s.trump,led,false)>0?x:best);s.trickCounts[w.seat%2]++;s.lastTrick=s.trick;s.trick=[];s.turn=w.seat;s.message=names(s)[w.seat]+' won the trick.';if(!s.hands[p].length)finish45(s);}
   else s.turn=next(p);
 }else if(g==='scat'){
   if(a.type==='roll'&&s.firstTurn&&!s.drawn){endScat(s);}
   else if(a.type==='knock'&&!s.drawn&&s.knocked===null){s.knocked=p;s.lastTurns=[0,1,2,3].filter(i=>alive(s,i)).length;s.message=names(s)[p]+' knocked. Everyone else gets one last turn.';advanceScat(s);}
   else if((a.type==='draw'||a.type==='pile')&&!s.drawn){if(a.type==='pile'&&top(s))s.hands[p].push(s.discards.pop()!);else if(!drawCards(s,p,1)){endScat(s);return s;}s.drawn=true;s.message=names(s)[p]+' drew. Discard one.';}
   else if(a.type==='discard'&&s.drawn&&c){take(s,p,c.id);s.discards.push(c);s.message=names(s)[p]+' discarded '+cardName(c)+'.';if(scatValue(s.hands[p])===31)endScat(s);else advanceScat(s);}
   else return state;
 }else{
   if(a.type==='draw'&&!s.drawn){if(!drawCards(s,p,1)){endBitch(s);return s;}s.drawn=true;s.message=names(s)[p]+' drew a card.';}
   else if(a.type==='pile'&&canPile(s,p)){const card=s.discards.pop()!;const matches=s.hands[p].filter(x=>x.rank===card.rank).slice(0,2);matches.forEach(x=>take(s,p,x.id));s.melds[p].push({rank:card.rank,cards:[...matches,card]});s.hands[p].push(...s.discards);s.discards=[];s.drawn=true;s.message=names(s)[p]+' picked up the pile.';}
   else if(a.type==='meld'&&s.drawn){const m=meldChoice(s,p,a.ids??[]);if(!m)return state;m.cards.forEach(x=>take(s,p,x.id));if(m.existing)m.existing.cards.push(...m.cards);else s.melds[p].push({rank:m.rank,cards:m.cards});s.opened[p]=true;s.message=names(s)[p]+' laid '+m.cards.length+' cards.';if(!s.hands[p].length)endBitch(s);}
   else if(a.type==='discard'&&s.drawn&&c){take(s,p,c.id);s.discards.push(c);s.message=names(s)[p]+' discarded '+cardName(c)+'.';if(!s.hands[p].length)endBitch(s);else{s.turn=next(p);s.drawn=false;}}
   else return state;
 }
 return s;
}
export function botAction(s:FamilyState):Action{
 const p=s.turn,h=s.hands[p],g=s.game;
 if(crazy(g)){const c=h.find(x=>legalPlay(s,p,x));if(!c)return{type:'draw'};const suit=[...SUIT_ORDER].sort((a,b)=>h.filter(x=>x.suit===b).length-h.filter(x=>x.suit===a).length)[0];return{type:'play',id:c.id,suit,called:true};}
 if(g==='45s'){const legal=h.filter(c=>legalPlay(s,p,c));return{type:'play',id:legal[0]?.id};}
 if(g==='scat'){
   if(!s.drawn){if(s.firstTurn&&scatValue(h)>=27)return{type:'roll'};if(s.knocked===null&&scatValue(h)>=24)return{type:'knock'};const c=top(s);if(c&&Math.max(...h.map(x=>scatValue([...h.filter(y=>y!==x),c])))>scatValue(h))return{type:'pile'};return{type:'draw'};}
   const best=[...h].sort((a,b)=>scatValue(h.filter(x=>x!==b))-scatValue(h.filter(x=>x!==a)))[0];return{type:'discard',id:best.id};
 }
 if(!s.drawn)return {type:canPile(s,p)?'pile':'draw'};
 for(const r of [...ranks,'Joker'] as Card['rank'][]){const group=h.filter(c=>c.rank===r);if(canMeld(s,p,group.map(c=>c.id)))return{type:'meld',ids:group.map(c=>c.id)};}
 if(s.opened[p]){for(const r of ranks){if(r==='2')continue;const same=h.filter(c=>c.rank===r),twos=h.filter(c=>c.rank==='2');const needed=Math.max(1,3-same.length);const mixed=[...same,...twos.slice(0,needed)];if(same.length>=1&&twos.length>=needed&&canMeld(s,p,mixed.map(c=>c.id)))return {type:'meld',ids:mixed.map(c=>c.id)};}}
 const discard=[...h].sort((a,b)=>{const strength=(c:Card)=>h.filter(x=>x.rank===c.rank).length*100+(c.rank==='2'||c.rank==='Joker'?200:0)+bitchValue(c);return strength(a)-strength(b);})[0];return{type:'discard',id:discard?.id};
}
export const isWild=wild;
