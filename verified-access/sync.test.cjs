const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {create:server}=require('../account-appscript/AccessCore.js');
const {create:client,merge}=require('./sync-core.js');
const cp=v=>JSON.parse(JSON.stringify(v));
function fixture(){
  let time=1800000000000,outbox=[];const rows=new Map();
  const api=server({now:()=>time,hash:s=>crypto.createHash('sha256').update(s).digest('hex'),random:()=>crypto.randomBytes(32).toString('hex'),equal:(a,b)=>a===b,passwordHash:(p,s)=>crypto.createHash('sha256').update(s+':'+p).digest('hex'),lock:fn=>fn(),get:(t,k)=>rows.has(t+k)?cp(rows.get(t+k)):null,put:(t,k,v)=>rows.set(t+k,cp(v)),canSend:()=>true,send:m=>outbox.push(m)});
  function login(email){const password='Fictitious QA password 2026!';try{return api.execute({action:'signup',email,password,client:{name:'Ficticio',company:'QA',optical:'QA',phone:'+34 000 000 000',city:'QA',country:'QA'}});}catch(e){if(e.message!=='registration_unavailable')throw e;return api.execute({action:'login',email,password});}}
  function device(){let order={items:[]},baseline=null,pending=null,owner=null,backup=null,lose=false,offline=false;const id=crypto.randomUUID();
    const call=async input=>{if(offline)throw new Error('offline');let r;try{r=api.execute(input);}catch(e){e.code=e.message;throw e;}if(input.action==='save'&&lose){lose=false;throw new Error('response_lost');}return r;};
    const boot=()=>client({call,clientId:id,random:()=>crypto.randomUUID(),read:()=>cp(order),replace:v=>{order=cp(v);},backup:()=>{backup=cp(order);},change:s=>{owner=s?.email;},loadBaseline:e=>e===owner?cp(baseline):null,saveBaseline:(e,v)=>{baseline=cp(v);},loadPending:e=>e===owner?pending:null,savePending:(e,p)=>{pending=cp(p);},clearPending:()=>{pending=null;}});
    let sync=boot();
    return {get sync(){return sync;},reload:()=>{sync=boot();},set:items=>{order={items:cp(items)};},get:()=>cp(order),lose:()=>{lose=true;},offline:v=>{offline=v;},backup:()=>backup};
  }
  return {login,device,rows};
}
const item=q=>({brand:'alfred-kerbs',key:'AK-2-LORD-GR',sku:'AK-2-LORD-GR',name:'LORD',quantity:q});
test('delta merge preserves confirmed remote edits and distinct products',()=>{
  assert.equal(merge({items:[item(1)]},{items:[item(3)]},{items:[item(4)]}).items[0].quantity,6);
});
test('two devices automatically converge to one latest selection',async()=>{
  const f=fixture(),a=f.device(),b=f.device(),sa=f.login('a@example.invalid'),sb=f.login('a@example.invalid');
  await a.sync.enter(sa);await b.sync.enter(sb);a.set([item(2)]);await a.sync.sync();await b.sync.sync();assert.equal(b.get().items[0].quantity,2);
  b.set([item(4)]);await b.sync.sync();await a.sync.sync();assert.equal(a.get().items[0].quantity,4);
});
test('concurrent changes from stale devices merge without erasing confirmed quantities',async()=>{
  const f=fixture(),a=f.device(),b=f.device();await a.sync.enter(f.login('a@example.invalid'));await b.sync.enter(f.login('a@example.invalid'));
  a.set([item(2)]);b.set([item(3)]);await Promise.all([a.sync.sync(),b.sync.sync()]);await a.sync.sync();await b.sync.sync();assert.equal(a.get().items[0].quantity,5);assert.equal(b.get().items[0].quantity,5);
});
test('a lost save response retries the receipt without doubling quantities',async()=>{
  const f=fixture(),a=f.device();await a.sync.enter(f.login('a@example.invalid'));a.set([item(2)]);a.lose();await assert.rejects(a.sync.sync(),/response_lost/);await a.sync.sync();assert.equal(a.get().items[0].quantity,2);
});
test('reload after an uncertain commit recovers the receipt before merging pending quantities',async()=>{
  const f=fixture(),a=f.device(),session=f.login('a@example.invalid');await a.sync.enter(session);a.set([item(2)]);a.lose();await assert.rejects(a.sync.sync(),/response_lost/);
  a.set([item(3)]);a.reload();await a.sync.enter(session);await a.sync.sync();assert.equal(a.get().items[0].quantity,3);
});
test('offline changes persist until automatic retry and guest drafts never upload on sign-in',async()=>{
  const f=fixture(),a=f.device();a.set([item(50)]);await a.sync.enter(f.login('a@example.invalid'));assert.equal(a.get().items.length,0);assert.equal(a.backup().items[0].quantity,50);
  a.set([item(3)]);a.offline(true);await assert.rejects(a.sync.sync(),/offline/);assert.equal(a.get().items[0].quantity,3);a.offline(false);await a.sync.sync();assert.equal(a.get().items[0].quantity,3);
});
test('switching account preserves a recovery copy and restores only the verified account',async()=>{
  const f=fixture(),a=f.device();await a.sync.enter(f.login('a@example.invalid'));a.set([item(4)]);await a.sync.sync();await a.sync.logout();await a.sync.enter(f.login('b@example.invalid'));assert.equal(a.get().items.length,0);assert.equal(a.backup().items[0].quantity,4);
});
