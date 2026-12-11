const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {create} = require('./AccessCore.js');

const registration = {name:'Persona QA ficticia',company:'Empresa QA ficticia',optical:'Óptica QA ficticia',phone:'+34 000 000 000',city:'Ciudad QA',country:'País QA'};
const selection = {client:{name:'MUST NOT BE SAVED'},items:[
  {brand:'Alfred Kerbs',key:'AK-2-LORD-GR',sku:'AK-2-LORD-GR',name:'LORD',quantity:1,image:'https://alfred-kerbs-innova-eyewear.moisses.chatgpt.site/catalog/optical/lord/gr/frontal-AK-2-LORD_2_FRONT_GY.jpg'},
  {brand:'Silhouette',key:'4083-6130',sku:'4083-6130',name:'ANTIBES',quantity:2,image:'https://thalia-innova.com/innova-silhouette-catalogo/catalog/silhouette/antibes-4083/4083-6130/frame-0000.jpg'}
]};
function fixture(){
  let time=1800000000000;
  const rows=new Map(),outbox=[];
  const hash=s=>crypto.createHmac('sha256','isolated-fixture-key').update(s).digest('hex');
  const clone=v=>v==null?null:JSON.parse(JSON.stringify(v));
  const env={now:()=>time,hash,random:()=>crypto.randomBytes(32).toString('hex'),equal:(a,b)=>a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b)),
    lock:fn=>fn(),get:(table,key)=>clone(rows.get(table+':'+key)),put:(table,key,value)=>rows.set(table+':'+key,clone(value)),canSend:()=>true,send:mail=>outbox.push(mail)};
  const api=create(env);
  const call=input=>api.execute(input);
  const request=(email='a@example.invalid',extra={})=>call({action:'request',email,registration,...extra});
  const verify=(r,method='code')=>{let mail=outbox.find(m=>m.challenge===r.challenge);return call({action:'verify',challenge:r.challenge,[method]:mail[method]});};
  const login=(email)=>verify(request(email));
  return {call,request,verify,login,rows,outbox,env,advance:ms=>time+=ms};
}
test('email alone yields no profile, session or customer data; captured mail contains link and code',()=>{
  const f=fixture(),r=f.request();
  assert.deepEqual(Object.keys(r).sort(),['challenge','expiresIn','sent']);
  assert.equal([...f.rows.keys()].some(k=>k.startsWith('profiles:')||k.startsWith('sessions:')),false);
  assert.equal(f.outbox.length,1);
  assert.equal(f.outbox[0].to,'a@example.invalid');
  assert.match(f.outbox[0].code,/^\d{8}$/);
  assert.match(f.outbox[0].linkToken,/^[a-f0-9]{64}$/);
  assert.throws(()=>f.call({action:'active',email:'a@example.invalid'}),/not_signed_in/);
});
test('code and link are alternatives; consuming either invalidates both',()=>{
  for(const method of ['code','linkToken']){
    const f=fixture(),r=f.request(),s=f.verify(r,method);
    assert.equal(s.email,'a@example.invalid');
    assert.throws(()=>f.verify(r,method==='code'?'linkToken':'code'),/invalid_or_expired/);
    assert.equal(JSON.stringify([...f.rows.values()]).includes(s.token),false);
    assert.equal(JSON.stringify([...f.rows.values()]).includes(f.outbox[0].linkToken),false);
    assert.equal(JSON.stringify([...f.rows.values()]).includes('"'+f.outbox[0].code+'"'),false);
  }
});
test('expiry and five failed attempts reject valid credentials afterward',()=>{
  let f=fixture(),r=f.request();f.advance(600001);
  assert.throws(()=>f.verify(r),/invalid_or_expired/);
  f=fixture();r=f.request();
  for(let i=0;i<5;i++)assert.throws(()=>f.call({action:'verify',challenge:r.challenge,code:'bad'}),/invalid_or_expired/);
  assert.throws(()=>f.verify(r),/invalid_or_expired/);
});
test('resending invalidates previous credentials and throttles per address',()=>{
  const f=fixture(),old=f.request();
  assert.throws(()=>f.request(),/try_later/);
  f.advance(60001);const next=f.request();
  assert.throws(()=>f.verify(old),/invalid_or_expired/);
  f.verify(next);
  for(let i=0;i<3;i++){f.advance(60001);f.request();}
  f.advance(60001);assert.throws(()=>f.request(),/try_later/);
});
test('one latest selection syncs across two devices, with revision conflict and idempotent save',()=>{
  const f=fixture(),a=f.login();f.advance(60001);const b=f.login();
  const bClient=crypto.randomUUID();
  let save={action:'save',token:a.token,revision:0,mutationId:crypto.randomUUID(),clientId:crypto.randomUUID(),sequence:1,selection};
  assert.deepEqual(f.call(save),{saved:true,revision:1});
  assert.deepEqual(f.call(save),{saved:true,revision:1});
  const active=f.call({action:'active',token:b.token});
  assert.equal(active.selection.items[0].sku,'AK-2-LORD-GR');
  assert.equal(active.selection.items[1].sku,'4083-6130');
  assert.equal(active.selection.items[0].image,selection.items[0].image);
  assert.equal(active.selection.items[1].image,selection.items[1].image);
  assert.equal(active.selection.client,undefined);
  assert.equal(active.client,undefined);
  assert.throws(()=>f.call({...save,token:b.token,clientId:bClient,mutationId:crypto.randomUUID()}),/revision_conflict/);
  f.call({...save,token:b.token,clientId:bClient,revision:1,sequence:1,mutationId:crypto.randomUUID(),selection:{items:[]}});
  assert.equal(f.call({action:'active',token:a.token}).selection.items.length,0);
  assert.equal([...f.rows.keys()].filter(k=>k.startsWith('latest:')).length,1);
});
test('account identity comes only from the verified session; PDF profile requires explicit action',()=>{
  const f=fixture(),a=f.login('a@example.invalid'),b=f.login('b@example.invalid');
  f.call({action:'save',token:a.token,email:b.email,owner:b.email,revision:0,mutationId:crypto.randomUUID(),clientId:crypto.randomUUID(),sequence:1,selection});
  assert.equal(f.call({action:'active',token:b.token}).selection,null);
  assert.throws(()=>f.call({action:'exportProfile',token:b.token,email:a.email}),/explicit_download_required/);
  const own=f.call({action:'exportProfile',token:b.token,email:a.email,explicitDownload:true});
  assert.equal(own.client.email,'b@example.invalid');
  assert.throws(()=>f.call({action:'active',token:'a'.repeat(64),email:a.email}),/not_signed_in/);
});
test('unverified registration never overwrites existing fields; logout revokes one device only',()=>{
  const f=fixture(),a=f.login();f.advance(60001);
  const b=f.verify(f.request('a@example.invalid',{registration:{...registration,name:'Attacker change'}}));
  assert.equal(f.call({action:'exportProfile',token:b.token,explicitDownload:true}).client.name,registration.name);
  f.call({action:'logout',token:a.token});
  assert.throws(()=>f.call({action:'active',token:a.token}),/not_signed_in/);
  assert.equal(f.call({action:'active',token:b.token}).signedIn,true);
  f.advance(30*86400000+1);
  assert.throws(()=>f.call({action:'active',token:b.token}),/not_signed_in/);
});
test('mail failure never creates a usable challenge or a session',()=>{
  const f=fixture();f.env.send=()=>{throw new Error('test capture failure');};
  assert.throws(()=>f.request(),/delivery_unavailable/);
  const c=[...f.rows.entries()].find(([k])=>k.startsWith('challenges:'))[1];
  assert.equal(c.used,true);
  assert.equal([...f.rows.keys()].some(k=>k.startsWith('sessions:')),false);
});
test('draft Apps Script endpoint is closed by default, without touching mail or storage',()=>{
  const fs=require('node:fs'),vm=require('node:vm');
  const context={PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({text,setMimeType(){return this;}})}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(__dirname+'/AccessCore.js','utf8')+'\n'+fs.readFileSync(__dirname+'/GoogleAdapter.gs','utf8'),context);
  assert.deepEqual(JSON.parse(context.doPost({postData:{contents:JSON.stringify({action:'request',email:'a@example.invalid'})}}).text),{ok:false,error:'access_disabled'});
});
