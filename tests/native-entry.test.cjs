const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(require('node:path').join(__dirname,'../pilot-native.js'),'utf8');
function run(brand,url){
  const input=new URL(url),window={},redirects=[];
  const location={origin:input.origin,pathname:input.pathname,search:input.search,hash:input.hash,replace:url=>redirects.push(url)};
  const document={currentScript:{dataset:{},src:input.origin+'/pilot-native.js?brand='+brand},documentElement:{dataset:{}}};
  vm.runInNewContext(code,{URL,URLSearchParams,window,parent:window,location,document});
  return {redirects,window};
}
for(const [brand,url,route] of [
  ['akoni','https://thalia-innova.com/innova-akoni-catalogo/','/modelo/astrolis-sol/AKS-546B-55'],
  ['silhouette','https://thalia-innova.com/innova-silhouette-catalogo/','/producto/adara-8192?from=/catalogo'],
  ['jisco','https://thalia-innova.com/innova-jisco-catalogo/','/modelo/albert/31212'],
  ['alfred-kerbs','https://alfred-kerbs-innova-eyewear.moisses.chatgpt.site/catalogo/optical-elise','']
]){
  test(brand+': old native entries use shared verified access, preserving route, variants, language and campaign',async()=>{
    for(const mode of ['b2b','b2c']){
      const f=run(brand,url+'?mode='+mode+'&lang=fr&utm_campaign=keep&variant=BE&customerAccess=1&v=old'+(route?'#'+route:''));
      assert.equal(f.redirects.length,1);const target=new URL(f.redirects[0]);
      assert.equal(target.origin,'https://innova-boutique.com');assert.equal(target.pathname,'/'+brand+'/');assert.equal(target.searchParams.get('mode'),mode);
      assert.equal(target.searchParams.get('lang'),'fr');assert.equal(target.searchParams.get('variant'),'BE');assert.equal(target.searchParams.get('utm_campaign'),'keep');assert.equal(target.searchParams.has('customerAccess'),false);
      assert.equal(target.hash,route?'#'+route:'#/catalogo/optical-elise');
      assert.equal((await f.window.INNOVA_CUSTOMER_CATALOG.add({})).status,'cancelled');
    }
    assert.equal(new URL(run(brand,url+(route?'#'+route:'')).redirects[0]).searchParams.get('mode'),'b2b');
  });
}
test('internal Alfred administration is not redirected or granted a customer session',()=>{
  const f=run('alfred-kerbs','https://alfred-kerbs-innova-eyewear.moisses.chatgpt.site/admin/login');assert.equal(f.redirects.length,0);assert.equal(f.window.INNOVA_CUSTOMER_CATALOG,undefined);
});
