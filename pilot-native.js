(() => {
  'use strict';
  const script=document.currentScript;
  const brand=script?.dataset.brand || new URL(script.src).searchParams.get('brand');
  if(!['akoni','silhouette','balmain','alfred-kerbs','jisco'].includes(brand))return;
  const query=new URLSearchParams(location.search);
  const nativeHost=location.origin==='https://thalia-innova.com'||location.origin==='https://moissesb.github.io'||location.origin==='https://alfred-kerbs-innova-eyewear.moisses.chatgpt.site';
  if(parent===window&&nativeHost&&!/^\/(?:admin|api)(?:\/|$)/.test(location.pathname)){
    // Keep old advertised entry URLs working, through the same verified access.
    // Do not create a second session or a separate anonymous selection here.
    window.INNOVA_CUSTOMER_CATALOG={enabled:true,add:async()=>({status:'cancelled'})};
    const destination=new URL('https://innova-boutique.com/'+brand+'/');
    query.forEach((value,key)=>{if(!['customerAccess','v'].includes(key))destination.searchParams.set(key,value);});
    destination.searchParams.set('mode',query.get('mode')==='b2c'?'b2c':'b2b');
    destination.hash=brand==='alfred-kerbs'?location.pathname+location.hash:location.hash;
    location.replace(destination.href);return;
  }
  if(brand==='akoni')return;
  // Old wrappers remain compatible until the portal supplies the explicit mode.
  if(parent!==window&&!query.has('mode'))return;
  const mode=query.get('mode')==='b2c'?'b2c':'b2b';
  document.documentElement.dataset.innovaMode=mode;
  const embedded=parent!==window;
  let origin=location.origin;
  if(embedded){try{origin=new URL(document.referrer).origin;}catch{return;}}
  const allowed=origin==='https://innova-boutique.com'||/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin);
  if(!allowed)return;
  if(window.INNOVA_NATIVE_PILOT===brand)return;
  window.INNOVA_NATIVE_PILOT=brand;
  const language=()=>window.INNOVA_LANGUAGE?.locale || document.documentElement.lang?.slice(0,2)||query.get('lang')||'es';
  const post=data=>{if(embedded)parent.postMessage(data,origin);};
  const tasks=new Map(),same=new Map();let total=0,lastRoute='',lastLanguage='';
  const route=()=>brand==='alfred-kerbs'?location.pathname+location.search:brand==='balmain'?location.pathname.replace(/^\/balmain/,'')+location.search:(location.hash.slice(1)||'/');
  function report(){
    const current=route(),lang=language();
    if(current===lastRoute&&lang===lastLanguage)return;
    lastRoute=current;lastLanguage=lang;
    post({type:'innova-boutique:brand-mode',brand,mode,lang});
    post({type:'innova-brand-route',brand,route:current,title:document.title});
    if(!embedded)dispatchEvent(new Event('innova-pilot:route'));
  }
  async function add(item){
    if(mode!=='b2b'||item.brand!==brand)return {status:'cancelled'};
    const key=[item.key,item.quantity].join('|');if(same.has(key))return same.get(key);
    const id=crypto.randomUUID();
    const result=(async()=>{
      if(!embedded){
        if(window.INNOVA_BRAND_PILOT)return window.INNOVA_BRAND_PILOT.add({id,item});
        const url=new URL('https://innova-boutique.com/'+brand+'/');
        query.forEach((v,k)=>url.searchParams.set(k,v));url.searchParams.set('mode','b2b');url.hash=route();
        location.assign(url.href);return {status:'cancelled'};
      }
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>{tasks.delete(id);reject(new Error('access_unavailable'));},30000);
        tasks.set(id,{resolve,reject,timeout});post({type:'innova-customer:add',id,item});
      });
    })().finally(()=>same.delete(key));same.set(key,result);return result;
  }
  window.INNOVA_CUSTOMER_CATALOG={enabled:true,add};
  const addLabel=/^(?:añadir|agregar|add\s+(?:to|frame)|ajouter)/i;
  const selectionLabel=/^(?:abrir\s+mi\s+(?:pedido|selecci[oó]n)|revisar\s+(?:mi\s+)?pedido|preparar\s+pedido|mi\s+(?:pedido|selecci[oó]n)|my\s+(?:selection|order)|multi.brand selection|(?:open|review)\s+(?:my\s+)?(?:global\s+)?(?:selection|order)|ma\s+(?:sélection|commande)|sélection multimarque|mon\s+panier|ouvrir\s+(?:ma\s+)?(?:sélection|commande)|préparer\s+(?:une\s+)?commande)/i;
  const contactLabel=/^(?:contactar\s+(?:un\s+)?asesor|contact\s+(?:an?\s+)?advis|contacter\s+(?:un\s+)?conseiller|solicitar\s+(?:disponibilidad|cotizaci[oó]n))/i;
  const globalOrderLabel=/^(?:pedido global|global order|commande globale|compra profesional\s*c[oó]mo comprar|c[oó]mo comprar|how to order|comment commander|professional purchase|achat professionnel)/i;
  const quantityLabel=/^(?:cantidad|quantity|quantité)$/i;
  function label(node){return (node.getAttribute('aria-label')||node.textContent||'').trim().replace(/\s+/g,' ');}
  function decorate(){
    document.documentElement.dataset.innovaMode=mode;
    if(!embedded&&window.INNOVA_ORDER_STORE)total=window.INNOVA_VERIFIED_ACCESS?.identity()?window.INNOVA_ORDER_STORE.read().items.reduce((sum,item)=>sum+Number(item.quantity||0),0):0;
    document.querySelectorAll('button,a').forEach(node=>{
      const value=label(node);
      if(addLabel.test(value)||selectionLabel.test(value)||contactLabel.test(value)||globalOrderLabel.test(value)){
        if(!node.hasAttribute('data-innova-professional'))node.setAttribute('data-innova-professional','');
      }
      if(selectionLabel.test(value)||contactLabel.test(value)||globalOrderLabel.test(value))node.setAttribute('data-innova-dock-control','');
      if(selectionLabel.test(value))node.querySelectorAll('span,b,strong').forEach(n=>{if(/^\d+$/.test(n.textContent.trim())&&n.textContent!==String(total))n.textContent=String(total);});
    });
    document.querySelectorAll('label').forEach(node=>{if(quantityLabel.test(node.textContent.trim())&&!node.hasAttribute('data-innova-professional'))node.setAttribute('data-innova-professional','');});
    document.querySelectorAll('input[type="number"]').forEach(node=>{if(!node.hasAttribute('data-innova-professional'))node.setAttribute('data-innova-professional','');});
    if(mode==='b2c'){
      const title=document.querySelector('main h1');
      if(title&&!document.querySelector('.innova-consumer-note')){
        const note=document.createElement('p');note.className='innova-consumer-note';note.textContent=({es:'Explora los modelos y consulta su disponibilidad en tu óptica.',en:'Explore the frames and ask your optician about availability.',fr:'Découvrez les montures et renseignez-vous auprès de votre opticien.'})[language()]||'Consulta disponibilidad en tu óptica.';title.after(note);
      }
      document.querySelectorAll('p').forEach(node=>{if(/^(?:Añade la referencia y la cantidad a tu pedido|Add the reference and quantity to your order)/i.test(node.textContent.trim())&&!node.hasAttribute('data-innova-professional'))node.setAttribute('data-innova-professional','');});
    }
    document.querySelectorAll('a[href]').forEach(node=>{
      if(node.closest('.review-toolbar'))return;
      const url=new URL(node.href,location.href);
      if(url.origin!==location.origin||!/^https?:/.test(url.protocol))return;
      const absoluteHash=node.getAttribute('href')?.startsWith('#');
      if(absoluteHash)return;
      const asset=/\.(?:png|jpe?g|webp|svg|pdf|mp4)(?:$|\?)/i.test(url.pathname);
      if(asset)return;
      query.forEach((v,k)=>{if((['mode','lang','fbclid','gclid','msclkid'].includes(k)||k.startsWith('utm_'))&&!url.searchParams.has(k))url.searchParams.set(k,v);});
      if(!url.searchParams.has('mode'))url.searchParams.set('mode',mode);
      if(url.href!==node.href)node.href=url.href;
    });
    report();
  }
  const css=document.createElement('style');css.textContent=`
    html[data-innova-mode="b2c"] [data-innova-professional]{display:none!important}
    html[data-innova-mode="b2c"] .product-purchase,html[data-innova-mode="b2c"] .film-product-dialog__purchase{display:none!important}
    html[data-innova-mode="b2c"] .innova-b2b-panel,html[data-innova-mode="b2c"] .topline{display:none!important}
    html,body{min-width:0!important;max-width:100%;overflow-x:clip}main,.product,.product-main{min-width:0}
    body.innova-pilot-embedded .ak-catalog-dock,body.innova-pilot-embedded .dock,
    body.innova-pilot-embedded .innova-boutique-order-bridge,body.innova-pilot-embedded .brand-catalog-dock{display:none!important}
    body.innova-pilot-embedded [data-innova-dock-control]{display:none!important}
    @media(max-width:600px){main{max-width:100%}.product-info,.product-gallery,.product-detail{min-width:0}img{max-width:100%}}
  `;document.head.append(css);
  function start(){
    if(embedded)document.body.classList.add('innova-pilot-embedded');decorate();
    let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;decorate();});});
    observer.observe(document.body,{childList:true,subtree:true});
  }
  document.addEventListener('click',event=>{
    const node=event.target.closest('button,a');if(!node)return;const value=label(node);
    if(mode==='b2c'&&(addLabel.test(value)||selectionLabel.test(value)||contactLabel.test(value)||globalOrderLabel.test(value))){event.preventDefault();event.stopImmediatePropagation();return;}
    if(selectionLabel.test(value)||contactLabel.test(value)){
      event.preventDefault();event.stopImmediatePropagation();
      if(embedded)post({type:'innova-boutique:open-order'});else window.INNOVA_BRAND_PILOT?.openSelection();
    }
  },true);
  document.addEventListener('submit',event=>{if(mode==='b2c'){event.preventDefault();event.stopImmediatePropagation();}},true);
  addEventListener('message',event=>{
    if(!embedded||event.source!==parent||event.origin!==origin)return;
    if(['innova-customer:capabilities','innova-customer:count'].includes(event.data?.type)){if(Number.isInteger(event.data.count)){total=event.data.count;decorate();}}
    if(event.data?.type==='innova-customer:add-result'){
      const task=tasks.get(event.data.id);if(!task)return;tasks.delete(event.data.id);clearTimeout(task.timeout);
      if(event.data.error)task.reject(new Error(event.data.error));else task.resolve(event.data);
    }
  });
  for(const name of ['pushState','replaceState']){const original=history[name];history[name]=function(...args){const result=Reflect.apply(original,this,args);queueMicrotask(report);return result;};}
  addEventListener('hashchange',report);addEventListener('popstate',report);
  addEventListener('storage',decorate);
  addEventListener('innova-verified:changed',decorate);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
