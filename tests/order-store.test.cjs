const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../order-store.js'),'utf8');
function fixture(shared=new Map()) {
 const localStorage={getItem:k=>shared.get(k)||null,setItem:(k,v)=>shared.set(k,v)};
 const context={window:{},localStorage};vm.runInNewContext(source,context);
 return {store:context.window.INNOVA_ORDER_STORE,shared};
}
const item=(sku,q=1,brand='balmain')=>({brand,key:`${brand}:${sku}`,sku,name:sku,quantity:q});
test('a stale two-reference startup cannot erase a ten-reference global selection',()=>{
 const {store,shared}=fixture();for(let i=0;i<10;i++)store.add(item(`A${i}`));
 const reopened=fixture(shared).store;
 reopened.snapshot('balmain',[],{});
 reopened.snapshot('balmain',[item('A0'),item('A1')],{});
 assert.equal(reopened.read().items.length,10);
 reopened.snapshot('balmain',[item('A0'),item('A1'),item('NEW')],{});
 assert.equal(reopened.read().items.length,11);
});
test('duplicate parent and bridge snapshots are idempotent and preserve other brands',()=>{
 const {store,shared}=fixture();const bridge=fixture(shared).store;
 store.add(item('J',2,'jisco'));
 store.snapshot('balmain',[item('B',50)],{});bridge.snapshot('balmain',[item('B',50)],{});
 assert.equal(store.read().items.find(i=>i.brand==='balmain').quantity,50);
 store.snapshot('balmain',[item('B',51)],{});bridge.snapshot('balmain',[item('B',51)],{});
 assert.equal(store.read().items.find(i=>i.brand==='balmain').quantity,51);
 assert.equal(store.read().items.find(i=>i.brand==='jisco').quantity,2);
});
test('global edits survive unchanged snapshots; later additions apply once; explicit removals work',()=>{
 const {store}=fixture();store.snapshot('balmain',[item('B',2)],{});
 store.update(order=>{order.items[0].quantity=51;order.specialCode='DAN2026';order.client.name='Élodie García'});
 store.snapshot('balmain',[item('B',2)],{name:'Older name'});
 assert.equal(store.read().items[0].quantity,51);assert.equal(store.read().client.name,'Élodie García');
 store.snapshot('balmain',[item('B',3)],{});assert.equal(store.read().items[0].quantity,52);
 store.snapshot('balmain',[],{});assert.equal(store.read().items.length,0);
 assert.equal(store.read().specialCode,'DAN2026');
});
test('isolated updates read latest draft and keep a bounded local recovery history',()=>{
 const {store,shared}=fixture();const other=fixture(shared).store;
 store.add(item('B',49));other.add(item('J',1,'jisco'));
 store.update(order=>{order.client.company='QA'});
 assert.equal(store.read().items.length,2);
 for(let i=0;i<25;i++)store.update(order=>{order.client.notes=String(i)});
 assert.equal(JSON.parse(shared.get('innova-boutique-order-recovery-v1')).length,20);
});
test('nested bridges do not replay stale snapshots behind the authoritative wrapper',()=>{
 let listeners=0;const top={},parent={};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../order-bridge.js'),'utf8'),{window:{top,parent,addEventListener(){listeners++}}});
 assert.equal(listeners,0);
});
test('removing a line globally survives catalogue reload and unchanged source hydration',()=>{
 const {store,shared}=fixture();store.snapshot('balmain',[item('B',2)],{});
 store.update(order=>{order.items=[]});
 const reopened=fixture(shared).store;reopened.snapshot('balmain',[],{});reopened.snapshot('balmain',[item('B',2)],{});
 assert.equal(reopened.read().items.length,0);
 reopened.snapshot('balmain',[item('B',3)],{});assert.equal(reopened.read().items[0].quantity,1);
});
test('a global quantity edit is preserved by a fresh copy of the old source snapshot',()=>{
 const {store,shared}=fixture();store.snapshot('balmain',[item('B',10)],{});
 store.update(order=>{order.items[0].quantity=51});
 fixture(shared).store.snapshot('balmain',[item('B',10)],{});
 assert.equal(store.read().items[0].quantity,51);
});


test('partial or malformed catalogue contact data cannot break cart validation after an edit',()=>{
 const f=fixture();f.store.snapshot('silhouette',[item('L800',1,'silhouette')],{name:'Élodie',email:null});
 const edited=f.store.update(order=>{order.items[0].quantity=51});
 assert.equal(edited.client.name,'Élodie');
 const app=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
 const start=app.indexOf('  function clientValidationErrors()'),end=app.indexOf('  function validateClient()',start);
 const context={order:edited};vm.runInNewContext(app.slice(start,end)+'this.errors=clientValidationErrors()',context);
 assert.equal(context.errors.email,'El correo profesional es obligatorio.');assert.equal(context.errors.optical,'Este campo es obligatorio.');
 for(const field of ['company','optical','email','phone','city','country','notes']) assert.equal(edited.client[field],'');
});
