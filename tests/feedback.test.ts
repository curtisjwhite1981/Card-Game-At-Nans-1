import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { mkdtemp, rm, readdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { feedbackMiddleware } from '../server/feedback';
const dir=await mkdtemp(path.join(os.tmpdir(),'nans-test-'));
process.env.NANS_FEEDBACK_DIR=dir;
process.env.NANS_FEEDBACK_OWNER_KEY='test-secret';
async function request(method:string,body?:unknown,auth?:string){
 const req=Object.assign(Readable.from(body?[JSON.stringify(body)]:[]),{url:'/api/feedback',method,headers:{'content-type':'application/json',authorization:auth},socket:{remoteAddress:'local'}});
 let result:any;const res={statusCode:0,setHeader(){},end(v:string){result={status:this.statusCode,body:JSON.parse(v)}}};
 await feedbackMiddleware(req as any,res as any,()=>{throw Error('route missed')});return result;
}
try{
 const n={id:'12345678-note1',game:'bitch',category:'Rule correction',note:'First note',name:'',createdAt:new Date().toISOString()};
 assert.equal((await request('POST',n)).status,200);
 assert.equal((await request('POST',{...n,id:'12345678-note2',note:'Second note'})).status,200);
 assert.equal((await request('POST',n)).status,200);
 assert.equal((await readdir(dir)).length,2);
 assert.equal((await request('GET')).status,401);
 const r=await request('GET',undefined,'Bearer test-secret');
 assert.equal(r.status,200);assert.equal(r.body.length,2);
 assert.equal((await request('POST',{...n,id:'../../etc/passwd'})).status,400);
 console.log('Feedback: separate submissions, duplicate retry, private export, invalid input passed.');
}finally{await rm(dir,{recursive:true,force:true});}
