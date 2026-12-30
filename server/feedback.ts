import type { IncomingMessage, ServerResponse } from 'node:http';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { timingSafeEqual } from 'node:crypto';
const games=new Set(['auction-120s','bitch','crazy-8s','crazy-8-countdowns','scat','45s']);
const categories=new Set(['Rule correction','Add feature','Change feature','Improve feature','Remove feature','Bug / problem','Other']);
const limits=new Map<string,{start:number;count:number}>();
function respond(res:ServerResponse,status:number,body:unknown){res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(body));}
export async function feedbackMiddleware(req:IncomingMessage,res:ServerResponse,next:()=>void){
 if(req.url?.split('?')[0]!=='/api/feedback'){next();return;}
 try{
 const dir=path.resolve(process.env.NANS_FEEDBACK_DIR||path.join(os.homedir(),'.nans-feedback'));
 if(req.method==='GET'){
 const key=process.env.NANS_FEEDBACK_OWNER_KEY;
 const actual=Buffer.from(req.headers.authorization||'');const expected=Buffer.from('Bearer '+(key||''));
 if(!key||actual.length!==expected.length||!timingSafeEqual(actual,expected)){respond(res,401,{error:'Unauthorized'});return;}
 await mkdir(dir,{recursive:true});const entries=await readdir(dir);const records=[];
 for(const file of entries.filter(f=>/^[a-zA-Z0-9-]+\.json$/.test(f))){try{records.push(JSON.parse(await readFile(path.join(dir,file),'utf8')));}catch{}}
 respond(res,200,records);return;
 }
 if(req.method!=='POST'){respond(res,405,{error:'Method not allowed'});return;}
 if(!req.headers['content-type']?.includes('application/json')){respond(res,415,{error:'Expected JSON'});return;}
 const address=req.socket.remoteAddress||'unknown',now=Date.now();
 for(const [ip,r] of limits)if(now-r.start>3600000)limits.delete(ip);
 const r=limits.get(address)||{start:now,count:0};if(++r.count>100){respond(res,429,{error:'Try again later'});return;}limits.set(address,r);
 let body='';for await(const chunk of req){body+=String(chunk);if(Buffer.byteLength(body)>12000){respond(res,413,{error:'Note too large'});return;}}
 let n;try{n=JSON.parse(body);}catch{respond(res,400,{error:'Invalid JSON'});return;}
 if(!n||typeof n.id!=='string'||!/^[a-zA-Z0-9-]{8,80}$/.test(n.id)||!games.has(n.game)||!categories.has(n.category)||typeof n.note!=='string'||!n.note.trim()||n.note.length>2000||typeof n.name!=='string'||n.name.length>60||typeof n.createdAt!=='string'||!Number.isFinite(Date.parse(n.createdAt))){respond(res,400,{error:'Invalid note'});return;}
 const record={id:n.id,game:n.game,category:n.category,name:n.name.trim(),note:n.note.trim(),createdAt:n.createdAt,receivedAt:new Date().toISOString()};
 await mkdir(dir,{recursive:true});try{await writeFile(path.join(dir,n.id+'.json'),JSON.stringify(record),{flag:'wx',mode:0o600});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}
 respond(res,200,{received:true,id:n.id});
 }catch{respond(res,500,{error:'Unable to save feedback'});}
}
