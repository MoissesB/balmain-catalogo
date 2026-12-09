const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function boot(href, saved={}, key='innova-boutique-language') {
 const values=new Map(Object.entries(saved)), events=[];
 const location=new URL(href), window={}; window.parent=window;
 const context={window,location,URL,localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},WeakMap,NodeFilter:{SHOW_TEXT:4},document:{currentScript:{dataset:{localeKey:key}},readyState:'loading',documentElement:{},querySelectorAll:()=>[],addEventListener(){}},history:{state:{keep:'router'},replaceState(state,unused,url){events.push({state,url:String(url)});location.href=String(url)}}};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../language-entry.js'),'utf8'),context);
 return {api:window.INNOVA_LANGUAGE,values,events,document:context.document};
}
test('English URL works on a first visit with empty storage for every catalogue key',()=>{
 for(const key of ['innova-boutique-language','balmain-lang','akoni-language','jisco-lang','silhouette-site-language']){
 const b=boot('https://innova-boutique.com/?lang=en#inicio',{},key);assert.equal(b.api.locale,'en');assert.equal(b.document.documentElement.lang,'en');assert.equal(b.values.get(key),'en');}
});
test('explicit language overrides an older saved preference; invalid values cannot become a locale',()=>{
 assert.equal(boot('https://innova-boutique.com/?lang=en',{'innova-boutique-language':'es'}).api.locale,'en');
 assert.equal(boot('https://innova-boutique.com/?lang=invalid',{'innova-boutique-language':'fr'}).api.locale,'fr');
 assert.equal(boot('https://innova-boutique.com/#inicio').api.locale,'es');
});
test('changing selector updates a shareable URL without losing router state, query, hash, or order data',()=>{
 const original='{"items":[{"quantity":51}]}';const b=boot('https://innova-boutique.com/balmain/producto.html?slug=ingrid&lang=en#colour',{'innova-boutique-order-v1':original});
 b.api.set('fr');assert.equal(b.events[0].url,'https://innova-boutique.com/balmain/producto.html?slug=ingrid&lang=fr#colour');assert.equal(b.events[0].state.keep,'router');assert.equal(b.values.get('innova-boutique-order-v1'),original);
 b.api.set('es');assert.equal(new URL(b.events[1].url).searchParams.get('lang'),'es');
});
test('language follows trusted catalogue/cart links and preserves model filters; other destinations are untouched',()=>{
 const b=boot('https://innova-boutique.com/?lang=en');
 assert.equal(b.api.url('/?embeddedOrder=1#pedido'),'https://innova-boutique.com/?embeddedOrder=1&lang=en#pedido');
 assert.equal(b.api.url('https://thalia-innova.com/innova-jisco-catalogo/?v=1#/modelo/albert/31212'),'https://thalia-innova.com/innova-jisco-catalogo/?v=1&lang=en#/modelo/albert/31212');
 assert.equal(b.api.url('https://example.com/'),'https://example.com/');assert.equal(b.api.url('mailto:info@example.com'),'mailto:info@example.com');assert.equal(b.api.url('/image.png'),'https://innova-boutique.com/image.png');
});
