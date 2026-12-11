/* DRAFT: disabled until explicitly configured. No reference to legacy customers. */
function doGet(event) {
  var origin=String(event && event.parameter.origin || '');
  var channel=String(event && event.parameter.channel || '');
  var capture=PropertiesService.getScriptProperties().getProperty('ACCESS_MODE')==='capture';
  var allowed=origin==='https://innova-boutique.com'||capture&&origin==='http://127.0.0.1:8898';
  if(!allowed||!/^[a-f0-9]{64}$/.test(channel))return ContentService.createTextOutput('Innova verified access');
  var html='<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Innova access bridge</title><script>'+
    'const origin='+JSON.stringify(origin)+',channel='+JSON.stringify(channel)+';'+
    'addEventListener("message",e=>{if(e.origin!==origin||e.source!==top||e.data?.channel!==channel||e.data?.type!=="innova-auth:request")return;'+
    'const id=e.data.id;google.script.run.withSuccessHandler(result=>top.postMessage({type:"innova-auth:response",channel,id,result},origin))'+
    '.withFailureHandler(()=>top.postMessage({type:"innova-auth:response",channel,id,result:{ok:false,error:"unavailable"}},origin)).verifiedRequest(e.data.input);});'+
    'top.postMessage({type:"innova-auth:ready",channel},origin);</script>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(event) {
  var output;
  try {
    if (!event || !event.postData || event.postData.contents.length > 150000) throw new Error('invalid_request');
    output = verifiedRequest(JSON.parse(event.postData.contents));
  } catch (error) {
    var allowed = /^(access_disabled|setup_required|invalid_request|invalid_email|required_\w+|invalid_phone|try_later|delivery_unavailable|invalid_or_expired|not_signed_in|already_registered|registration_required|invalid_mutation|revision_conflict|invalid_selection|invalid_item|duplicate_item|invalid_quantity|selection_too_large|explicit_download_required|invalid_action)$/;
    output = {ok:false, error:allowed.test(error.message) ? error.message : 'unavailable'};
  }
  return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(ContentService.MimeType.JSON);
}

function verifiedRequest(input) {
  try {
    if(JSON.stringify(input).length>150000)throw new Error('invalid_request');
    var env=innovaEnvironment_();
    if(env.capture&&input.action==='request'&&!/@[a-z0-9.-]+\.invalid$/i.test(String(input.email||'')))throw new Error('invalid_email');
    var result=InnovaVerifiedAccess.create(env).execute(input);
    if(env.capture&&input.action==='request')result.qaCapture=env.outbox[0];
    return {ok:true,result:result,mode:env.capture?'capture':'live'};
  } catch(error) {
    var allowed=/^(access_disabled|setup_required|invalid_request|invalid_email|required_\w+|invalid_phone|try_later|delivery_unavailable|invalid_or_expired|not_signed_in|already_registered|registration_required|invalid_mutation|revision_conflict|invalid_selection|invalid_item|duplicate_item|invalid_quantity|selection_too_large|explicit_download_required|invalid_action)$/;
    return {ok:false,error:allowed.test(error.message)?error.message:'unavailable'};
  }
}

function innovaEnvironment_() {
  var props = PropertiesService.getScriptProperties();
  var capture=props.getProperty('ACCESS_MODE')==='capture';
  if (!capture && props.getProperty('ACCESS_ENABLED') !== 'true') throw new Error('access_disabled');
  var secret = props.getProperty(capture?'QA_SECRET':'AUTH_SECRET');
  var storage = props.getProperty(capture?'QA_STORAGE_ID':'PRIVATE_STORAGE_ID');
  // Provision AUTH_SECRET from 32 bytes of a cryptographically secure generator.
  // Never publish it in source, HTML, URLs, mail, test output, or repository.
  if (!/^[a-f0-9]{64}$/.test(secret || '') || !storage) throw new Error('setup_required');
  var book = SpreadsheetApp.openById(storage);
  function hex(bytes) {return bytes.map(function(b){return ('0'+(b & 255).toString(16)).slice(-2);}).join('');}
  function hash(value) {return hex(Utilities.computeHmacSha256Signature(value, secret, Utilities.Charset.UTF_8));}
  var outbox=[];
  return {
    capture:capture,outbox:outbox,
    now: function(){return Date.now();},
    hash: hash,
    random: function(purpose){return hash(purpose+':'+Utilities.getUuid()+':'+Date.now());},
    equal: function(a,b){if(a.length!==b.length)return false;var diff=0;for(var i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;},
    lock: function(fn){var lock=LockService.getScriptLock();lock.waitLock(15000);try{return fn();}finally{SpreadsheetApp.flush();lock.releaseLock();}},
    get: function(table,key){
      var sheet=book.getSheetByName(table);if(!sheet)throw new Error('setup_required');
      var row=sheet.getRange('A:A').createTextFinder(key).matchEntireCell(true).useRegularExpression(false).findNext();
      if(!row)return null;
      var chunks=sheet.getRange(row.getRow(),2,1,6).getValues()[0];
      return JSON.parse(chunks.join(''));
    },
    put: function(table,key,value){
      var sheet=book.getSheetByName(table);if(!sheet)throw new Error('setup_required');
      var row=sheet.getRange('A:A').createTextFinder(key).matchEntireCell(true).useRegularExpression(false).findNext();
      var encoded=JSON.stringify(value),chunks=[];
      if(encoded.length>240000)throw new Error('selection_too_large');
      for(var i=0;i<6;i++)chunks.push(encoded.slice(i*40000,(i+1)*40000));
      // Prefix JSON chunks with an apostrophe to prevent spreadsheet formula interpretation.
      sheet.getRange(row?row.getRow():sheet.getLastRow()+1,1,1,7).setValues([[key].concat(chunks.map(function(s){return "'"+s;}))]);
    },
    canSend: function(){return capture||MailApp.getRemainingDailyQuota()>0;},
    send: function(message){
      if(capture){outbox.push(message);return;}
      var base=props.getProperty('LOGIN_RETURN_URL');
      if(base!=='https://innova-boutique.com/access/')throw new Error('setup_required');
      var link=base+'#challenge='+message.challenge+'&token='+message.linkToken;
      var texts={
        es:['Tu acceso a Innova Boutique','Tu código es: ','También puedes abrir este enlace y confirmar el acceso: ','Caduca en 10 minutos y solo se puede usar una vez. Si no lo has solicitado, ignora este correo.'],
        en:['Your Innova Boutique sign-in','Your code is: ','Or open this link and confirm sign-in: ','Expires in 10 minutes and can be used once. If you did not request it, ignore this email.'],
        fr:['Votre accès à Innova Boutique','Votre code : ','Vous pouvez aussi ouvrir ce lien et confirmer la connexion : ','Expire dans 10 minutes, à usage unique. Si vous ne l’avez pas demandé, ignorez cet e-mail.']};
      var t=texts[message.lang];
      MailApp.sendEmail({to:message.to,subject:t[0],name:'Innova Boutique',body:t[1]+message.code+'\n\n'+t[2]+'\n'+link+'\n\n'+t[3]});
    }
  };
}

// Test-only setup: synthetic identities, captured sends, separate new book.
function initializeCaptureEnvironment_() {
  var p=PropertiesService.getScriptProperties();
  if(!p.getProperty('QA_STORAGE_ID')){
    var b=SpreadsheetApp.create('Innova Boutique | QA ficticia — private');
    ['profiles','latest','sessions','challenges','latestChallenge','limits'].forEach(function(n){b.insertSheet(n).appendRow(['key','json1','json2','json3','json4','json5','json6']);});
    p.setProperty('QA_STORAGE_ID',b.getId());
  }
  if(!p.getProperty('QA_SECRET'))p.setProperty('QA_SECRET',innovaNewSecret_());
  p.setProperty('ACCESS_MODE','capture');
  p.setProperty('ACCESS_ENABLED','false');
  console.log('QA ready: isolated storage; only .invalid identities; captured sends; live access disabled.');
}

function innovaNewSecret_(){
  // Google documents getUuid as Java randomUUID, backed by a cryptographic PRNG.
  var entropy=[Utilities.getUuid(),Utilities.getUuid(),Utilities.getUuid(),Utilities.getUuid()].join(':');
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,entropy,Utilities.Charset.UTF_8).map(function(b){return('0'+(b&255).toString(16)).slice(-2);}).join('');
}

function runCapturedAccessChecks_(){
  if(PropertiesService.getScriptProperties().getProperty('ACCESS_MODE')!=='capture')throw new Error('Capture mode required');
  function call(input){var r=verifiedRequest(input);if(!r.ok)throw new Error(r.error);return r.result;}
  var email='qa-'+Utilities.getUuid()+'@example.invalid';
  var registration={name:'QA ficticia',company:'Empresa QA',optical:'Óptica QA',phone:'+34 000 000 000',city:'Ciudad QA',country:'País QA'};
  var request=call({action:'request',email:email,registration:registration});
  var a=call({action:'verify',challenge:request.challenge,code:request.qaCapture.code});
  if(verifiedRequest({action:'verify',challenge:request.challenge,linkToken:request.qaCapture.linkToken}).ok)throw new Error('Replay accepted');
  call({action:'save',token:a.token,revision:0,mutationId:Utilities.getUuid(),clientId:Utilities.getUuid(),sequence:1,selection:{items:[{brand:'alfred-kerbs',key:'AK-2-LORD-GR',sku:'AK-2-LORD-GR',quantity:1}]}});
  var active=call({action:'active',token:a.token});
  if(active.revision!==1||active.selection.items[0].sku!=='AK-2-LORD-GR'||active.client)throw new Error('Selection/profile mismatch');
  if(verifiedRequest({action:'active',token:'a'.repeat(64)}).ok)throw new Error('Forged token accepted');
  if(call({action:'exportProfile',token:a.token,explicitDownload:true}).client.email!==email)throw new Error('Wrong PDF identity');
  call({action:'logout',token:a.token});
  if(verifiedRequest({action:'active',token:a.token}).ok)throw new Error('Revoked session accepted');
  console.log('PASS: Google private storage, captured email, code verification, single-use link, latest selection, forged token rejection, own PDF profile, logout. No email sent.');
}

// Run only after Google authorization is approved. Creates new, private storage.
// It refuses to overwrite an existing storage binding or touch another document.
function initializePrivateStorage_() {
  var props=PropertiesService.getScriptProperties();
  if(props.getProperty('PRIVATE_STORAGE_ID'))throw new Error('Storage already configured');
  var book=SpreadsheetApp.create('Innova Boutique | Verified access — private');
  ['profiles','latest','sessions','challenges','latestChallenge','limits'].forEach(function(name){
    var sheet=book.insertSheet(name);sheet.appendRow(['key','json1','json2','json3','json4','json5','json6']);
  });
  props.setProperty('PRIVATE_STORAGE_ID',book.getId());
  props.setProperty('ACCESS_ENABLED','false');
  return 'Private storage created; access remains disabled.';
}
