/* Private, authenticated enquiry receipts. No payment, prices or public customer registry. */
var InnovaQuoteRequests=(function(){
  'use strict';
  var sales='sales@innova-eyewear.com';
  function execute(input,auth,latest,env){
    function fail(code){throw new Error(code);}
    function copy(v){return JSON.parse(JSON.stringify(v));}
    if(!env.quoteEnabled)fail('quotes_disabled');
    if(!auth.user.client)fail('registration_required');
    var id=String(input.requestId||'');
    if(!/^[a-f0-9-]{16,80}$/i.test(id))fail('invalid_request');
    var storageKey=env.hash('quote:'+auth.session.owner+':'+id);
    var row=env.get('quotes',storageKey);
    function receipt(){return {registered:true,requestId:row.id,reference:row.reference,createdAt:row.createdAt,units:row.units,lines:row.selection.items.length,teamMail:row.teamMail,customerMail:row.customerMail,pdf:row.pdf,language:row.language};}
    if(input.action==='quote.status'){
      if(!row||row.owner!==auth.session.owner)fail('request_not_found');
      return receipt();
    }
    if(input.action!=='quote.submit')fail('invalid_action');
    if(row){
      if(row.owner!==auth.session.owner)fail('request_not_found');
      if(row.revision!==input.revision)fail('idempotency_conflict');
      return receipt();
    }
    if(!latest||!latest.selection||!latest.selection.items.length)fail('empty_selection');
    if(input.revision!==latest.revision)fail('revision_conflict');
    var now=env.now(),day=new Date(now).toISOString().slice(0,10);
    var limitKey='quote-rate:'+auth.session.owner,rate=env.get('limits',limitKey)||{};
    if(rate.date!==day)rate={date:day,count:0,last:0};
    if(rate.count>=10||(rate.last&&now-rate.last<60000))fail('try_later');
    var budget=env.get('limits','transactional-mail')||{};
    if(budget.date!==day)budget={date:day,count:0};
    if(budget.count>78||!env.canSend(2))fail('try_later');
    // Reserve capacity before registration; the existing shared mail budget is retained.
    budget.count+=2;env.put('limits','transactional-mail',budget);
    rate.count++;rate.last=now;env.put('limits',limitKey,rate);
    row={id:id,owner:auth.session.owner,reference:'INNOVA-'+day.replace(/-/g,'')+'-'+id.replace(/-/g,'').slice(0,10).toUpperCase(),
      createdAt:now,revision:latest.revision,language:['es','en','fr'].indexOf(input.lang)>=0?input.lang:'es',
      client:copy(auth.user.client),selection:copy(latest.selection),teamMail:'not_attempted',customerMail:'not_attempted',pdf:'pending'};
    row.client.email=auth.user.email;
    row.units=row.selection.items.reduce(function(total,item){return total+item.quantity;},0);
    // This immutable snapshot is the source of the attachment and both messages.
    env.put('quotes',storageKey,row);
    var pdf;
    try{pdf=env.quotePdf(copy(row));row.pdf='ready';env.put('quotes',storageKey,row);}
    catch(error){row.pdf='failed';env.put('quotes',storageKey,row);return receipt();}
    function deliver(field,to,audience){
      row[field]='sending';env.put('quotes',storageKey,row);
      try{env.quoteDeliver(to,copy(row),audience,pdf);row[field]='accepted';}
      catch(error){row[field]='unconfirmed';}
      // MailApp has no idempotency key. A retry reads the receipt and never resends.
      env.put('quotes',storageKey,row);
    }
    deliver('teamMail',sales,'team');
    deliver('customerMail',auth.user.email,'customer');
    return receipt();
  }
  return {execute:execute};
})();
if(typeof module==='object'&&module.exports)module.exports=InnovaQuoteRequests;
