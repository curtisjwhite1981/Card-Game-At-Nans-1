import { Action, Card, FamilyId, FamilyState, applyFamilyAction, newFamilyGame } from './familyEngine';
import { PlayerNames } from './playerNames';

type LastLay = {seat:number;cards:Card[]};
type Checkpoint = {state:FamilyState;lastLay:LastLay|null};
export type FamilySession = Checkpoint & {history:Checkpoint[]};
const HISTORY_LIMIT=20;

export function newFamilySession(game:FamilyId,names:PlayerNames):FamilySession {
 return {state:newFamilyGame(game,names),lastLay:null,history:[]};
}
function validState(value:unknown,game:FamilyId):value is FamilyState {
 if(!value||typeof value!=='object')return false;
 const s=value as FamilyState;
 return s.game===game&&Array.isArray(s.hands)&&s.hands.length===4&&s.hands.every(Array.isArray)
 &&Array.isArray(s.stock)&&Array.isArray(s.discards)&&Array.isArray(s.melds)&&s.melds.length===4
 &&s.melds.every(Array.isArray)&&Array.isArray(s.scores)&&s.scores.length===4
 &&['play','round-end','game-over'].includes(s.phase)&&Number.isInteger(s.round)&&s.turn>=0&&s.turn<4;
}
function validLastLay(value:unknown):value is LastLay|null {
 if(value===null)return true;
 if(!value||typeof value!=='object')return false;
 const l=value as LastLay;
 return Number.isInteger(l.seat)&&l.seat>=0&&l.seat<4&&Array.isArray(l.cards)&&l.cards.every(c=>c&&typeof c.id==='string'&&typeof c.rank==='string'&&typeof c.suit==='string');
}
// Store accompanying history with the existing state format, so current saves migrate without a redeal.
export function restoreFamilySession(value:unknown,game:FamilyId,names:PlayerNames):FamilySession {
 if(!validState(value,game))return newFamilySession(game,names);
 const {sessionHistory,sessionLastLay,...state}=value as FamilyState & {sessionHistory?:unknown;sessionLastLay?:unknown};
 const history=Array.isArray(sessionHistory)?sessionHistory.filter((h):h is Checkpoint=>!!h&&typeof h==='object'&&validState(h.state,game)&&validLastLay(h.lastLay)&&h.state.round===state.round&&h.state.turn===0).slice(-HISTORY_LIMIT):[];
 return {state:{...state,playerNames:names},lastLay:validLastLay(sessionLastLay)?sessionLastLay:null,history};
}
export function saveFamilySession(session:FamilySession) {
 return {...session.state,sessionHistory:session.history,sessionLastLay:session.lastLay};
}
function recentLay(old:FamilyState,next:FamilyState,previous:LastLay|null):LastLay|null {
 if(next.game!=='bitch'||old.round!==next.round)return null;
 for(let seat=0;seat<4;seat++){
  const oldIds=new Set(old.melds[seat].flatMap(m=>m.cards.map(c=>c.id)));
  const cards=next.melds[seat].flatMap(m=>m.cards).filter(c=>!oldIds.has(c.id));
  if(cards.length)return {seat,cards};
 }
 return previous;
}
export function advanceFamilySession(session:FamilySession,action:Action,actor:'human'|'bot'):FamilySession {
 const old=session.state;
 // Only the human's accepted moves become undo checkpoints. Computer replies are rolled back together.
 if(action.type==='next'?(actor!=='human'||old.phase!=='round-end'):(old.phase!=='play'||(actor==='human')!==(old.turn===0)))return session;
 const state=applyFamilyAction(old,action);
 if(state===old)return session;
 const history=state.round!==old.round||action.type==='next'?[]:actor==='human'?[...session.history,{state:old,lastLay:session.lastLay}].slice(-HISTORY_LIMIT):session.history;
 return {state,lastLay:recentLay(old,state,session.lastLay),history};
}
export function undoFamilyMove(session:FamilySession):FamilySession {
 const last=session.history.at(-1);
 if(!last)return session;
 // Names are preferences, not game actions; retain current labels when undoing.
 return {state:{...last.state,playerNames:session.state.playerNames},lastLay:last.lastLay,history:session.history.slice(0,-1)};
}
