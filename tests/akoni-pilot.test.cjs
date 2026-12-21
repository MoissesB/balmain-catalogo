const test = require('node:test');
const assert = require('node:assert/strict');
const {create} = require('../akoni/pilot-core.js');
const fixture = (brand='akoni', route='/modelo/astrolis-sol/AKS-546B-55') => {
  let user = null, calls = [], timers = new Map(), seq = 0, invitation = 0, access = 0;
  const env = {
    brand,
    identity: () => user, schedule: (fn, delay) => {const id=++seq;timers.set(id,{fn,delay});return id;}, clear: id=>timers.delete(id),
    invite:()=>invitation++, hideInvitation:()=>{}, openAccess:()=>access++, authorize:async()=>{if(!user)throw Error('expired');},
    commit:async intent=>{calls.push(intent);return {status:'added'};}
  };
  const gate=create(env);
  const intent={id:'intent-a',item:{brand,key:brand+':AKS-546B-55',sku:'AKS-546B-55',quantity:3}};
  const context={mode:'b2b',route};
  return {gate,env,intent,context,calls,timers,user:value=>{user=value;},tick:()=>{const entries=[...timers.values()];timers.clear();entries.forEach(t=>t.fn());},invites:()=>invitation,access:()=>access};
};
for(const [brand,route] of [['silhouette','/producto/urban-lite-2986'],['balmain','/producto.html?slug=admiral&mode=b2b'],['jisco','/modelo/albert/31212'],['alfred-kerbs','/catalogo/optical-elise?mode=b2b']]){
  test(brand+': public browsing, timed invitation, authenticated exact-once selection and foreign-brand rejection',async()=>{
    const f=fixture(brand,route);f.gate.setContext({...f.context,mode:'b2c'});f.tick();assert.equal(f.invites(),0);assert.equal((await f.gate.request(f.intent)).status,'cancelled');
    f.gate.setContext(f.context);assert.equal([...f.timers.values()][0].delay,3000);f.tick();assert.equal(f.invites(),1);
    assert.equal((await f.gate.request(f.intent)).status,'pending');assert.equal(f.calls.length,0);
    f.user({email:'optical@example.invalid'});await f.gate.authChanged();await f.gate.request(f.intent);assert.equal(f.calls.length,1);assert.equal(f.calls[0].item.quantity,3);
    await assert.rejects(f.gate.request({id:'foreign',item:{...f.intent.item,brand:'other'}}),/invalid_intent/);
  });
}
test('B2C schedules no invitation and never commits anonymous or signed-in additions',async()=>{
  const f=fixture();f.gate.setContext({...f.context,mode:'b2c'});f.tick();assert.equal(f.invites(),0);
  await f.gate.request(f.intent);f.user({email:'a@example.invalid'});await f.gate.request(f.intent);assert.equal(f.calls.length,0);assert.equal(f.access(),0);
});
test('B2B invitation is scheduled at 3000 ms, only on product routes',()=>{
  const f=fixture();f.gate.setContext({mode:'b2b',route:'/catalogo'});assert.equal(f.timers.size,0);
  f.gate.setContext(f.context);assert.equal([...f.timers.values()][0].delay,3000);f.tick();assert.equal(f.invites(),1);
});
test('dismissed product does not reopen on variant/view changes; next product can invite',()=>{
  const f=fixture();f.gate.setContext(f.context);f.tick();f.gate.dismiss();f.gate.setContext({...f.context,route:'/modelo/astrolis-sol/AKS-546C-55'});f.tick();assert.equal(f.invites(),1);
  f.gate.setContext({...f.context,route:'/modelo/andra-sol/AKS-549A-47'});f.tick();assert.equal(f.invites(),2);
});
test('returning to a previously closed product invites again after leaving its page',()=>{
  const f=fixture('silhouette','/producto/adara-8192');f.gate.setContext(f.context);f.tick();f.gate.dismiss();
  f.gate.setContext({mode:'b2b',route:'/catalogo'});f.gate.setContext(f.context);f.tick();assert.equal(f.invites(),2);
});
test('another open dialog defers the invitation instead of consuming it',()=>{
  const f=fixture('balmain','/producto.html?slug=admiral');let blocked=true;
  f.env.invite=()=>blocked?false:undefined;f.gate.setContext(f.context);f.tick();assert.equal([...f.timers.values()][0].delay,1000);
  blocked=false;f.tick();assert.equal(f.timers.size,0);
  f.gate.setContext({...f.context,route:'/producto.html?slug=admiral&view=side'});assert.equal(f.timers.size,0);
});
test('anonymous add waits for access, then preserves exact SKU and quantity exactly once',async()=>{
  const f=fixture();f.gate.setContext(f.context);assert.equal((await f.gate.request(f.intent)).status,'pending');assert.equal(f.calls.length,0);
  f.user({email:'a@example.invalid',registrationRequired:false});await f.gate.authChanged();await f.gate.authChanged();await f.gate.request(f.intent);
  assert.equal(f.calls.length,1);assert.equal(f.calls[0].item.sku,'AKS-546B-55');assert.equal(f.calls[0].item.quantity,3);
});
test('closing access or navigating away discards pending intent',async()=>{
  for(const action of ['cancel','navigate']){
    const f=fixture();f.gate.setContext(f.context);await f.gate.request(f.intent);
    if(action==='cancel')f.gate.cancel();else f.gate.setContext({...f.context,route:'/catalogo'});
    f.user({email:'a@example.invalid'});await f.gate.authChanged();assert.equal(f.calls.length,0);
  }
});
test('switching to B2C cancels timer and pending addition',async()=>{
  const f=fixture();f.gate.setContext(f.context);await f.gate.request(f.intent);f.gate.setContext({...f.context,mode:'b2c'});
  f.user({email:'a@example.invalid'});await f.gate.authChanged();f.tick();assert.equal(f.calls.length,0);assert.equal(f.invites(),0);
});
test('incomplete registration cannot commit',async()=>{
  const f=fixture();f.gate.setContext(f.context);f.user({email:'a@example.invalid',registrationRequired:true});await f.gate.request(f.intent);await f.gate.authChanged();assert.equal(f.calls.length,0);
});
test('failed server session validation never writes selection',async()=>{
  const f=fixture();f.gate.setContext(f.context);f.user({email:'a@example.invalid'});f.env.authorize=async()=>{throw Error('expired');};
  await assert.rejects(f.gate.request(f.intent),/expired/);assert.equal(f.calls.length,0);
});
test('account changes during authorization cannot receive another account intent',async()=>{
  const f=fixture();f.gate.setContext(f.context);f.user({email:'a@example.invalid'});f.env.authorize=async()=>{f.user({email:'b@example.invalid'});};
  assert.equal((await f.gate.request(f.intent)).status,'cancelled');assert.equal(f.calls.length,0);
});
test('pending addition cannot be committed after mode changes during session validation',async()=>{
  const f=fixture();f.gate.setContext(f.context);f.user({email:'a@example.invalid'});f.env.authorize=async()=>f.gate.setContext({...f.context,mode:'b2c'});
  await f.gate.request(f.intent);assert.equal(f.calls.length,0);
});
test('different simultaneous references are serialized and both committed once',async()=>{
  const f=fixture();f.gate.setContext(f.context);f.user({email:'a@example.invalid'});
  const second={id:'intent-b',item:{brand:'akoni',key:'akoni:AKS-546C-55',sku:'AKS-546C-55',quantity:2}};
  await Promise.all([f.gate.request(f.intent),f.gate.request(second),f.gate.request(f.intent)]);
  assert.equal(f.calls.length,2);assert.deepEqual(f.calls.map(row=>row.item.quantity),[3,2]);
});
test('an authorization failure bound to account A cannot resume into account B',async()=>{
  const f=fixture();f.gate.setContext(f.context);await f.gate.request(f.intent);f.user({email:'a@example.invalid'});
  f.env.authorize=async()=>{throw Error('expired');};await assert.rejects(f.gate.authChanged(),/expired/);
  f.user({email:'b@example.invalid'});f.env.authorize=async()=>{};await f.gate.authChanged();assert.equal(f.calls.length,0);
});
