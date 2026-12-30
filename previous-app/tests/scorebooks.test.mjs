import test from 'node:test';
import assert from 'node:assert/strict';
import {newBook,record,undo,result,validateBook} from '../src/scorebooks.js';
test('countdown updates only the player who emptied and stops at zero',()=>{
 let b=newBook('crazy-8-countdowns',2);
 for(let i=0;i<8;i++)b=record('crazy-8-countdowns',b,[-1,0]);
 assert.deepEqual(b.values,[0,8]);assert.match(result('crazy-8-countdowns',b),/Player 1 wins/);
 assert.throws(()=>record('crazy-8-countdowns',b,[-1,0]));
 assert.deepEqual(undo(b).values,[1,8]);
});
test('Scat awards exactly one free life and undo restores eligibility',()=>{
 let b=newBook('scat',3);
 for(let i=0;i<5;i++)b=record('scat',b,[1,0,0]);
 assert.equal(b.freeLife,0);assert.equal(undo(b).freeLife,null);
 for(let i=0;i<5;i++)b=record('scat',b,[0,1,0]);
 assert.equal(b.freeLife,0);assert.throws(()=>record('scat',b,[0,1,0]));
 b=record('scat',b,[1,0,0]);assert.match(result('scat',b),/Player 3/);
 assert.throws(()=>record('scat',b,[1,0,0]));
 assert.throws(()=>record('scat',newBook('scat'),[2,0,0,0]));
});
test('net Bitch scoring supports negative hands and undo',()=>{
 const b=record('bitch',newBook('bitch',2),[250,-75]);assert.deepEqual(b.values,[250,-75]);assert.deepEqual(undo(b).values,[0,0]);
 assert.throws(()=>record('bitch',b,[1.5,0]));
});
test('Crazy 8s identifies low score and ties at the draft limit',()=>{
 let b=record('crazy-8s',newBook('crazy-8s',3),[100,20,20]);assert.match(result('crazy-8s',b),/tied/);
 b=record('crazy-8s',b,[0,0,5]);assert.match(result('crazy-8s',b),/Player 2 wins/);
 assert.throws(()=>record('crazy-8s',b,[0,-1,0]));
});
test('45s does not invent a finish rule and validates saved state',()=>{
 const b=record('45s',newBook('45s'),[45,10]);assert.match(result('45s',b),/agreed finishing rule/);
 assert.ok(validateBook('45s',JSON.parse(JSON.stringify(b))));assert.equal(validateBook('45s',{...b,values:[NaN,0]}),false);assert.throws(()=>newBook('45s',4));
});
