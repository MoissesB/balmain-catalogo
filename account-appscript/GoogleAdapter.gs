/* DRAFT: disabled until explicitly configured. No reference to legacy customers. */
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({service:'Innova verified access', enabled:false}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  var output;
  try {
    if (!event || !event.postData || event.postData.contents.length > 150000) throw new Error('invalid_request');
    output = {ok:true, result:InnovaVerifiedAccess.create(innovaEnvironment_()).execute(JSON.parse(event.postData.contents))};
  } catch (error) {
    var allowed = /^(access_disabled|setup_required|invalid_request|invalid_email|required_\w+|invalid_phone|try_later|delivery_unavailable|invalid_or_expired|not_signed_in|already_registered|registration_required|invalid_mutation|revision_conflict|invalid_selection|invalid_item|duplicate_item|invalid_quantity|selection_too_large|explicit_download_required|invalid_action)$/;
    output = {ok:false, error:allowed.test(error.message) ? error.message : 'unavailable'};
  }
  return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(ContentService.MimeType.JSON);
}

function innovaEnvironment_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ACCESS_ENABLED') !== 'true') throw new Error('access_disabled');
  var secret = props.getProperty('AUTH_SECRET');
  var storage = props.getProperty('PRIVATE_STORAGE_ID');
  // Provision AUTH_SECRET from 32 bytes of a cryptographically secure generator.
  // Never publish it in source, HTML, URLs, mail, test output, or repository.
  if (!/^[a-f0-9]{64}$/.test(secret || '') || !storage) throw new Error('setup_required');
  var book = SpreadsheetApp.openById(storage);
  function hex(bytes) {return bytes.map(function(b){return ('0'+(b & 255).toString(16)).slice(-2);}).join('');}
  function hash(value) {return hex(Utilities.computeHmacSha256Signature(value, secret, Utilities.Charset.UTF_8));}
  return {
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
    canSend: function(){return MailApp.getRemainingDailyQuota()>0;},
    send: function(message){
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

// Run only after Google authorization is approved. Creates new, private storage.
// It refuses to overwrite an existing storage binding or touch another document.
function initializePrivateStorage() {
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
