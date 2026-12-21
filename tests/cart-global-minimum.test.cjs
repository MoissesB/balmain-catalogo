const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
function fixture(items=[],code=''){
 const context={order:{items,specialCode:code},window:{INNOVA_VERIFIED_CONFIG:{enabled:true},INNOVA_VERIFIED_ACCESS:{identity:()=>({email:'qa@example.invalid',registrationRequired:false})}}};
 const constants=src.slice(src.indexOf('  const MINIMUM_ORDER_UNITS'),src.indexOf('  const HERO_PROGRESS_KEY'));
 const special=src.slice(src.indexOf('  const specialOrderEnabled'),src.indexOf('  const shell ='));
 const funcs=src.slice(src.indexOf('  function groupItemsByBrand('),src.indexOf('  function resolveOrderItemImage('));
 vm.runInNewContext(constants+special+funcs+'this.status=orderMinimumStatus',context);return context;
}
const line=(brand,quantity)=>({brand,key:brand+':QA',quantity});
test('global minimum accepts the requested mixed and single-brand examples',()=>{
 for(const items of [[line('balmain',25),line('silhouette',25)],['akoni','silhouette','balmain','jisco','alfred-kerbs'].map(b=>line(b,10)),...['akoni','silhouette','balmain','jisco','alfred-kerbs'].map(b=>[line(b,50)])]){
  const f=fixture(items);assert.equal(f.status().total,50);assert.equal(f.status().complete,true);
 }
 for(const total of [49,51]){const f=fixture([line('balmain',24),line('silhouette',total-24)]);assert.equal(f.status().total,total);assert.equal(f.status().complete,total>=50)}
});
test('every brand below 50 needs the existing exception; applying/removing it preserves items',()=>{
 for(const brand of ['akoni','silhouette','balmain','jisco','alfred-kerbs']){
  const f=fixture([line(brand,1)]);const original=JSON.stringify(f.order.items);
  for(const [code,expected] of [['',false],['INVALIDO',false],['DAN2026',true],[' dan2026 ',true],['',false]]){f.order.specialCode=code;assert.equal(f.status().complete,expected);assert.equal(JSON.stringify(f.order.items),original)}
 }
});
test('editing/removing a mixed line immediately changes the one global threshold',()=>{
 const f=fixture([line('balmain',25),line('silhouette',25)]);assert.equal(f.status().complete,true);
 f.order.items[0].quantity=24;assert.equal(f.status().total,49);assert.equal(f.status().complete,false);
 f.order.items[0].quantity=26;assert.equal(f.status().total,51);assert.equal(f.status().complete,true);
 f.order.items.pop();assert.equal(f.status().total,26);assert.equal(f.status().complete,false);
});
test('PDF guard uses the same global rule before any document generation',async()=>{
 const start=src.indexOf('  async function downloadPdf()'),end=src.indexOf('    status.textContent = "Preparando PDF',start);
 const guard=src.slice(start,end)+'this.allowed=true; }';
 for(const total of [49,50,51]){const f=fixture([line('balmain',25),line('silhouette',total-25)]);Object.assign(f,{status:{},validateClient:()=>true});vm.runInNewContext(guard+'this.run=downloadPdf',f);await f.run();assert.equal(Boolean(f.allowed),total>=50);if(total<50)assert.equal(f.status.textContent,'Completa 50 piezas en total.')}
});
