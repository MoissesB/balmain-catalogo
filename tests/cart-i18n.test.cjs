const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs'),vm=require('node:vm');
function fixture(texts) {
 const nodes=texts.map(text=>({nodeValue:text,parentElement:{closest:()=>false}}));const queue=[];
 const context={window:{dispatchEvent(){}},localStorage:{getItem:()=>null,setItem(){}},CustomEvent:class{},NodeFilter:{SHOW_TEXT:4},WeakMap,MutationObserver:class{observe(){}},cancelAnimationFrame(){},requestAnimationFrame:cb=>{queue.push(cb);return queue.length},document:{body:{},documentElement:{},querySelectorAll:()=>[],createTreeWalker:()=>{let index=0;return{nextNode:()=>nodes[index++]||null}}}};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../i18n.js'),'utf8'),context);
 return{nodes,api:context.window.INNOVA_I18N,locale(lang){context.window.INNOVA_I18N.setLocale(lang);while(queue.length)queue.shift()()}};
}
test('cart messages switch ES -> EN -> FR -> ES without retaining earlier translations',()=>{
 const source=['Código de pedido especial','Aplicar','Con un código autorizado puedes preparar un pedido de cualquier cantidad. Sujeto a confirmación comercial.','Mínimo de 50 piezas en total, combinando cualquiera de las cinco marcas.'];
 const f=fixture(source);f.locale('en');assert.equal(f.nodes[0].nodeValue,'Special order code');
 f.locale('fr');assert.equal(f.nodes[0].nodeValue,'Code de commande spéciale');assert.equal(f.nodes[1].nodeValue,'Appliquer');assert.match(f.nodes[2].nodeValue,/Un code autorisé/);assert.match(f.nodes[3].nodeValue,/50 pièces au total/);
 f.locale('es');assert.deepEqual(f.nodes.map(n=>n.nodeValue),source);
});
test('combined validation and quantity ratio have no Spanish fragments in EN/FR',()=>{
 const f=fixture([]);for(const locale of ['en','fr']){
 const text=f.api.t('No se puede descargar todavía. Añade productos a la selección. Revisa: nombre y apellido, empresa, correo profesional.',locale);
 assert.doesNotMatch(text,/Añade|Revisa:|nombre y apellido|correo profesional/);
 assert.equal(f.api.t('51/50 piezas',locale),locale==='en'?'51/50 pieces':'51/50 pièces');
 }
});
test('source-language changes are retranslated rather than overwritten by old UI text',()=>{
 const f=fixture(['Cantidad']);f.locale('en');assert.equal(f.nodes[0].nodeValue,'Quantity');
 f.nodes[0].nodeValue='Aplicar';f.locale('fr');assert.equal(f.nodes[0].nodeValue,'Appliquer');
 f.locale('es');assert.equal(f.nodes[0].nodeValue,'Aplicar');
});


test('global threshold messages stay natural in EN and FR without per-brand conditions',()=>{
 const f=fixture([]);
 for(const locale of ['en','fr'])for(const source of ['Mínimo global: 49/50 piezas','Mínimo global completado: 50 piezas','Completa 50 piezas en total.','Se suma al mínimo global del pedido.','Código no reconocido. Se mantiene el mínimo global de 50 piezas.']){
  const result=f.api.t(source,locale);assert.notEqual(result,source);assert.doesNotMatch(result,/piezas|por marca|per brand|par marque|configurado/);
 }
 assert.equal(f.api.t('Mínimo global: 49/50 piezas','en'),'Order minimum: 49/50 pieces');assert.equal(f.api.t('Mínimo global completado: 50 piezas','fr'),'Minimum global atteint : 50 pièces');
});
