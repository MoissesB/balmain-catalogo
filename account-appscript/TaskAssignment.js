/* Server-only task notifications. This key is independent of Boutique identities. */
var InnovaTaskMail=(function(){
  'use strict';
  var origin='https://actual-mediumseagreen-dotterel-53.hostingersite.com';
  var uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  function fail(code){throw new Error(code);}
  function exact(value,keys){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(function(k){return keys.indexOf(k)<0;}))fail('invalid_request');}
  function text(value,max){if(typeof value!=='string'||!value.trim()||value.length>max||/[\x00-\x1f\x7f]/.test(value))fail('invalid_request');return value.trim();}
  function configValid(c){return c&&c.enabled===true&&c.keyId==='innova-analysis-v1'&&/^[a-f0-9]{64}$/.test(c.secretHex||'')&&c.origin===origin&&c.recipients&&typeof c.recipients==='object'&&!Array.isArray(c.recipients);}
  function signingText(r){return ['innova-task-v1',r.keyId,String(r.sentAt),r.nonce,r.payload].join('\n');}
  function authenticate(r,c,crypto,now){
    if(!configValid(c))fail('task_mail_disabled');
    exact(r,['action','keyId','sentAt','nonce','payload','signature']);
    if(r.action!=='task-assignment.send'||r.keyId!==c.keyId||!Number.isSafeInteger(r.sentAt)||Math.abs(now-r.sentAt)>300000||typeof r.nonce!=='string'||!uuid.test(r.nonce)||typeof r.payload!=='string'||r.payload.length>4000||typeof r.signature!=='string'||!/^[a-f0-9]{64}$/.test(r.signature))fail('unauthorized');
    if(!crypto.equal(r.signature,crypto.sign(signingText(r),c.secretHex)))fail('unauthorized');
    var p;try{p=JSON.parse(r.payload);}catch(e){fail('invalid_request');}
    exact(p,['eventId','taskId','recipientId','title','brandId','project']);
    ['eventId','taskId','recipientId'].forEach(function(k){if(typeof p[k]!=='string'||!uuid.test(p[k]))fail('invalid_request');});
    text(p.title,200);if(p.project!==undefined)text(p.project,80);
    if(p.brandId!==undefined&&(typeof p.brandId!=='string'||!uuid.test(p.brandId)))fail('invalid_request');
    return p;
  }
  function escape(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function render(p,person){
    var e=escape,url=origin+'/admin?task='+p.taskId+(p.brandId?'&brand='+p.brandId:'');
    var subject=(person.testOnly===true?'[PRUEBA INNOVA API] ':'')+'Innova · Nueva tarea asignada',intro=person.testOnly===true?'Prueba controlada de conexión. No se ha creado ni asignado una tarjeta real.':'Se te ha asignado una tarea en el portal de Innova.';
    var lines=['Hola '+person.name+',','',intro,p.title,p.project?'Proyecto: '+p.project:'','',url,'','Entra en el portal con tu propia cuenta para revisar la tarea.','Innova Boutique · Innova Eyewear','info@innova-eyewear.com'];
    var html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+subject+'</title></head><body style="margin:0;background:#f7f8fa;color:#171514;font:15px/1.6 Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;table-layout:fixed;background:white;border:1px solid #dfe3e8;border-top:3px solid #a07b5b"><tr><td style="padding:28px 24px"><img src="https://innova-boutique.com/assets/innova-logo.png" alt="INNOVA" width="205" style="width:205px;max-width:100%;height:auto"><p style="font-size:11px;letter-spacing:1.5px">INNOVA · PORTAL DE ANÁLISIS</p><h1 style="font:400 28px/1.2 Georgia,serif">Nueva tarea asignada</h1><p>Hola '+e(person.name)+',</p><p>'+intro+'</p><p style="font-size:18px;font-weight:bold;overflow-wrap:anywhere">'+e(p.title)+'</p>'+(p.project?'<p style="overflow-wrap:anywhere">Proyecto: '+e(p.project)+'</p>':'')+'<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#171514" style="padding:14px 20px"><a href="'+e(url)+'" style="color:white;font-weight:bold;text-decoration:none">Ver mi tarea</a></td></tr></table><p style="font-size:13px">Entra en el portal con tu propia cuenta para revisar la tarea.</p><p style="font-size:12px;word-break:break-all;overflow-wrap:anywhere">Si el botón no funciona: <a style="color:#51473f" href="'+e(url)+'">'+e(url)+'</a></p><p style="border-top:1px solid #eee;padding-top:18px;font-size:12px">Innova Boutique · Innova Eyewear<br><a style="color:#51473f" href="mailto:info@innova-eyewear.com">info@innova-eyewear.com</a></p></td></tr></table></td></tr></table></body></html>';
    return {subject:subject,html:html,text:lines.filter(Boolean).join('\n'),name:'Innova Boutique',replyTo:'info@innova-eyewear.com',url:url};
  }
  function execute(r,c,env){
    var p=authenticate(r,c,env,env.now());
    return env.lock(function(){
      var id='task-mail-event:'+env.hash(p.eventId),digest=env.hash(r.payload),receipt=env.get('limits',id);
      if(receipt){
        if(receipt.digest!==digest)fail('idempotency_conflict');
        if(receipt.status==='accepted')return {eventId:p.eventId,status:'accepted',duplicate:true};
        fail('unconfirmed');
      }
      if(!Object.prototype.hasOwnProperty.call(c.recipients,p.recipientId))fail('recipient_not_allowed');
      var person=c.recipients[p.recipientId];
      if(!person||person.active!==true||typeof person.email!=='string'||person.email.length>254||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(person.email)||typeof person.name!=='string'||!person.name.trim()||person.name.length>100||/[\r\n]/.test(person.name))fail('recipient_not_allowed');
      // Capture deployments cannot deliver or even address real mailboxes.
      if(env.capture&&!/@[a-z0-9.-]+\.invalid$/i.test(person.email))fail('recipient_not_allowed');
      var now=env.now(),day=new Date(now).toISOString().slice(0,10);
      var global=env.get('limits','transactional-mail')||{},tasks=env.get('limits','task-mail-day')||{},key='task-mail-person:'+env.hash(p.recipientId),per=env.get('limits',key)||{};
      [global,tasks,per].forEach(function(v){if(v.date!==day){v.date=day;v.count=0;}});
      if(global.count>=80||tasks.count>=20||per.count>=5||!env.canSend())fail('quota_exceeded');
      // Reserve all quotas and durable attempt before invoking the provider.
      global.count++;tasks.count++;per.count++;
      env.put('limits','transactional-mail',global);env.put('limits','task-mail-day',tasks);env.put('limits',key,per);
      receipt={digest:digest,status:'sending',createdAt:now};env.put('limits',id,receipt);
      var mail=render(p,person);
      try{env.deliver(person.email,mail);receipt.status='accepted';}
      catch(error){receipt.status='unconfirmed';try{env.put('limits',id,receipt);}catch(ignored){}fail('unconfirmed');}
      receipt.acceptedAt=env.now();env.put('limits',id,receipt);
      return {eventId:p.eventId,status:'accepted',duplicate:false};
    });
  }
  function response(error){
    var code=String(error&&error.message||''),allowed=['task_mail_disabled','unauthorized','invalid_request','recipient_not_allowed','quota_exceeded','idempotency_conflict','unconfirmed'];
    if(allowed.indexOf(code)<0)code='unavailable';
    var value={ok:false,error:code,retrySafe:code==='quota_exceeded'};if(value.retrySafe)value.retryAfter=60;return value;
  }
  return {authenticate:authenticate,execute:execute,render:render,response:response,signingText:signingText};
})();
if(typeof module==='object'&&module.exports)module.exports=InnovaTaskMail;
