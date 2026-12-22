// Capture builds only: memory-only accounts, captured messages, synthetic PDF. No MailApp or private sheet access.
function innovaQuoteSelfTest_(){
  if(INNOVA_ACCESS_BUILD!=='capture')throw new Error('invalid_action');
  var rows={},outbox=[],pdfs=[],now=1800000000000;
  function copy(v){return JSON.parse(JSON.stringify(v));}
  function hash(v){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(v),Utilities.Charset.UTF_8).map(function(b){return('0'+(b&255).toString(16)).slice(-2);}).join('');}
  function check(condition,label){if(!condition)throw new Error('QA failed: '+label);}
  var env={quoteEnabled:true,now:function(){return now;},hash:hash,passwordHash:function(p,s){return hash(s+':'+p);},equal:function(a,b){return a===b;},random:function(){return Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');},lock:function(fn){return fn();},get:function(t,k){return rows[t+k]?copy(rows[t+k]):null;},put:function(t,k,v){rows[t+k]=copy(v);},canSend:function(){return true;},send:function(m){outbox.push(m);},
    quotePdf:function(row){var pdf=Utilities.newBlob(InnovaQuoteTemplates.pdf(row),'text/html','QA-ficticia.html').getAs('application/pdf').setName('QA-ficticia.pdf');pdfs.push(pdf);return pdf;},
    quoteDeliver:function(to,row,audience,pdf){outbox.push({to:to,audience:audience,row:copy(row),preview:InnovaQuoteTemplates.email(row,audience),pdfBytes:pdf.getBytes().length});}};
  var core=InnovaVerifiedAccess.create(env),client={name:'Contacto ficticio',company:'Empresa QA sin actividad real',optical:'Óptica de demostración',phone:'+34 000 000 000',city:'Madrid',country:'España'};
  var account=core.execute({action:'signup',email:'quote-qa@example.invalid',password:'Fictitious QA passphrase 2026!',client:client,registrationId:Utilities.getUuid(),lang:'es'});
  check(outbox[0].purpose==='welcome','welcome captured');outbox=[];
  var revision=core.execute({action:'save',token:account.token,clientId:Utilities.getUuid(),mutationId:Utilities.getUuid(),sequence:1,revision:0,selection:{items:[
    {brand:'akoni',key:'AKS-QA',sku:'AKS-QA',name:'Modelo ficticio AKONI',image:'https://thalia-innova.com/innova-akoni-catalogo/media/products/23c40d838bbc32f2.jpg',color:'Verde',quantity:2},
    {brand:'silhouette',key:'SIL-QA',sku:'SIL-QA',name:'Modelo ficticio Silhouette',color:'Azul',quantity:1},
    {brand:'balmain',key:'BAL-QA',sku:'BAL-QA',name:'Modelo ficticio Balmain',color:'Dorado',quantity:1},
    {brand:'jisco',key:'JIS-QA',sku:'JIS-QA',name:'Modelo ficticio JISCO',color:'Negro',quantity:1},
    {brand:'alfred-kerbs',key:'AK-QA',sku:'AK-QA',name:'Modelo ficticio Alfred Kerbs',color:'Beige',quantity:1}
  ]}}).revision;
  var input={action:'quote.submit',token:account.token,requestId:Utilities.getUuid(),revision:revision,lang:'es'};
  var receipt=core.execute(input);check(receipt.registered&&receipt.units===6,'registered snapshot');check(receipt.teamMail==='accepted'&&receipt.customerMail==='accepted','both captured');check(outbox.length===2&&pdfs.length===1,'one PDF and two captures');check(outbox[0].to==='sales@innova-eyewear.com'&&outbox[1].to==='quote-qa@example.invalid','fixed recipients');
  core.execute(input);check(outbox.length===2&&pdfs.length===1,'idempotent replay');
  var other=core.execute({action:'signup',email:'other-qa@example.invalid',password:'Fictitious QA passphrase 2026!',client:client,registrationId:Utilities.getUuid()});
  try{core.execute({action:'quote.status',token:other.token,requestId:input.requestId});throw new Error('leaked');}catch(error){check(error.message==='request_not_found','account isolation');}
  var bytes=pdfs[0].getBytes();check(String.fromCharCode.apply(null,bytes.slice(0,5))==='%PDF-','real PDF conversion');
  return {passed:true,capturedOnly:true,realEmailsSent:0,productionDataModified:false,pdfBytes:bytes.length,pdfBase64:Utilities.base64Encode(bytes),receipt:receipt,teamPreview:outbox[0].preview,customerPreview:outbox[1].preview};
}
