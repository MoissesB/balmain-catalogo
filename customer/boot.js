(function(){
  if(window.INNOVA_CUSTOMER_BOOT)return;window.INNOVA_CUSTOMER_BOOT=true;
  window.INNOVA_CUSTOMER_REQUIRED=true;
  const base=new URL('./',document.currentScript.src),version='20261209-live1';
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('ui.css?v='+version,base);document.head.append(css);
  const load=name=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(name+'?v='+version,base);s.onload=resolve;s.onerror=reject;document.body.append(s);});
  (async()=>{if(!window.INNOVA_ORDER_STORE)await load('../order-store.js');for(const file of ['config.js','core.js','storage.js','gate-core.js','ui.js'])await load(file);})().catch(()=>console.warn('Innova customer account could not load; cart remains available.'));
})();
