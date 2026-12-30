import assert from 'node:assert/strict';
import { newFamilyGame, botAction, applyFamilyAction, scatValue, bitchValue, legalPlay, canMeld, Card, FamilyId } from '../src/game/familyEngine';
const c=(id:string,rank:Card['rank'],suit:Card['suit']='spades'):Card=>({id,rank,suit});
assert.equal(scatValue([c('1','3'),c('2','3','hearts'),c('3','3','clubs')]),30.5);
assert.equal(scatValue([c('1','A'),c('2','K'),c('3','Q')]),31);
assert.equal(bitchValue(c('1','Q')),100);
assert.equal(bitchValue(c('1','Joker')),50);
let count=newFamilyGame('crazy-8-countdowns');
count.hands[0]=[c('1','2','hearts'),c('2','9')];count.calledSuit='hearts';count.discards=[c('top','9','hearts')];count.turn=0;
count=applyFamilyAction(count,{type:'play',id:'1',called:true});
assert.equal(count.penalty,2);
count.hands[1]=[c('3','2','spades'),c('4','3')];
count=applyFamilyAction(count,{type:'play',id:'3',called:true});
assert.equal(count.penalty,6);
const before=count.hands[2].length;
count=applyFamilyAction(count,{type:'draw'});assert.equal(count.penalty,0);assert.equal(count.hands[2].length,before+6);
let roll=newFamilyGame('scat');roll.marks[0]=4;roll.hands=[[c('a','2'),c('b','3','hearts'),c('c','4','clubs')],[c('d','A'),c('e','K'),c('f','Q')],[c('g','J'),c('h','K'),c('i','Q')],[c('j','8'),c('k','8','hearts'),c('l','8','clubs')]];
roll=applyFamilyAction(roll,{type:'roll'});assert.equal(roll.marks[0],5);assert.equal(roll.freeLife,0);assert.equal(roll.phase,'round-end');
let b=newFamilyGame('bitch');b.hands[0]=[c('a','K'),c('b','K','hearts'),c('c','K','clubs'),c('d','5')];b.drawn=true;assert(canMeld(b,0,['a','b','c']));b=applyFamilyAction(b,{type:'meld',ids:['a','b','c']});assert.equal(b.melds[0][0].cards.length,3);assert.equal(b.opened[0],true);
let f=newFamilyGame('45s');assert.equal(f.hands.flat().length,20);assert.equal(f.stock.length,19);assert.equal(f.discards.length,1);
assert.equal(newFamilyGame('bitch').hands.flat().length,52);
assert.equal(newFamilyGame('crazy-8s').hands.flat().length,20);
assert.equal(newFamilyGame('crazy-8-countdowns').hands.flat().length,32);
for(const game of ['bitch','crazy-8s','crazy-8-countdowns','scat','45s'] as FamilyId[]){
 let completed=0;let steps=0;for(let run=0;run<10;run++){let state=newFamilyGame(game);let i=0;for(;i<30000&&state.phase!=='game-over';i++){
   const next=applyFamilyAction(state,state.phase==='round-end'?{type:'next'}:botAction(state));
   assert.notEqual(next,state,game+' bot stalled at '+state.phase+' seat '+state.turn);
   state=next;
 }steps+=i;if(state.phase==='game-over')completed++;}
 console.log(game+': '+completed+'/10 completed, '+steps+' actions');
 assert.equal(completed,10,game+' games must finish');
}
console.log('Family game acceptance passed.');
