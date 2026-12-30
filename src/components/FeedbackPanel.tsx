import { useState } from 'react';
import { MessageSquare, X, Download } from 'lucide-react';
import { GameId } from '../game/types';
import { getGameById } from '../game/registry';
import { safeReadJSON, safeWriteJSON } from '../game/storage';
const key='nans.feedback.v1';
const categories=['Rule correction','Add feature','Change feature','Improve feature','Remove feature','Bug / problem','Other'] as const;
type Feedback={id:string;game:GameId;category:typeof categories[number];name:string;note:string;createdAt:string;delivery:'pending'|'received'};
const input='w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] p-3 text-sm';
const btn='touch-target rounded-lg px-4 py-2 font-semibold text-sm bg-[#1B3B2B] text-white disabled:opacity-50';
const secondary='touch-target rounded-lg px-3 py-2 border border-[#3B261B]/25 bg-[#FFFDF8] text-sm font-semibold';
const read=()=>safeReadJSON<Feedback[]>(key,[],(v):v is Feedback[]=>Array.isArray(v)&&v.every(x=>x&&typeof x.id==='string'&&typeof x.note==='string')).value;
const persist=(notes:Feedback[])=>safeWriteJSON(key,notes);
function download(notes:unknown,filename:string){const u=URL.createObjectURL(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=filename;a.click();window.setTimeout(()=>URL.revokeObjectURL(u),1000);}
export function FeedbackPanel({gameId,onClose}:{gameId:GameId;onClose:()=>void}){
 const [notes,setNotes]=useState(read),[cat,setCat]=useState<Feedback['category']>('Rule correction'),[name,setName]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[admin,setAdmin]=useState('');
 const game=getGameById(gameId),list=notes.filter(n=>n.game===gameId);
 const legacy=safeReadJSON<Record<string,string>>('nans.ruleNotes.v1',{}).value?.[gameId];
 async function send(n:Feedback){try{const {delivery,...payload}=n;const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!r.ok)return false;return (await r.json()).received===true;}catch{return false;}}
 async function submit(e:React.FormEvent){e.preventDefault();if(!note.trim()||busy)return;setBusy(true);setNotice('');
   const n:Feedback={id:typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),game:gameId,category:cat,name:name.trim(),note:note.trim(),createdAt:new Date().toISOString(),delivery:'pending'};
   const next=[n,...read()];const saved=persist(next);setNotes(next);
   const received=await send(n);if(received){const updated=next.map(x=>x.id===n.id?{...x,delivery:'received' as const}:x);persist(updated);setNotes(updated);}
   if(received||saved){setNote('');setNotice(received?'Submitted to the feedback inbox. You can add another note.':'Saved on this device. Server unavailable; retry or export the note to share it.');}else setNotice('Could not save or send. Your text is still here; try again.');
   setBusy(false);
 }
 async function retry(){setBusy(true);let updated=[...read()];for(const n of updated.filter(n=>n.delivery==='pending'))if(await send(n))updated=updated.map(x=>x.id===n.id?{...x,delivery:'received'}:x);persist(updated);setNotes(updated);setBusy(false);setNotice(updated.some(n=>n.delivery==='pending')?'Some notes are still pending. Use Export to share them.':'All saved notes have been received.');}
 async function ownerExport(){setBusy(true);try{const r=await fetch('/api/feedback',{headers:{Authorization:'Bearer '+admin}});if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data))throw Error();download(data,'nans-family-feedback.json');setNotice('Server inbox downloaded.');setAdmin('');}catch{setNotice('Inbox unavailable or owner key incorrect.');}finally{setBusy(false);}}
 return <section className="max-w-4xl w-full mx-auto px-3 sm:px-6 my-3">
  <div className="bg-[#FCF8EE] border border-[#3B261B]/25 rounded-xl p-4 sm:p-6 shadow-sm">
  <div className="flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold"><MessageSquare className="inline w-5 h-5 mr-2"/> {game.name} feedback</h2><button type="button" onClick={onClose} className={secondary} aria-label="Close feedback"><X className="w-5 h-5"/></button></div>
  <p className="text-sm mt-2 mb-4 text-[#5D4A3C]">Help us get the family rules right. Please submit one suggestion or correction per note. Your note goes to the private owner inbox when the server is available; otherwise it stays here until you retry or share it. Avoid personal or sensitive information.</p>
  {legacy&&<div className="rounded-lg bg-[#EFE4CE] p-3 mb-3 text-sm"><strong>Earlier rule notebook (local)</strong><p className="whitespace-pre-wrap">{legacy}</p><button className={secondary} onClick={()=>{setNote(legacy.slice(0,2000));setCat('Rule correction');}}>Use as new note</button></div>}
  <form onSubmit={submit} className="grid gap-3">
    <label className="text-sm font-semibold">Type of feedback<select className={input} value={cat} onChange={e=>setCat(e.target.value as Feedback['category'])}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <label className="text-sm font-semibold">Your name (optional)<input className={input} value={name} maxLength={60} onChange={e=>setName(e.target.value)} placeholder="First name"/></label>
    <label className="text-sm font-semibold">One note at a time<textarea className={input} value={note} onChange={e=>setNote(e.target.value)} rows={4} maxLength={2000} required placeholder="What should we add, change, improve or remove?"/></label>
    <button className={btn} type="submit" disabled={busy||!note.trim()}>{busy?'Working…':'Submit note'}</button>
  </form>
  {notice&&<p className="mt-3 text-sm font-medium text-[#1B3B2B]" role="status">{notice}</p>}
  <div className="border-t border-[#3B261B]/15 mt-5 pt-4">
   <div className="flex flex-wrap justify-between gap-2 items-center"><h3 className="font-display text-lg font-semibold">Your submitted notes ({list.length})</h3><div className="flex flex-wrap gap-2"><button className={secondary} disabled={!list.length} onClick={()=>download(list,gameId+'-feedback.json')}><Download className="inline w-4 h-4 mr-1"/>Export this game</button><button className={secondary} disabled={!notes.some(n=>n.delivery==='pending')||busy} onClick={retry}>Retry pending</button></div></div>
   {!list.length&&<p className="text-sm mt-2 text-[#5D4A3C]">No notes submitted on this device yet.</p>}
   <div className="space-y-2 mt-3">{list.map(n=><article key={n.id} className="border border-[#3B261B]/15 rounded-lg bg-[#FFFDF8] p-3"><div className="flex justify-between flex-wrap gap-2"><strong className="text-sm">{n.category}</strong><span className="text-xs text-[#5D4A3C]">{n.delivery==='received'?'Received':'Pending on device'}</span></div><p className="text-sm whitespace-pre-wrap break-words mt-2">{n.note}</p><p className="text-xs mt-2 text-[#5D4A3C]">{n.name||'Anonymous'} · {new Date(n.createdAt).toLocaleString()}</p></article>)}</div>
   <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Owner tools</summary><div className="mt-2 flex flex-wrap gap-2"><button className={secondary} onClick={()=>download(notes,'nans-all-device-feedback.json')} disabled={!notes.length}>Export all device notes</button><input className={input} type="password" autoComplete="off" placeholder="Owner inbox key" value={admin} onChange={e=>setAdmin(e.target.value)}/><button className={btn} disabled={!admin||busy} onClick={ownerExport}>Download server inbox</button></div></details>
  </div>
  </div>
 </section>;
}
