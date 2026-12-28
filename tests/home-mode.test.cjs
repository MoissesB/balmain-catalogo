const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const language=fs.readFileSync(require.resolve('../language-entry.js'),'utf8');
function context(url){const window={},document={currentScript:null,readyState:'loading',documentElement:{},addEventListener(){}};const localStorage={getItem:()=>null,setItem(){}};vm.runInNewContext(language,{window,document,location:new URL(url),localStorage,URL,MutationObserver:class{},NodeFilter:{},history:{replaceState(){}}});return window.INNOVA_LANGUAGE;}
test('guest HOME preserves explicit mode, language, variants, filters and campaign across five catalogues and back',()=>{
 for(const lang of ['es','en'])for(const mode of ['b2b','b2c']){
  const c=context(`https://innova-boutique.com/?lang=${lang}&mode=${mode}&utm_source=campaign&utm_campaign=summer&gclid=synthetic&gbraid=qa`);
  for(const path of ['/akoni/#/modelo/astrolis-sol/AKS-546B-55','/silhouette/#/producto/urban-lite-2986','/balmain/producto.html?slug=admiral&variant=BPX-172B-50','/jisco/#/catalogo?category=sun','/alfred-kerbs/#/catalogo?category=optical']){
   const original=new URL(path,'https://innova-boutique.com'),next=new URL(c.url(original.href));
   assert.equal(next.searchParams.get('mode'),mode);assert.equal(next.searchParams.get('lang'),lang);assert.equal(next.searchParams.get('utm_source'),'campaign');assert.equal(next.searchParams.get('gbraid'),'qa');assert.equal(next.hash,original.hash);assert.equal(next.searchParams.get('variant'),original.searchParams.get('variant'));
   const back=context(next.href);assert.equal(new URL(back.url('https://innova-boutique.com/')).searchParams.get('mode'),mode);
  }
 }
});
test('explicit destination modes and campaign values win; external links and assets are unchanged',()=>{
 const c=context('https://innova-boutique.com/?lang=en&mode=b2c&utm_source=original');
 const next=new URL(c.url('https://innova-boutique.com/akoni/?mode=b2b&utm_source=own'));
 assert.equal(next.searchParams.get('mode'),'b2b');assert.equal(next.searchParams.get('utm_source'),'own');
 for(const url of ['https://example.com/','https://innova-boutique.com/assets/logo.png','mailto:info@innova-eyewear.com'])assert.equal(c.url(url),url);
});
