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
const home=fs.readFileSync(require.resolve('../home-mode.js'),'utf8');
function returnedHome(url,referrer,saved){const location=new URL(url),window={},document={referrer,readyState:'loading',documentElement:{dataset:{}},addEventListener(){}};const sessionStorage={getItem:()=>JSON.stringify(saved)};const history={replaceState(_,__,url){location.href=url;}};vm.runInNewContext(home,{location,window,document,sessionStorage,history,URL,URLSearchParams,addEventListener(){}});return {mode:window.INNOVA_HOME_MODE,url:new URL(location.href)};}
test('trusted native return restores only per-tab navigation and makes HOME mode explicit',()=>{
 const f=returnedHome('https://innova-boutique.com/?lang=en','https://thalia-innova.com/',{mode:'b2c',lang:'es',campaign:{utm_source:'keep',gclid:'fake',token:'never'},at:Date.now()});
 assert.equal(f.mode,'b2c');assert.equal(f.url.searchParams.get('mode'),'b2c');assert.equal(f.url.searchParams.get('lang'),'en');assert.equal(f.url.searchParams.get('utm_source'),'keep');assert.equal(f.url.searchParams.has('token'),false);
});
test('explicit B2B wins over previous visitor navigation state',()=>{
 assert.equal(returnedHome('https://innova-boutique.com/?mode=b2b','https://thalia-innova.com/',{mode:'b2c',at:Date.now()}).mode,'b2b');
});
test('new/direct, untrusted or expired returns retain legacy professional default',()=>{
 for(const [ref,at]of [['',Date.now()],['https://example.com/',Date.now()],['https://thalia-innova.com/',0]])assert.equal(returnedHome('https://innova-boutique.com/',ref,{mode:'b2c',at}).mode,'b2b');
});
