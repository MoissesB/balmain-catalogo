(async function(){
  'use strict';
  if(window.INNOVA_CUSTOMER_ACCOUNT_DISABLED||window.INNOVA_CUSTOMER_CONFIG?.accountAccessDisabled)return;
  if(window.INNOVA_CUSTOMER_UI)return;window.INNOVA_CUSTOMER_UI=true;
  const base=new URL('./',document.currentScript.src),KEY='innova-boutique-order-v1';
  const text={
    es:{account:'Mi cuenta',title:'Tu espacio en Innova',email:'Correo electrónico',continue:'Continuar',register:'Registrar mi óptica',name:'Nombre y apellidos',optical:'Nombre de la óptica',company:'Empresa / razón social',phone:'Teléfono con código de país (+)',city:'Ciudad',country:'País',notes:'Observaciones',close:'Cerrar',logout:'Cerrar sesión',save:'Guardar selección',history:'Selecciones y documentos guardados',restore:'Recuperar selección',pdf:'Descargar PDF',selection:'Selección guardada',guest:'Selección anterior al acceso',document:'PDF preparado',units:'piezas',empty:'Todavía no hay selecciones guardadas.',local:'Guardado en este navegador. La recuperación entre dispositivos aún no está activada.',cloud:'Sesión reconocida. Tus selecciones se guardan en tu cuenta de Innova.',intro:'Acceso comercial por correo, sin verificación de identidad. La primera vez te pediremos los datos de tu óptica.',saved:'Selección guardada.',failed:'No se pudo guardar. Conservamos la selección actual; vuelve a intentarlo.',conflict:'Hay una versión más reciente de otro dispositivo. Tu selección también quedó guardada en el historial; elige cuál recuperar.',pending:'Hay cambios pendientes de sincronizar en este dispositivo. No se han sustituido por la versión de la nube.',sync:'Volver a intentar la sincronización',missing:'No encontramos este correo en este navegador. Completa el registro de tu óptica.',mismatch:'Usa el correo de tu cuenta de Innova.',loading:'Preparando tu espacio…',more:'Ver más',prepared:'Los PDF son documentos preparados para revisión comercial; guardarlos no envía un pedido.',working:'Guardando…'},
    en:{account:'My account',title:'Your Innova account',email:'Email address',continue:'Continue',register:'Register my optical practice',name:'Full name',optical:'Optical practice name',company:'Company / registered business name',phone:'Phone number with country code (+)',city:'City',country:'Country',notes:'Notes',close:'Close',logout:'Sign out',save:'Save selection',history:'Saved selections and documents',restore:'Restore selection',pdf:'Download PDF',selection:'Saved selection',guest:'Selection saved before signing in',document:'Prepared PDF',units:'pieces',empty:'You have no saved selections yet.',local:'Saved in this browser. Recovery across devices is not active yet.',cloud:'Session recognised. Your selections are saved to your Innova account.',intro:'Email-based trade access, without identity verification. When you register, we will ask for your optical practice details.',saved:'Selection saved.',failed:'We could not save your changes. Your current selection is still here; please try again.',conflict:'Another device has saved a newer version. Your selection is also in the history; choose which one to restore.',pending:'This device has changes waiting to sync. They have not been replaced by the cloud version.',sync:'Try syncing again',missing:'This email is not registered in this browser. Please enter your optical practice details.',mismatch:'Use the email address for your Innova account.',loading:'Loading your account…',more:'Load more',prepared:'PDFs are documents prepared for commercial review. Saving one does not submit an order.',working:'Saving…'},
    fr:{account:'Mon compte',title:'Votre espace Innova',email:'Adresse e-mail',continue:'Continuer',register:'Inscrire mon magasin d’optique',name:'Nom et prénom',optical:'Nom du magasin d’optique',company:'Entreprise / raison sociale',phone:'Téléphone avec indicatif du pays (+)',city:'Ville',country:'Pays',notes:'Remarques',close:'Fermer',logout:'Se déconnecter',save:'Enregistrer la sélection',history:'Sélections et documents enregistrés',restore:'Retrouver cette sélection',pdf:'Télécharger le PDF',selection:'Sélection enregistrée',guest:'Sélection enregistrée avant la connexion',document:'PDF préparé',units:'pièces',empty:'Vous n’avez pas encore de sélection enregistrée.',local:'Enregistré dans ce navigateur. La récupération sur un autre appareil n’est pas encore activée.',cloud:'Session reconnue. Vos sélections sont enregistrées dans votre espace Innova.',intro:'Accès professionnel par adresse e-mail, sans vérification d’identité. Lors de l’inscription, nous vous demanderons les coordonnées de votre magasin d’optique.',saved:'Sélection enregistrée.',failed:'L’enregistrement a échoué. Votre sélection actuelle est conservée ; veuillez réessayer.',conflict:'Une version plus récente a été enregistrée sur un autre appareil. Votre sélection figure aussi dans l’historique ; choisissez celle que vous souhaitez retrouver.',pending:'Des modifications attendent d’être synchronisées sur cet appareil. Elles n’ont pas été remplacées par la version en ligne.',sync:'Réessayer la synchronisation',missing:'Cette adresse n’est pas enregistrée dans ce navigateur. Renseignez les coordonnées de votre magasin d’optique.',mismatch:'Utilisez l’adresse e-mail de votre compte Innova.',loading:'Chargement de votre espace…',more:'Afficher la suite',prepared:'Les PDF sont des documents préparés pour étude commerciale. Leur enregistrement ne transmet aucune commande.',working:'Enregistrement…'}
  };
  const lang=()=>window.INNOVA_LANGUAGE?.locale||document.documentElement.lang?.slice(0,2)||'es';
  text.es.changeEmail='Usar otro correo';text.en.changeEmail='Use a different email';text.fr.changeEmail='Utiliser une autre adresse';
  Object.assign(text.es,{invalidEmail:'Introduce un correo completo, por ejemplo nombre@optica.com.',invalidPhone:'Incluye +, el código del país y al menos siete dígitos en el teléfono.',registered:'Este correo ya está registrado. Vuelve al acceso e introduce ese correo.',expired:'La sesión ha terminado. Vuelve a entrar con tu correo.'});
  Object.assign(text.en,{invalidEmail:'Enter a complete email address, such as name@opticalpractice.com.',invalidPhone:'Include +, the country code and at least seven digits in your phone number.',registered:'This email is already registered. Return to sign-in and enter that address.',expired:'Your session has ended. Sign in again with your email address.'});
  Object.assign(text.fr,{invalidEmail:'Saisissez une adresse e-mail complète, par exemple nom@opticien.fr.',invalidPhone:'Indiquez +, l’indicatif du pays et au moins sept chiffres pour le téléphone.',registered:'Cette adresse est déjà enregistrée. Revenez à la connexion et saisissez cette adresse.',expired:'Votre session est terminée. Reconnectez-vous avec votre adresse e-mail.'});
  text.es.cloudIntro='Accede a tu cuenta Innova para recuperar tus selecciones.';
  text.en.cloudIntro='Sign in to your Innova account to recover your selections.';
  text.fr.cloudIntro='Connectez-vous à votre espace Innova pour retrouver vos sélections.';
  const t=k=>(text[lang()]||text.es)[k]||k;
  const el=(tag,attrs={},value)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='class')n.className=v;else n.setAttribute(k,v);}if(value!==undefined)n.textContent=value;return n;};
  const read=()=>window.INNOVA_ORDER_STORE.read();
  const pendingKey=id=>'innova-customer-unsynced:'+id;
  let service,profile=null,registration=null,busy=false,applying=false,timer,queue=Promise.resolve(),lastSaved='',cursor=null,renderedLocale=null,startupIssue=false,accessResolver=null,editingContact=false;
  const dialog=el('dialog',{'class':'customer-dialog','aria-labelledby':'customer-title','data-no-translate':''});
  const head=el('header'),title=el('h2',{id:'customer-title'}),close=el('button',{type:'button','aria-label':t('close')},'×');head.append(title,close);
  const body=el('div',{class:'customer-content'}),status=el('p',{class:'customer-status',role:'status','aria-live':'polite'});
  dialog.append(head,body,status);document.body.append(dialog);close.onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{if(accessResolver){const resolve=accessResolver;accessResolver=null;resolve(null);}});
  const button=el('button',{type:'button',class:'customer-entry','data-no-translate':'','aria-haspopup':'dialog'},'♙ '+t('account'));
  if(new URLSearchParams(location.search).get('embeddedOrder')!=='1')document.body.append(button);
  const message=(key)=>{status.textContent=t(key);};
  const error=e=>{const key=({cloud_conflict:'conflict',email_mismatch:'mismatch',invalid_email:'invalidEmail',invalid_phone:'invalidPhone',already_registered:'registered',not_signed_in:'expired'})[e.code]||'failed';if(e.code==='not_signed_in'){profile=null;registration=null;render();if(!dialog.open)dialog.showModal();}message(key);};
  function field(key,value='',readonly=false){const label=el('label',{},t(key)),input=el('input',{name:key,type:key==='email'?'email':key==='phone'?'tel':'text',autocomplete:({name:'name',email:'email',company:'organization',phone:'tel',city:'address-level2',country:'country-name'})[key]||'off',required:'',maxlength:'2000'});input.value=value;if(key==='phone'){input.pattern='\\+\\d[\\d\\s().-]{6,}';input.placeholder='+34 000 000 000';}if(readonly)input.readOnly=true;label.append(input);return label;}
  function action(label,fn,secondary=false){const b=el('button',{type:'button',class:secondary?'customer-secondary':''},t(label));b.onclick=async()=>{if(busy)return;busy=true;b.disabled=true;try{await fn();}catch(e){error(e);}finally{busy=false;b.disabled=false;}};return b;}
  const accountGate=new window.INNOVA_ADD_GATE({
    currentOwner:()=>profile&&!profile.new?profile.id:null,
    requestAccess:()=>new Promise(resolve=>{accessResolver=resolve;status.textContent='';render();if(!dialog.open)dialog.showModal();}),
    commit:async(intent,owner)=>{
      if(profile?.id!==owner)throw new Error('account_changed');
      if(service.mode==='cloud'){
        clearTimeout(timer);await save();
        const next=await service.execute({action:'add',requestId:intent.id,item:intent.item,owner});profile=next;replace(next.draft);contactSummary();return {count:next.draft.items.reduce((s,i)=>s+Number(i.quantity||0),0)};
      }
      const current=window.INNOVA_ORDER_STORE.update(order=>{
        const applied=order.customerAppliedIntents||[];
        if(applied.some(x=>x.owner===owner&&x.id===intent.id))return;
        const item={...intent.item,quantity:Math.max(1,Math.min(9999,Math.trunc(Number(intent.item.quantity))||1))};
        const old=order.items.find(x=>x.key===item.key);
        if(old)old.quantity=Math.min(9999,Number(old.quantity||0)+item.quantity);else order.items.push(item);
        order.customerOwner=owner;order.customerAppliedIntents=[...applied,{owner,id:intent.id}].slice(-500);
      });
      window.dispatchEvent(new StorageEvent('storage',{key:KEY,newValue:JSON.stringify(current)}));
      await save();
    },
  });
  window.INNOVA_CUSTOMER_REQUEST_ADD=intent=>accountGate.request(intent);
  function contactSummary(){
    const section=document.querySelector('.order-client');if(!section)return;
    const ready=Boolean(profile&&!profile.new);section.classList.toggle('customer-profile-ready',ready&&!editingContact);
    const emailField=section.querySelector('[data-client="email"]');if(emailField)emailField.readOnly=ready;
    let summary=section.querySelector('[data-customer-summary]');
    if(!summary){summary=el('div',{'data-customer-summary':'','data-no-translate':''});section.querySelector('.order-form').before(summary);}
    if(!ready){summary.replaceChildren();return;}
    const contact=read().client,content=[contact.name,contact.optical,contact.company,contact.email,contact.phone,[contact.city,contact.country].filter(Boolean).join(', ')].filter(Boolean).join('\n');
    if(summary.dataset.value===content&&summary.dataset.locale===lang())return;
    summary.dataset.value=content;summary.dataset.locale=lang();summary.replaceChildren(el('p',{},content));
    const label=({es:'Editar datos de la óptica',en:'Edit optical practice details',fr:'Modifier les coordonnées du magasin'})[lang()]||'Editar datos';
    const edit=el('button',{type:'button'},label);edit.onclick=()=>{editingContact=true;section.classList.remove('customer-profile-ready');section.querySelector('input')?.focus();};summary.append(edit);
  }
  function replace(order){applying=true;const current=read(),next={...order,catalogSnapshots:current.catalogSnapshots||order.catalogSnapshots||{}};if(profile&&!profile.new)next.customerOwner=profile.id;else delete next.customerOwner;window.INNOVA_ORDER_STORE.update(o=>{for(const k of Object.keys(o))delete o[k];Object.assign(o,next);});window.dispatchEvent(new StorageEvent('storage',{key:KEY,newValue:JSON.stringify(next)}));lastSaved=JSON.stringify(next);applying=false;}
  function submit(form,fn){form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const b=form.querySelector('button');b.disabled=true;try{await fn(Object.fromEntries(new FormData(form)));}catch(e){error(e);}finally{busy=false;b.disabled=false;}};}
  async function enter(p){profile=p;registration=null;if(p?.new){registration=p.client;render();return;}
    if(!p)return render();
    if(service.mode==='cloud'){
      let pending;try{pending=JSON.parse(localStorage.getItem(pendingKey(p.id))||'null');}catch{}
      pending=pending||await window.INNOVA_CUSTOMER_STORAGE.pending(p.id);
      if(pending){
        const order=pending.order||pending;
        if(pending.revision===service.revision){replace(order);lastSaved='';schedule();message('pending');}
        else{
          await service.execute({action:'version',owner:p.id,order,kind:'selection'});
          await window.INNOVA_CUSTOMER_STORAGE.pending(p.id,null);localStorage.removeItem(pendingKey(p.id));
          replace(p.draft);message('conflict');
        }
      }
      else if(p.draft)replace(p.draft);
    }else if(p.draft)replace(p.draft);
    render();
    if(accessResolver){const resolve=accessResolver;accessResolver=null;dialog.close();resolve(p.id);}
  }
  function save(explicit=false){const owner=profile?.id;queue=queue.catch(()=>{}).then(()=>performSave(explicit,owner));return queue;}
  async function performSave(explicit,expectedOwner){if(!profile||profile.new||applying||profile.id!==expectedOwner)return;const p=profile,order=read(),json=JSON.stringify(order);if(!explicit&&json===lastSaved)return;
    const pending=JSON.stringify({order,revision:service.revision});
    if(service.mode==='cloud')localStorage.setItem(pendingKey(p.id),pending);
    if(service.mode==='cloud')await window.INNOVA_CUSTOMER_STORAGE.pending(p.id,JSON.parse(pending));
    await service.execute({action:'save',owner:p.id,order});if(profile?.id!==p.id)return;
    if(service.mode==='cloud'&&localStorage.getItem(pendingKey(p.id))===pending){await window.INNOVA_CUSTOMER_STORAGE.pending(p.id,null);localStorage.removeItem(pendingKey(p.id));}
    lastSaved=json;if(explicit){await service.execute({action:'version',owner:p.id,order,kind:'selection'});message('saved');await history();}
  }
  const schedule=()=>{if(applying||!profile||profile.new)return;
    if(service.mode==='cloud')try{localStorage.setItem(pendingKey(profile.id),JSON.stringify({order:read(),revision:service.revision}));}catch(e){error(e);}
    clearTimeout(timer);timer=setTimeout(()=>save().catch(error),2500);
  };
  async function history(more=false){if(!profile||profile.new)return;const owner=profile.id;const result=await service.execute({action:'list',owner,cursor:more?cursor:null});if(profile?.id!==owner)return;
    const list=body.querySelector('[data-history]');if(!list)return;if(!more)list.replaceChildren();const rows=Array.isArray(result)?result:result.rows;cursor=result.cursor;
    if(!rows.length&&!more)list.append(el('p',{},t('empty')));
    for(const row of rows){const item=el('article',{class:'customer-history-row'});item.append(el('strong',{},t(row.kind==='pdf'?'document':row.kind==='guest'?'guest':'selection')),el('small',{},new Date(row.created).toLocaleString(lang())+' · '+row.units+' '+t('units')));
      item.append(action('restore',async()=>{try{await save();}catch(e){if(e.code!=='cloud_conflict')throw e;}const order=await service.execute({action:'restore',id:row.id,owner});replace(order);message('saved');},true));
      if(row.pdf)item.append(action('pdf',async()=>{const blob=await service.document(row.id);if(profile?.id!==owner)return;const url=URL.createObjectURL(blob),a=el('a',{href:url,download:'innova-documento-'+new Date(row.created).toISOString().slice(0,10)+'.pdf'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);},true));list.append(item);
    }
    body.querySelector('[data-more]')?.remove();if(result.more){const more=action('more',()=>history(true),true);more.dataset.more='';body.append(more);}
  }
  function render(){renderedLocale=lang();title.textContent=t('title');button.textContent='♙ '+t('account');close.setAttribute('aria-label',t('close'));body.replaceChildren();contactSummary();
    body.append(el('p',{class:'customer-scope'},t(service?.mode==='cloud'?(profile&&!profile.new?'cloud':'cloudIntro'):'local')));
    if(!service){body.append(el('p',{},t('loading')));return;}
    if(registration||profile?.new){const c=registration||profile.client,form=el('form',{class:'customer-form'});for(const key of ['email','name','optical','company','phone','city','country'])form.append(field(key,c[key]||'',service.mode==='cloud'&&key==='email'));
      form.append(el('button',{type:'submit'},t('register')));submit(form,async client=>{const p=await service.execute({action:'register',client,order:read().customerOwner?{items:[],client}:read()});await enter(p);message('saved');});form.append(action('changeEmail',async()=>{profile=null;registration=null;render();},true));body.append(form);return;}
    if(!profile){body.append(el('p',{},t('intro')));const form=el('form',{class:'customer-form'});form.append(field('email',read().client?.email||''),el('button',{type:'submit'},t('continue')));submit(form,async data=>{
      const guest=read();try{let p=await service.execute({action:'login',email:data.email,guest});
      if(service.mode==='cloud'&&!p.new&&guest.items.length&&(!guest.customerOwner||guest.customerOwner===p.id)){
        const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');
        const identity=await digest(JSON.stringify(guest.items));
        await service.execute({action:'version',requestId:'guest-archive-'+identity,order:guest,kind:'guest',owner:p.id});
        if(!guest.customerOwner)for(const item of guest.items)p=await service.execute({action:'add',requestId:'guest-'+identity+'-'+(await digest(item.key)).slice(0,20),item,owner:p.id});
      }await enter(p);}
      catch(e){if(e.code==='not_found_here'){registration={...guest.client,email:data.email};render();message('missing');}else throw e;}
    });body.append(form);return;}
    body.append(el('h3',{},profile.client.optical||profile.client.name),el('p',{},profile.email));
    const controls=el('div',{class:'customer-actions'});controls.append(action('save',()=>save(true)),action('logout',async()=>{clearTimeout(timer);await queue.catch(()=>{});await save();await service.execute({action:'logout'});profile=null;lastSaved='';replace({items:[],client:{}});render();},true));
    if(service.mode==='cloud')controls.append(action('sync',async()=>{await service.execute({action:'active'});await save(true);},true));body.append(controls,el('h3',{},t('history')),el('p',{class:'customer-scope'},t('prepared')),el('div',{'data-history':''}));history().catch(error);
  }
  button.onclick=()=>{if(!startupIssue){status.textContent='';render();}dialog.showModal();};
  window.addEventListener('innova:languagechange',()=>{if(lang()!==renderedLocale&&(!dialog.querySelector('form')||!dialog.open))render();});
  window.addEventListener('innova-order:changed',()=>{schedule();contactSummary();});window.addEventListener('storage',e=>{if(e.key===KEY){schedule();contactSummary();}});
  window.addEventListener('innova-customer:pdf',e=>{const {order,blob,owner}=e.detail;if(!profile||profile.new||owner!==profile.id)return;
    queue=queue.catch(()=>{}).then(()=>service.execute({action:'version',owner,order,kind:'pdf'},blob)).then(()=>{if(dialog.open)history();}).catch(error);
  });
  window.INNOVA_CUSTOMER_OWNER=()=>profile&&!profile.new?profile.id:null;
  try{
    await window.INNOVA_CUSTOMER_STORAGE.ready;
    if(window.INNOVA_CUSTOMER_CONFIG.backendEnabled){const module=await import(new URL('internal.mjs?v=20261209-live3',base));service=await module.connect(window.INNOVA_CUSTOMER_CONFIG.endpoint);}
    else service={...window.INNOVA_CUSTOMER_STORAGE,mode:'local'};
    profile=await service.execute({action:'active'});
    service.changes.addEventListener('message',async()=>{
      if(busy)return;
      try{const next=await service.execute({action:'active'});if(next?.id===profile?.id)return;
        clearTimeout(timer);profile=next;registration=null;lastSaved='';replace(next?.draft||{items:[],client:{}});render();
      }catch(e){profile=null;registration=null;render();error(e);}
    });
    if(profile&&!profile.new){const current=read();if(current.items.length&&!current.customerOwner)await service.execute({action:'version',owner:profile.id,order:current,kind:'guest'});await enter(profile);}
    render();window.INNOVA_CUSTOMER_READY=true;window.dispatchEvent(new Event('innova-customer:ready'));
  }catch(e){startupIssue=true;title.textContent=t('title');body.replaceChildren();error(e);}
})();
