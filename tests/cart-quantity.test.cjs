const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const start=source.indexOf('  function orderBrandSummary('),end=source.indexOf('  function setDrawer(',start);
test('quantity input refreshes totals and minimum without replacing the active editor',()=>{
 const nodes={count:{},bar:{style:{}},note:{},minimum:{classList:{toggle(_,value){this.complete=value}}}};
 const group={dataset:{orderBrand:'balmain'},querySelector:s=>({'h3 span':nodes.count,'.brand-minimum':nodes.minimum,'.brand-minimum i':nodes.bar,'.brand-minimum small':nodes.note}[s])};
 const units={}; const itemsRoot={querySelectorAll:()=>[group],set innerHTML(_){throw Error('must preserve input DOM')}};
 const context={order:{items:[],client:{}},specialOrderEnabled:()=>false,MINIMUM_ORDER_UNITS:50,brandTotals:()=>({balmain:context.order.items[0].quantity}),clientValidationErrors:()=>({}),document:{querySelector:s=>s==='[data-order-units]'?units:null,querySelectorAll:()=>[]},itemsRoot,status:null};
 context.window={addEventListener(){},INNOVA_VERIFIED_ACCESS:{identity:()=>({email:'qa@example.invalid',registrationRequired:false})}};
 const policyStart=source.indexOf('  function orderMinimumStatus()'),policyEnd=source.indexOf('  function resolveOrderItemImage',policyStart);vm.runInNewContext(source.slice(policyStart,policyEnd)+source.slice(start,end)+'this.render=renderOrder',context);
 for(const q of [49,50,51]){context.order.items=[{brand:'balmain',quantity:q}];context.render(true);assert.equal(units.textContent,String(q));assert.equal(nodes.count.textContent,`${q} piezas`);assert.equal(nodes.minimum.classList.complete,q>=50);assert.equal(nodes.note.textContent,'Se suma al mínimo global del pedido.')}
});
