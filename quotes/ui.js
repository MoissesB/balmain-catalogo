(() => {
  'use strict';
  const script=document.currentScript,base=new URL('./',script.src);
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('ui.css?v=20261222-quotes1',base);document.head.append(css);
  const language=()=>window.INNOVA_LANGUAGE?.locale||new URLSearchParams(location.search).get('lang')||'es';
  const text={
    es:{send:'Enviar solicitud con PDF',sending:'Registrando solicitud…',disabled:'El envío en línea aún no está activado.',note:'Solicitud sin compromiso. No confirma una compra ni realiza un cobro.',error:'No se pudo confirmar la solicitud. Tu selección se conserva; puedes volver a comprobarlo con el mismo botón.',changed:'La selección cambió durante la revisión. Ábrela de nuevo y comprueba las referencias antes de enviar.',empty:'Añade al menos una referencia.',login:'Inicia sesión y completa los datos de tu óptica para enviar.',checking:'Comprobando tu solicitud…',thanks:'Gracias, recibimos tu solicitud',demo:'Simulación local: solicitud registrada',next:'Mantente atento a tu teléfono, WhatsApp y correo. Innova te contactará para confirmar disponibilidad y preparar la cotización.',accepted:'El servicio de correo aceptó el envío a Innova y de tu copia con PDF. Revisa también la carpeta de spam.',pending:'Tu solicitud está registrada, pero no podemos confirmar todos los correos. Contacta con Innova e indica esta referencia.',missing:'No encontramos esta solicitud en tu cuenta. Comprueba el enlace o inicia sesión con la cuenta que la envió.',reference:'Referencia',back:'Volver a mi selección',account:'Crear cuenta / Iniciar sesión',time:'El equipo te confirmará el plazo de atención al contactar contigo.'},
    en:{send:'Send request with PDF',sending:'Registering request…',disabled:'Online sending is not active yet.',note:'No-obligation enquiry. No purchase or payment is confirmed.',error:'Unable to confirm the request. Your selection is kept; use the same button to check again.',changed:'Your selection changed. Open it again and review the references before sending.',empty:'Add at least one frame.',login:'Sign in and complete your optical practice details to send.',checking:'Checking your request…',thanks:'Thank you, we received your request',demo:'Local simulation: request registered',next:'Please watch your phone, WhatsApp and email. Innova will contact you to confirm availability and prepare your quotation.',accepted:'The email service accepted both messages with the PDF attachment. Please check your spam folder too.',pending:'Your request is registered, but we cannot confirm every email. Contact Innova with this reference.',missing:'This request was not found in your account. Check the link or sign in with the account that submitted it.',reference:'Reference',back:'Back to my selection',account:'Create account / Sign in',time:'The team will confirm the response timeframe when contacting you.'},
    fr:{send:'Envoyer la demande avec PDF',sending:'Enregistrement de la demande…',disabled:'L’envoi en ligne n’est pas encore activé.',note:'Demande sans engagement. Aucun achat ni paiement n’est confirmé.',error:'Impossible de confirmer la demande. Votre sélection est conservée ; utilisez le même bouton pour vérifier.',changed:'Votre sélection a changé. Ouvrez-la à nouveau et vérifiez les références avant l’envoi.',empty:'Ajoutez au moins une monture.',login:'Connectez-vous et complétez les informations de votre magasin.',checking:'Vérification de votre demande…',thanks:'Merci, nous avons reçu votre demande',demo:'Simulation locale : demande enregistrée',next:'Surveillez votre téléphone, WhatsApp et votre messagerie. Innova vous contactera pour confirmer la disponibilité et préparer votre devis.',accepted:'Le service de messagerie a accepté les deux envois avec le PDF. Vérifiez également vos courriers indésirables.',pending:'Votre demande est enregistrée, mais tous les e-mails ne sont pas confirmés. Contactez Innova avec cette référence.',missing:'Cette demande est introuvable dans votre compte. Vérifiez le lien ou connectez-vous avec le compte utilisé pour l’envoi.',reference:'Référence',back:'Retour à ma sélection',account:'Créer un compte / Se connecter',time:'L’équipe confirmera le délai de réponse lors de sa prise de contact.'}
  };
  const t=key=>(text[language()]||text.es)[key];
  const node=(tag,value,attrs={})=>{const el=document.createElement(tag);if(value)el.textContent=value;for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);return el;};
  const signature=items=>JSON.stringify(items.map(i=>[i.brand,i.key,String(i.sku||''),Number(i.quantity)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
  function createButton(){
    const box=node('section',null,{class:'quote-submit'}),button=node('button',t('send'),{type:'button',class:'quote-send'}),status=node('p','',{role:'status'});
    box.append(button,node('p',t('note'),{class:'quote-note'}),status);
    let busy=false;
    const refresh=()=>{button.disabled=busy||!window.INNOVA_QUOTES_CONFIG?.enabled;if(!window.INNOVA_QUOTES_CONFIG?.enabled)status.textContent=t('disabled');};refresh();
    button.onclick=async()=>{
      if(busy||!window.INNOVA_QUOTES_CONFIG?.enabled)return;
      const api=window.INNOVA_VERIFIED_ACCESS,owner=api?.identity();
      if(!owner||owner.registrationRequired){status.textContent=t('login');api?.open();return;}
      const items=window.INNOVA_ORDER_STORE.read().items;if(!items.length){status.textContent=t('empty');return;}
      busy=true;refresh();button.textContent=t('sending');status.textContent='';
      try{
        const key='innova-quote-attempt:'+owner.email,sig=signature(items);
        let attempt;try{attempt=JSON.parse(sessionStorage.getItem(key)||'null');}catch{}
        if(!attempt||attempt.signature!==sig)attempt={id:crypto.randomUUID(),signature:sig};
        sessionStorage.setItem(key,JSON.stringify(attempt));
        let result;
        if(attempt.attempted){try{result=await api.quoteStatus(attempt.id);}catch(error){if(error.code!=='request_not_found')throw error;}}
        if(!result){attempt.attempted=true;sessionStorage.setItem(key,JSON.stringify(attempt));result=await api.submitQuote(attempt.id,items);}
        if(!result?.registered||result.requestId!==attempt.id||api.identity()!==owner)throw new Error('unconfirmed');
        sessionStorage.setItem('innova-quote-return:'+attempt.id,location.href);
        location.assign('/gracias/?request='+encodeURIComponent(attempt.id)+'&lang='+language());
      }catch(error){status.textContent=error.code==='selection_changed'||error.code==='revision_conflict'?t('changed'):error.code==='quotes_disabled'?t('disabled'):t('error');}
      finally{busy=false;button.textContent=t('send');refresh();}
    };
    return box;
  }
  async function thanks(){
    const host=document.querySelector('[data-quote-receipt]');if(!host)return;
    const title=document.querySelector('[data-quote-title]');title.textContent=t('checking');host.replaceChildren(node('p',t('checking')));
    const api=window.INNOVA_VERIFIED_ACCESS;
    if(!api?.identity()){
      host.replaceChildren(node('p',t('login')));const button=node('button',t('account'),{type:'button',class:'quote-send'});button.onclick=()=>api?.open();host.append(button);return;
    }
    try{
      const id=new URLSearchParams(location.search).get('request');if(!/^[a-f0-9-]{16,80}$/i.test(id||''))throw new Error('invalid_request');
      const result=await api.quoteStatus(id);if(!result.registered||result.requestId!==id)throw new Error('unconfirmed');
      title.textContent=t(window.INNOVA_REVIEW_ONLY?'demo':'thanks');
      host.replaceChildren(node('p',t('reference')+': '+result.reference,{class:'quote-reference'}),node('p',t('next')),node('p',t('time')),
        node('p',t(result.teamMail==='accepted'&&result.customerMail==='accepted'&&result.pdf==='ready'?'accepted':'pending'),{role:'status'}),node('p',t('note'),{class:'quote-note'}));
      const email=node('a','sales@innova-eyewear.com',{href:'mailto:sales@innova-eyewear.com'});host.append(email);
      let back='/';try{const url=new URL(sessionStorage.getItem('innova-quote-return:'+id)||'/',location.origin);if(url.origin===location.origin)back=url.href;}catch{}
      host.append(node('a',t('back'),{href:back,class:'quote-back'}));
    }catch{title.textContent='Innova Boutique';host.replaceChildren(node('p',t('missing')));}
  }
  window.INNOVA_QUOTE_UI={createButton,thanks};
  function mount(){const pdf=document.querySelector('[data-order-pdf]');if(pdf&&!document.querySelector('.quote-submit'))pdf.parentElement.append(createButton());if(document.querySelector('[data-quote-receipt]'))thanks();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  addEventListener('innova-verified:ready',mount);addEventListener('innova-verified:changed',()=>{if(document.querySelector('[data-quote-receipt]'))thanks();});
})();
