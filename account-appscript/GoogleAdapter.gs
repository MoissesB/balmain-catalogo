/* Each deployed version is pinned to one environment. Old QA deployments never become live. */
var INNOVA_ACCESS_BUILD='live';
function doGet() {
  var live=INNOVA_ACCESS_BUILD==='live';
  return ContentService.createTextOutput(JSON.stringify({service:'Innova verified access',build:INNOVA_ACCESS_BUILD,auth:'password-v1',mail:'transactional-v1',taskMail:'task-mail-v1',quotes:live&&PropertiesService.getScriptProperties().getProperty('QUOTE_REQUESTS_ENABLED')==='true'?'quote-v1':null,enabled:live&&PropertiesService.getScriptProperties().getProperty('ACCESS_ENABLED')==='true'})).setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  var output;
  try {
    if (!event || !event.postData || event.postData.contents.length > 150000) throw new Error('invalid_request');
    var input=JSON.parse(event.postData.contents);
    output = INNOVA_ACCESS_BUILD==='capture'&&input&&input.action==='quote.selftest'?{ok:true,result:innovaQuoteSelfTest_()}:input&&input.action==='task-assignment.send'?innovaTaskNotification_(input):verifiedRequest(input);
  } catch (error) {
    var allowed = /^(access_disabled|setup_required|invalid_request|invalid_email|required_\w+|invalid_phone|try_later|delivery_unavailable|invalid_or_expired|not_signed_in|already_registered|registration_required|invalid_mutation|revision_conflict|invalid_selection|invalid_item|duplicate_item|invalid_quantity|selection_too_large|explicit_download_required|quotes_disabled|request_not_found|idempotency_conflict|empty_selection|invalid_action|invalid_password|invalid_credentials|registration_unavailable)$/;
    output = {ok:false, error:allowed.test(error.message) ? error.message : 'unavailable'};
  }
  return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(ContentService.MimeType.JSON);
}

function verifiedRequest(input) {
  try {
    if(JSON.stringify(input).length>150000)throw new Error('invalid_request');
    var env=innovaEnvironment_();
    if(env.capture&&['signup','login','forgot'].indexOf(input.action)>=0&&!/@[a-z0-9.-]+\.invalid$/i.test(String(input.email||'')))throw new Error('invalid_email');
    var result=InnovaVerifiedAccess.create(env).execute(input);
    if(env.capture&&['signup','forgot'].indexOf(input.action)>=0)result.qaCapture=env.outbox[0]||null;
    return {ok:true,result:result,mode:env.capture?'capture':'live'};
  } catch(error) {
    var allowed=/^(access_disabled|setup_required|invalid_request|invalid_email|required_\w+|invalid_phone|try_later|delivery_unavailable|invalid_or_expired|not_signed_in|already_registered|registration_required|invalid_mutation|revision_conflict|invalid_selection|invalid_item|duplicate_item|invalid_quantity|selection_too_large|explicit_download_required|quotes_disabled|request_not_found|idempotency_conflict|empty_selection|invalid_action|invalid_password|invalid_credentials|registration_unavailable)$/;
    return {ok:false,error:allowed.test(error.message)?error.message:'unavailable'};
  }
}

function innovaEnvironment_() {
  var props = PropertiesService.getScriptProperties();
  var capture=INNOVA_ACCESS_BUILD==='capture';
  if (!capture && (INNOVA_ACCESS_BUILD!=='live'||props.getProperty('ACCESS_ENABLED') !== 'true')) throw new Error('access_disabled');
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
    quoteEnabled:capture||props.getProperty('QUOTE_REQUESTS_ENABLED')==='true',
    quotePdf:function(row){
      var pdf=Utilities.newBlob(InnovaQuoteTemplates.pdf(row),'text/html',row.reference+'.html').getAs('application/pdf').setName(row.reference+'.pdf');
      if(pdf.getBytes().length>8*1024*1024)throw new Error('pdf_too_large');
      return pdf;
    },
    quoteDeliver:function(to,row,audience,pdf){
      var mail=InnovaQuoteTemplates.email(row,audience);
      if(capture){outbox.push({purpose:'quote-'+audience,to:to,reference:row.reference,hasPdf:true,preview:mail});return;}
      MailApp.sendEmail({to:to,subject:mail.subject,name:mail.name,replyTo:mail.replyTo,body:mail.text,htmlBody:mail.html,attachments:[pdf]});
    },
    capture:capture,outbox:outbox,
    now: function(){return Date.now();},
    hash: hash,
    passwordHash:function(value,salt){
      function bytes(v){return new Uint8Array(Utilities.newBlob(v).getBytes().map(function(b){return b&255;}));}
      var derived=InnovaPasswordCrypto.pbkdf2(InnovaPasswordCrypto.sha256,bytes(value),bytes(salt),{c:600000,dkLen:32});
      return hash('password:'+hex(Array.from(derived)));
    },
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
    canSend: function(count){return capture||MailApp.getRemainingDailyQuota()>=(count||1);},
    send: function(message){
      var mail=InnovaTransactionalEmail.render(message);
      if(capture){var captured=Object.assign({},message);captured.preview={subject:mail.subject,text:mail.text,html:mail.html};outbox.push(captured);return;}
      if(props.getProperty('LOGIN_RETURN_URL')!=='https://innova-boutique.com/access/')throw new Error('setup_required');
      innovaDeliverMail_(message.to,mail);
    }
  };
}

// Same provider and sender; no arbitrary recipient or HTML exposed by this action.
function innovaDeliverMail_(to,mail){
  MailApp.sendEmail({to:to,subject:mail.subject,name:mail.name,replyTo:mail.replyTo,body:mail.text,htmlBody:mail.html});
}
function innovaTaskCrypto_(){
  return {
    sign:function(value,secret){var bytes=[];for(var i=0;i<secret.length;i+=2){var b=parseInt(secret.slice(i,i+2),16);bytes.push(b>127?b-256:b);}return Utilities.computeHmacSha256Signature(Utilities.newBlob(value).getBytes(),bytes).map(function(b){return('0'+(b&255).toString(16)).slice(-2);}).join('');},
    equal:function(a,b){if(a.length!==b.length)return false;var diff=0;for(var i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
  };
}
function innovaTaskNotification_(input){
  try{
    if(JSON.stringify(input).length>12000)throw new Error('invalid_request');
    var props=PropertiesService.getScriptProperties(),config;
    if(INNOVA_ACCESS_BUILD==='capture'){
      // Non-secret QA fixture. No real mail or production data can be reached.
      config={enabled:true,keyId:'innova-analysis-v1',secretHex:'1'.repeat(64),origin:'https://actual-mediumseagreen-dotterel-53.hostingersite.com',recipients:{'11111111-1111-4111-8111-111111111111':{email:'task-qa@example.invalid',name:'QA ficticia',active:true}}};
    }else{
      try{config=JSON.parse(props.getProperty('TASK_MAIL_CONFIG')||'null');}catch(error){throw new Error('task_mail_disabled');}
    }
    var crypto=innovaTaskCrypto_();
    // Reject unsigned callers before opening private storage.
    InnovaTaskMail.authenticate(input,config,crypto,Date.now());
    var env=innovaEnvironment_();env.sign=crypto.sign;env.equal=crypto.equal;
    env.deliver=function(to,mail){if(env.capture){env.outbox.push({purpose:'task-assignment',to:to,preview:{subject:mail.subject,html:mail.html,text:mail.text}});return;}innovaDeliverMail_(to,mail);};
    var result=InnovaTaskMail.execute(input,config,env),response={ok:true,result:result};
    if(env.capture)response.qaCapture=env.outbox[0]||null;
    return response;
  }catch(error){return InnovaTaskMail.response(error);}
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
  console.log('QA ready: isolated storage; only .invalid identities; captured sends; production settings unchanged.');
}

function innovaNewSecret_(){
  // Google documents getUuid as Java randomUUID, backed by a cryptographic PRNG.
  var entropy=[Utilities.getUuid(),Utilities.getUuid(),Utilities.getUuid(),Utilities.getUuid()].join(':');
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,entropy,Utilities.Charset.UTF_8).map(function(b){return('0'+(b&255).toString(16)).slice(-2);}).join('');
}

// Editor-only setup; does not activate or expose production access.
function prepareProductionAccess_(){
  var p=PropertiesService.getScriptProperties();
  if(!p.getProperty('PRIVATE_STORAGE_ID'))throw new Error('Private storage required');
  if(!p.getProperty('AUTH_SECRET'))p.setProperty('AUTH_SECRET',innovaNewSecret_());
  p.setProperty('LOGIN_RETURN_URL','https://innova-boutique.com/access/');
  console.log('Production settings prepared; no secrets returned; activation is separate.');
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

// Editor-only setup: create the new private request table without touching customer rows.
function prepareQuoteStorage_(){
 var p=PropertiesService.getScriptProperties(),id=p.getProperty('PRIVATE_STORAGE_ID');
 if(!id)throw new Error('Private storage required');
 var book=SpreadsheetApp.openById(id);
 if(!book.getSheetByName('quotes'))book.insertSheet('quotes').appendRow(['key','json1','json2','json3','json4','json5','json6']);
 if(p.getProperty('QUOTE_REQUESTS_ENABLED')!=='true')p.setProperty('QUOTE_REQUESTS_ENABLED','false');
 return 'Quote storage ready; no email sent. Activation remains separate.';
}
function enableQuoteRequests_(){
 var p=PropertiesService.getScriptProperties();
 if(INNOVA_ACCESS_BUILD!=='live'||p.getProperty('ACCESS_ENABLED')!=='true')throw new Error('Live access required');
 if(!SpreadsheetApp.openById(p.getProperty('PRIVATE_STORAGE_ID')).getSheetByName('quotes'))throw new Error('Quote storage required');
 if(typeof InnovaQuoteRequests==='undefined'||typeof InnovaQuoteTemplates==='undefined')throw new Error('Quote code required');
 p.setProperty('QUOTE_REQUESTS_ENABLED','true');
 return 'Quote requests enabled; no email sent by activation.';
}
