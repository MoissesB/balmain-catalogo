(async function(){
  'use strict';
  if(window.INNOVA_VERIFIED_ACCESS)return;
  const script=document.currentScript,base=new URL('./',script.src);
  // The embedded selection panel delegates to its same-origin first-party parent.
  if(parent!==window){try{if(parent.location.origin===location.origin){
    function delegate(){if(!parent.INNOVA_VERIFIED_ACCESS)return;window.INNOVA_VERIFIED_ACCESS=parent.INNOVA_VERIFIED_ACCESS;dispatchEvent(new Event('innova-verified:changed'));}
    delegate();parent.addEventListener('innova-verified:ready',delegate,{once:true});
    addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='innova-verified:changed')dispatchEvent(new Event('innova-verified:changed'));});
    return;
  }}catch{}return;}
  async function load(path){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(path+'?v=20261214-password-eye1',base);s.onload=resolve;s.onerror=reject;document.head.append(s);});}
  if(!window.INNOVA_VERIFIED_CONFIG)await load('config.js');
  const config=window.INNOVA_VERIFIED_CONFIG;if(!config.enabled||!config.endpoint)return;
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('ui.css?v=20261214-password-eye1',base);document.head.append(css);
  await load('transport.js');await load('sync-core.js');
  if(!window.INNOVA_ORDER_STORE)await load('../order-store.js');
  const SESSION='innova-verified-session-v1',OWNER='innova-verified-owner-v1';
  let clientId=localStorage.getItem('innova-verified-client-id');if(!clientId){clientId=crypto.randomUUID();localStorage.setItem('innova-verified-client-id',clientId);}
  const copy=v=>JSON.parse(JSON.stringify(v));
  const call=window.INNOVA_VERIFIED_TRANSPORT.connect(config.endpoint);
  let view='choice',pending=false,link=window.INNOVA_PASSWORD_RESET_LINK||null,timer,busy=false;
  const words={
    es:{showPassword:'Mostrar contraseña',hidePassword:'Ocultar contraseña',welcomePending:'Tu cuenta ya está creada. No hemos podido confirmar el correo de bienvenida; puedes entrar normalmente.',entry:'Entrar / Registrarse',choiceIntro:'¿Ya tienes cuenta o quieres registrarte?',loginHelp:'Entra con tu correo y contraseña.',signupHelp:'Crea tu cuenta con los datos de tu óptica.',complete:'Completar registro',incomplete:'Tu sesión ya está iniciada. Faltan los datos de tu óptica para completar el registro.',backAccount:'Volver a Mi cuenta',account:'Mi cuenta',title:'Mi cuenta',login:'Iniciar sesión',signup:'Registrarse',email:'Correo electrónico',password:'Contraseña',confirmPassword:'Confirmar contraseña',forgot:'Olvidé mi contraseña',send:'Enviar enlace de recuperación',reset:'Guardar nueva contraseña',newPassword:'Elige una contraseña nueva.',passwordHint:'Usa al menos 15 caracteres. Puedes usar una frase con espacios.',mismatch:'Las contraseñas no coinciden.',credentials:'Correo o contraseña incorrectos.',unavailable:'No se pudo completar el registro. Si ya tienes cuenta, usa «Olvidé mi contraseña».',resetDone:'Contraseña actualizada. Inicia sesión con tu nueva contraseña.',register:'Guardar datos',name:'Nombre y apellidos',company:'Empresa / razón social',optical:'Nombre de la óptica',phone:'Teléfono con código de país',city:'Ciudad',country:'País',logout:'Cerrar sesión',close:'Cerrar',signed:'Sesión iniciada',intro:'Entra con tu correo y contraseña o crea tu cuenta.',sent:'Si hay una cuenta con ese correo, recibirás un enlace para restablecer la contraseña. Caduca en 10 minutos.',error:'No se pudo completar. Conservamos tu selección; vuelve a intentarlo.',expired:'El enlace ha caducado o ya se utilizó.',later:'Espera unos minutos antes de volver a intentarlo.',back:'Volver a iniciar sesión',home:'Volver al catálogo',registration:'Completa los datos de tu óptica. Se incluirán únicamente en la descarga de tu PDF.',pending:'Tu selección se conserva en este dispositivo mientras vuelve la conexión.'},
    en:{showPassword:'Show password',hidePassword:'Hide password',welcomePending:'Your account is ready. We could not confirm the welcome email; you can sign in as usual.',entry:'Sign in / Register',choiceIntro:'Do you have an account or would you like to register?',loginHelp:'Use your email and password.',signupHelp:'Create your account with your optical practice details.',complete:'Complete registration',incomplete:'You are already signed in. Your optical practice details are still needed to complete registration.',backAccount:'Back to My account',account:'My account',title:'My account',login:'Sign in',signup:'Register',email:'Email address',password:'Password',confirmPassword:'Confirm password',forgot:'Forgot password',send:'Send recovery link',reset:'Save new password',newPassword:'Choose a new password.',passwordHint:'Use at least 15 characters. A phrase with spaces is welcome.',mismatch:'The passwords do not match.',credentials:'Incorrect email or password.',unavailable:'Unable to register. If you already have an account, use Forgot password.',resetDone:'Password updated. Sign in with your new password.',register:'Save details',name:'Full name',company:'Company / registered name',optical:'Optical practice',phone:'Phone with country code',city:'City',country:'Country',logout:'Sign out',close:'Close',signed:'Signed in',intro:'Sign in with your email and password or create your account.',sent:'If an account exists for this email, you will receive a password reset link. It expires in 10 minutes.',error:'Unable to complete. Your selection is kept; please try again.',expired:'The link expired or has already been used.',later:'Wait a few minutes before trying again.',back:'Back to sign in',home:'Back to catalogue',registration:'Enter your optical practice details. They will only appear in your PDF download.',pending:'Your selection stays on this device while the connection recovers.'},
    fr:{showPassword:'Afficher le mot de passe',hidePassword:'Masquer le mot de passe',welcomePending:'Votre compte est créé. L’envoi de l’e-mail de bienvenue n’a pas pu être confirmé ; vous pouvez vous connecter normalement.',entry:'Se connecter / S’inscrire',choiceIntro:'Avez-vous un compte ou souhaitez-vous vous inscrire ?',loginHelp:'Utilisez votre adresse et votre mot de passe.',signupHelp:'Créez votre compte avec les informations de votre magasin.',complete:'Terminer l’inscription',incomplete:'Votre session est déjà ouverte. Les informations de votre magasin sont nécessaires pour terminer l’inscription.',backAccount:'Retour à Mon compte',account:'Mon compte',title:'Mon compte',login:'Se connecter',signup:'S’inscrire',email:'Adresse e-mail',password:'Mot de passe',confirmPassword:'Confirmer le mot de passe',forgot:'Mot de passe oublié',send:'Envoyer le lien de récupération',reset:'Enregistrer le nouveau mot de passe',newPassword:'Choisissez un nouveau mot de passe.',passwordHint:'Utilisez au moins 15 caractères. Les espaces sont acceptés.',mismatch:'Les mots de passe ne correspondent pas.',credentials:'Adresse ou mot de passe incorrect.',unavailable:'Inscription impossible. Si vous avez déjà un compte, utilisez Mot de passe oublié.',resetDone:'Mot de passe mis à jour. Connectez-vous avec votre nouveau mot de passe.',register:'Enregistrer les informations',name:'Nom et prénom',company:'Entreprise / raison sociale',optical:'Magasin d’optique',phone:'Téléphone avec indicatif du pays',city:'Ville',country:'Pays',logout:'Se déconnecter',close:'Fermer',signed:'Session ouverte',intro:'Connectez-vous avec votre adresse et votre mot de passe ou créez votre compte.',sent:'Si un compte existe pour cette adresse, vous recevrez un lien de réinitialisation. Il expire dans 10 minutes.',error:'Impossible de terminer. Votre sélection est conservée ; réessayez.',expired:'Le lien a expiré ou a déjà été utilisé.',later:'Patientez quelques minutes avant de réessayer.',back:'Retour à la connexion',home:'Retour au catalogue',registration:'Renseignez votre magasin d’optique. Ces données apparaîtront uniquement dans votre PDF.',pending:'Votre sélection reste sur cet appareil pendant le rétablissement de la connexion.'}
  };
  const lang=()=>window.INNOVA_LANGUAGE?.locale||new URLSearchParams(location.search).get('lang')||document.documentElement.lang?.slice(0,2)||'es';
  const t=k=>(words[lang()]||words.es)[k];
  let renderedLocale=lang();
  const el=(tag,text,attrs={})=>{const e=document.createElement(tag);if(text)e.textContent=text;for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
  const dialog=el('dialog',null,{class:'verified-dialog'}),header=el('header'),title=el('h2',t('title')),close=el('button','×',{type:'button','aria-label':t('close')}),body=el('div'),status=el('p',null,{role:'status','aria-live':'polite'});
  close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>dispatchEvent(new Event('innova-verified:closed')));header.append(title,close);dialog.append(header,body,status);document.body.append(dialog);
  const page=document.body.classList.contains('verified-access-page');
  function changed(session){
    if(!session){view='choice';pending=false;}
    if(session)localStorage.setItem(SESSION,JSON.stringify(session));else localStorage.removeItem(SESSION);
    dispatchEvent(new Event('innova-verified:changed'));
    document.querySelectorAll('[data-brand-order-frame]').forEach(f=>f.contentWindow?.postMessage({type:'innova-verified:changed'},location.origin));
    render();
  }
  const sync=window.INNOVA_VERIFIED_SYNC.create({call,clientId,read:()=>window.INNOVA_ORDER_STORE.read(),random:()=>crypto.randomUUID(),
    serialize:fn=>navigator.locks?navigator.locks.request('innova-verified-selection',fn):Promise.reject(new Error('sync_pending')),
    loadPending:email=>{try{const p=JSON.parse(localStorage.getItem('innova-verified-pending-v1')||'null');return p?.email===email?p.operation:null;}catch{return null;}},
    savePending:(email,operation)=>localStorage.setItem('innova-verified-pending-v1',JSON.stringify({email,operation})),
    clearPending:()=>localStorage.removeItem('innova-verified-pending-v1'),
    loadBaseline:email=>{try{const b=JSON.parse(localStorage.getItem('innova-verified-baseline-v1')||'null');return b?.email===email&&localStorage.getItem(OWNER)===email?b.selection:null;}catch{return null;}},
    saveBaseline:(email,selection)=>localStorage.setItem('innova-verified-baseline-v1',JSON.stringify({email,selection})),
    backup:()=>{const current=window.INNOVA_ORDER_STORE.read();if(current.items.length||Object.values(current.client||{}).some(Boolean)){localStorage.setItem('innova-verified-recovery-'+(localStorage.getItem(OWNER)||'guest'),JSON.stringify(current));}},
    replace:selection=>{window.INNOVA_ORDER_STORE.update(order=>{order.items=selection.items;order.catalogSnapshots={};order.client={};});if(sync.identity())localStorage.setItem(OWNER,sync.identity().email);},change:changed});
  function showError(error){status.textContent=t(({invalid_or_expired:'expired',try_later:'later',invalid_credentials:'credentials',invalid_password:'passwordHint',registration_unavailable:'unavailable'})[error.code]||'error');}
  async function action(fn){if(busy)return;busy=true;status.textContent='…';dialog.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){showError(e);}finally{busy=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}}
  function field(key,value=''){
    const secret=key==='password'||key==='confirmPassword';
    const label=el('label',t(key)),input=el('input',null,{name:key,type:secret?'password':key==='email'?'email':key==='phone'?'tel':'text',required:'',maxlength:secret?'128':'300'});input.value=value;
    if(secret){input.minLength=15;input.autocomplete=view==='login'&&!link?'current-password':'new-password';}
    if(key==='email')input.autocomplete='username';
    if(key==='phone'){input.pattern='\\+\\d[\\d\\s().-]{6,}';input.placeholder='+34 000 000 000';}
    if(secret){
      const field=el('div',null,{class:'verified-field'}),wrap=el('span',null,{class:'verified-password'});
      input.id='verified-password-'+crypto.randomUUID();label.htmlFor=input.id;
      const toggle=el('button',null,{type:'button',class:'verified-password-toggle','aria-controls':input.id,'aria-pressed':'false'});
      toggle.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="verified-eye-slash" d="m3 3 18 18"/></svg>';
      function updateToggle(){const visible=input.type==='text',name=t(visible?'hidePassword':'showPassword')+' ('+t(key)+')';toggle.setAttribute('aria-pressed',String(visible));toggle.setAttribute('aria-label',name);toggle.title=name;}
      toggle.onclick=()=>{input.type=input.type==='password'?'text':'password';updateToggle();};updateToggle();
      wrap.append(input,toggle);field.append(label,wrap);return field;
    }
    label.append(input);return label;
  }
  function form(keys,submit,fn){const f=el('form');keys.forEach(k=>f.append(field(k)));f.append(el('button',t(submit),{type:'submit'}));f.onsubmit=e=>{e.preventDefault();action(()=>fn(Object.fromEntries(new FormData(f))));};return f;}
  async function enter(result){pending=false;link=null;delete window.INNOVA_PASSWORD_RESET_LINK;await sync.enter(result);status.textContent='';if(result.accountCreated&&result.welcomeEmailStatus!=='accepted'){status.textContent=t('welcomePending');if(!dialog.open)dialog.showModal();}else if(!page&&!sync.identity().registrationRequired)dialog.close();}
  function render(){
    renderedLocale=lang();
    if(page){document.title=t('title')+' · Innova Boutique';document.documentElement.lang=lang();}
    title.textContent=t(!sync.identity()&&(view==='login'||view==='signup')?view:'title');close.setAttribute('aria-label',t('close'));body.replaceChildren();status.textContent='';
    const s=sync.identity();
    if(s?.registrationRequired&&view==='complete-registration'){title.textContent=t('complete');body.append(el('p',t('registration')),form(['name','company','optical','phone','city','country'],'register',async data=>{await call({action:'register',token:s.token,client:data});sync.registered();}),button('backAccount',()=>switchView('choice')));return;}
    if(s){body.append(el('p',t('signed')),el('p',s.email));if(s.registrationRequired)body.append(el('p',t('incomplete')),button('complete',()=>switchView('complete-registration')));const logout=el('button',t('logout'),{type:'button'});logout.onclick=()=>action(()=>sync.logout());body.append(logout);if(page)body.append(el('p'),el('a',t('home'),{href:'/?lang='+lang()}));return;}
    function switchView(next){view=next;pending=false;render();}
    function button(text,fn){const b=el('button',t(text),{type:'button'});b.onclick=fn;return b;}
    if(link){
      body.append(el('p',t('newPassword')),el('p',t('passwordHint')),form(['password','confirmPassword'],'reset',async data=>{
        if(data.password!==data.confirmPassword){status.textContent=t('mismatch');return;}
        await call({action:'reset',challenge:link.challenge,linkToken:link.token,password:data.password});
        link=null;delete window.INNOVA_PASSWORD_RESET_LINK;view='login';render();status.textContent=t('resetDone');
      }));return;
    }
    if(view==='choice'){
      body.append(el('p',t('choiceIntro')));
      const choices=el('div',null,{class:'verified-choices'});
      for(const choice of ['login','signup']){
        const b=el('button',null,{type:'button',class:'verified-choice'});
        b.append(el('strong',t(choice)),el('span',t(choice+'Help')));b.onclick=()=>switchView(choice);choices.append(b);
      }
      body.append(choices);return;
    }
    const tabs=el('nav',null,{class:'verified-tabs','aria-label':t('title')});
    for(const choice of ['login','signup']){const b=button(choice,()=>switchView(choice));b.setAttribute('aria-pressed',String(view===choice));tabs.append(b);}body.append(tabs);
    if(view==='forgot'){
      if(pending)body.append(el('p',t('sent')));
      else body.append(form(['email'],'send',async data=>{await call({action:'forgot',email:data.email,lang:lang()});pending=true;render();}));
      body.append(button('back',()=>switchView('login')));return;
    }
    if(view==='signup'){
      const registrationId=crypto.randomUUID();
      body.append(el('p',t('registration')),el('p',t('passwordHint')),form(['name','company','optical','phone','city','country','email','password','confirmPassword'],'signup',async data=>{
        if(data.password!==data.confirmPassword){status.textContent=t('mismatch');return;}
        const {email,password,confirmPassword,...client}=data;
        await enter(await call({action:'signup',email,password,client,lang:lang(),registrationId}));
      }));return;
    }
    body.append(el('p',t('intro')),form(['email','password'],'login',async data=>enter(await call({action:'login',email:data.email,password:data.password}))),button('forgot',()=>switchView('forgot')));

  }
  const api=window.INNOVA_VERIFIED_ACCESS={identity:()=>sync.identity(),open:(initialView='choice')=>{if(!sync.identity()&&!link){view=['choice','login','signup'].includes(initialView)?initialView:'choice';pending=false;}render();if(!dialog.open)dialog.showModal();},
    async quoteStatus(requestId){const s=sync.identity();if(!s||s.registrationRequired)throw new Error('not_signed_in');const result=await call({action:'quote.status',token:s.token,requestId});if(sync.identity()!==s)throw new Error('account_changed');return result;},
    async submitQuote(requestId,expectedItems){
      const s=sync.identity();if(!s||s.registrationRequired)throw new Error('not_signed_in');
      const signature=items=>JSON.stringify(items.map(i=>[i.brand,i.key,String(i.sku||''),Number(i.quantity)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
      const expected=signature(expectedItems);
      await sync.sync();if(sync.identity()!==s)throw new Error('account_changed');
      const active=await api.validateSession();if(!active.quotesEnabled)throw Object.assign(new Error('quotes_disabled'),{code:'quotes_disabled'});
      if(signature(window.INNOVA_ORDER_STORE.read().items)!==expected||signature(active.selection?.items||[])!==expected)throw Object.assign(new Error('selection_changed'),{code:'selection_changed'});
      const result=await call({action:'quote.submit',token:s.token,requestId,revision:active.revision,lang:lang()});
      if(sync.identity()!==s)throw new Error('account_changed');return result;
    },
    async validateSession(){const s=sync.identity();if(!s||s.registrationRequired)throw new Error('not_signed_in');try{const result=await call({action:'active',token:s.token,clientId});if(sync.identity()!==s)throw new Error('account_changed');return result;}catch(error){if(error.code==='not_signed_in')sync.clear();throw error;}},
    async ownPdfClient(){const s=sync.identity();if(!s||s.registrationRequired)throw new Error('not_signed_in');const result=await call({action:'exportProfile',token:s.token,explicitDownload:true});if(sync.identity()!==s)throw new Error('account_changed');return result.client;}};
  dispatchEvent(new Event('innova-verified:ready'));dispatchEvent(new Event('innova-verified:changed'));
  let entry;
  function mount(){
    if(page)return;
    const selection=document.querySelector('.brand-catalog-dock__order,[data-balmain-global-order],.floating-order');
    if(!selection)return;
    if(!entry){entry=el('button',null,{type:'button',class:'verified-entry'});entry.append(el('span','♙',{'aria-hidden':'true',class:'verified-entry-icon'}),el('span',t('entry'),{class:'verified-entry-label'}));entry.onclick=api.open;}
    const labelText=t(sync.identity()?'account':'entry');if(entry.getAttribute('aria-label')!==labelText)entry.setAttribute('aria-label',labelText);if(entry.title!==labelText)entry.title=labelText;const label=entry.querySelector('.verified-entry-label');if(label.textContent!==labelText)label.textContent=labelText;
    if(!entry.isConnected){let group=selection.closest('.verified-actions');if(!group){group=el('div',null,{class:'verified-actions'});selection.before(group);group.append(selection);}group.append(entry);}
  }
  mount();const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true});
  async function automatic(){if(!sync.identity())return;try{await sync.sync();}catch(error){if(error.code==='not_signed_in'){sync.clear();}else if(dialog.open)status.textContent=t('pending');}}
  addEventListener('innova-order:changed',()=>{if(sync.changed()){clearTimeout(timer);timer=setTimeout(automatic,700);}});
  addEventListener('online',automatic);addEventListener('focus',automatic);document.addEventListener('visibilitychange',()=>{if(!document.hidden)automatic();});
  setInterval(()=>{if(!document.hidden)automatic();},20000);
  addEventListener('innova:languagechange',()=>{mount();if(dialog.open&&lang()!==renderedLocale)render();});
  addEventListener('storage',async event=>{if(event.key===SESSION){try{const next=JSON.parse(event.newValue||'null');if(next?.token!==sync.identity()?.token){if(next)await sync.enter(next);else sync.clear();}}catch{}}});
  render();if(page){dialog.setAttribute('open','');close.hidden=true;}
  try{const saved=JSON.parse(localStorage.getItem(SESSION)||'null');if(saved?.token){await sync.enter(saved);automatic();}}catch(error){if(error.code==='not_signed_in'){localStorage.removeItem(SESSION);}else showError(error);}
})();
