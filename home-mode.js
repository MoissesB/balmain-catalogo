/* Two explicit HOME views; no account, inventory or mail changes. */
(() => {
  'use strict';
  // Native catalogue HOME links may omit mode. Recover only navigation data from this
  // tab after a trusted catalogue return, then make the resulting URL explicit.
  const entry=new URL(location.href);
  if(!entry.searchParams.has('mode'))try{
    const ref=new URL(document.referrer),saved=JSON.parse(sessionStorage.getItem('innova-home-return-v1')||'null');
    const trusted=[location.origin,'https://thalia-innova.com','https://alfred-kerbs-innova-eyewear.moisses.chatgpt.site'].includes(ref.origin);
    if(trusted&&saved&&['b2b','b2c'].includes(saved.mode)&&Date.now()-saved.at<8*60*60*1000){
      entry.searchParams.set('mode',saved.mode);
      if(!entry.searchParams.has('lang')&&['es','en','fr'].includes(saved.lang))entry.searchParams.set('lang',saved.lang);
      for(const [key,value]of Object.entries(saved.campaign||{}))if((key.startsWith('utm_')||['gclid','fbclid','msclkid','gbraid','wbraid'].includes(key))&&!entry.searchParams.has(key))entry.searchParams.set(key,value);
      history.replaceState(history.state,'',entry.href);
    }
  }catch{}
  const requested=entry.searchParams.get('mode');
  const mode=requested==='b2c'?'b2c':'b2b';
  window.INNOVA_HOME_MODE=mode;
  document.documentElement.dataset.homeMode=mode;
  const copy={
    es:{top:'INNOVA BOUTIQUE · DISEÑO, ESTILO Y VISIÓN',title:'Gafas con carácter. Cinco formas de mirar.',intro:'Descubre monturas ópticas y gafas de sol de AKONI, Silhouette, Balmain, JISCO y Alfred Kerbs. Explora todas las colecciones a tu ritmo.',cta:'Descubre las colecciones',nav:'Explorar las marcas',innovaTitle:'Cinco firmas. Tu propia mirada.',innova:'Conoce el diseño, los materiales y los detalles de cada colección. Contacta con Innova para conocer más sobre las marcas.',jisco:'Diseño mediterráneo, color y materia. Descubre monturas ópticas y gafas de sol con personalidad.',silhouette:'Ingeniería austríaca, confort y monturas ultraligeras para una mirada contemporánea.',contact:'Contacto',seo:'Explora gafas de sol y monturas ópticas de AKONI, Silhouette, Balmain, JISCO y Alfred Kerbs. Descubre sus colecciones sin necesidad de registrarte.'},
    en:{top:'INNOVA BOUTIQUE · DESIGN, STYLE AND VISION',title:'Frames with character. Five ways to see.',intro:'Discover optical frames and sunglasses by AKONI, Silhouette, Balmain, JISCO and Alfred Kerbs. Explore every collection at your own pace.',cta:'Discover the collections',nav:'Explore the brands',innovaTitle:'Five houses. Your own perspective.',innova:'Explore the design, materials and details of each collection. Contact Innova to learn more about the brands.',jisco:'Mediterranean design, colour and material. Discover optical frames and sunglasses with personality.',silhouette:'Austrian engineering, comfort and ultralight frames for a contemporary perspective.',contact:'Contact',seo:'Explore sunglasses and optical frames by AKONI, Silhouette, Balmain, JISCO and Alfred Kerbs. Discover the collections without registering.'},
    fr:{top:'INNOVA BOUTIQUE · DESIGN, STYLE ET VISION',title:'Des lunettes de caractère. Cinq regards.',intro:'Découvrez les montures optiques et solaires AKONI, Silhouette, Balmain, JISCO et Alfred Kerbs. Explorez les collections à votre rythme.',cta:'Découvrir les collections',nav:'Explorer les marques',innovaTitle:'Cinq maisons. Votre propre regard.',innova:'Découvrez le design, les matériaux et les détails de chaque collection. Contactez Innova pour en savoir plus.',jisco:'Design méditerranéen, couleur et matière. Découvrez des lunettes de caractère.',silhouette:'Ingénierie autrichienne, confort et montures ultralégères pour un regard contemporain.',contact:'Contact',seo:'Découvrez les lunettes optiques et solaires AKONI, Silhouette, Balmain, JISCO et Alfred Kerbs sans inscription.'}
  };
  function render(){
    const lang=window.INNOVA_LANGUAGE?.locale||new URLSearchParams(location.search).get('lang')||'es';
    const w=copy[lang]||copy.es;
    if(mode==='b2c'){
      const set=(selector,text)=>document.querySelectorAll(selector).forEach(el=>{el.setAttribute('data-no-translate','');if(el.textContent!==text)el.textContent=text;});
      set('.topline',w.top);set('.hero-copy h1',w.title);set('.hero-copy > p',w.intro);set('.hero-actions > a',w.cta);
      document.querySelectorAll('.global-nav > a[href*="#seleccion"]').forEach(el=>el.setAttribute('data-home-explore',''));
      set('[data-home-explore]',w.nav);
      document.querySelectorAll('.global-nav > a[href*="#seleccion"]').forEach(el=>el.hash='marcas');
      set('.innova-copy > .eyebrow','INNOVA BOUTIQUE');set('.innova-copy h2',w.innovaTitle);set('.innova-copy > p',w.innova);
      set('.product-brand-row-jisco .product-brand-intro > p',w.jisco);set('.silhouette-home-feature__content > p',w.silhouette);
      set('body > footer > div:last-of-type > span',w.contact);
      document.title='Innova Boutique · '+w.cta;
      for(const selector of ['meta[name="description"]','meta[property="og:description"]'])document.querySelector(selector)?.setAttribute('content',w.seo);
    }
    document.documentElement.dataset.homeReady='true';
    // Explicit entry mode always wins. The shared language bridge keeps only tab navigation context.
    document.querySelectorAll('a[href]').forEach(el=>{
      const url=new URL(el.href,location.href);
      if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))return;
      if(!['/','/index.html'].includes(url.pathname)&&!/^\/(akoni|silhouette|balmain|jisco|alfred-kerbs)(\/|$)/.test(url.pathname))return;
      if(!url.searchParams.has('mode'))url.searchParams.set('mode',mode);
      url.searchParams.set('lang',lang);
      new URLSearchParams(location.search).forEach((value,key)=>{if((key.startsWith('utm_')||['gclid','fbclid','msclkid','gbraid','wbraid'].includes(key))&&!url.searchParams.has(key))url.searchParams.set(key,value);});
      if(el.href!==url.href)el.href=url.href;
    });
  }
  function start(){render();new MutationObserver(render).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  addEventListener('innova:languagechange',render);
})();
