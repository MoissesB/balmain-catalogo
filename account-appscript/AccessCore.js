/* Password access and explicit email recovery. No legacy data import. */
var InnovaVerifiedAccess = (function () {
  'use strict';
  function create(env) {
    var fail = function (code) { throw new Error(code); };
    var copy = function (v) { return JSON.parse(JSON.stringify(v)); };
    var cleanEmail = function (v) {
      var s = String(v || '').trim().toLowerCase();
      if (s.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s)) fail('invalid_email');
      return s;
    };
    function profileFields(value, email) {
      var result = {email: email};
      ['name','company','optical','phone','city','country'].forEach(function (k) {
        result[k] = String(value && value[k] || '').trim().slice(0, 300);
        if (!result[k]) fail('required_' + k);
      });
      if (!/^\+\d[\d\s().-]{6,}$/.test(result.phone)) fail('invalid_phone');
      result.notes = String(value && value.notes || '').trim().slice(0, 2000);
      return result;
    }
    function selection(value) {
      if (!value || !Array.isArray(value.items) || value.items.length > 1000) fail('invalid_selection');
      var seen = {};
      var items = value.items.map(function (item) {
        var r = {};
        ['brand','key','sku','name','color','size','image','model','variant','productId','description'].forEach(function (k) {
          r[k] = String(item[k] || '').trim().slice(0, k === 'image' ? 1000 : 300);
        });
        if (!r.brand || !r.key) fail('invalid_item');
        var key = r.brand + ':' + r.key;
        if (seen[key]) fail('duplicate_item');
        seen[key] = true;
        if (r.image && !/^(?:https:\/\/(?:innova-boutique\.com|thalia-innova\.com|alfred-kerbs-innova-eyewear\.moisses\.chatgpt\.site)\/|\/?(?:catalog|assets|pdf-assets)\/)/i.test(r.image)) r.image = '';
        r.quantity = Number(item.quantity);
        if (!Number.isInteger(r.quantity) || r.quantity < 1 || r.quantity > 10000) fail('invalid_quantity');
        return r;
      });
      if (JSON.stringify(items).length > 120000) fail('selection_too_large');
      return {items: items};
    }
    function key(kind, text) { return env.hash(kind + ':' + text); }
    function session(input) {
      if (!/^[a-f0-9]{64}$/.test(String(input.token || ''))) fail('not_signed_in');
      var row = env.get('sessions', key('session', input.token));
      if (!row || row.revoked || row.expires <= env.now()) fail('not_signed_in');
      var user = env.get('profiles', row.owner);
      if (!user || (!user.verifiedAt && !user.credentials) || (row.credentialVersion||0)!==(user.credentialVersion||0)) fail('not_signed_in');
      return {session: row, user: user};
    }
    function password(value) {
      if(typeof value!=='string'||value.length<15||value.length>128)fail('invalid_password');
      return value;
    }
    function credentials(value) {
      var salt=env.random('password-salt');
      return {algorithm:'pbkdf2-sha256-hmac-v1',iterations:600000,salt:salt,hash:env.passwordHash(password(value),salt)};
    }
    function issue(owner,user) {
      var bearer=env.random('session');
      env.put('sessions',key('session',bearer),{owner:owner,created:env.now(),expires:env.now()+30*86400000,credentialVersion:user.credentialVersion||0});
      return {token:bearer,email:user.email,registrationRequired:!user.client,expiresIn:30*86400};
    }
    function expensiveLimit(owner){
      var now=env.now(),slot=Math.floor(now/60000),g=env.get('limits','password-work')||{};
      if(g.slot!==slot)g={slot:slot,count:0};
      if(g.count>=30)fail('try_later');g.count++;env.put('limits','password-work',g);
      var k='password:'+owner,r=env.get('limits',k)||{};
      if(r.until>now)fail('try_later');
      if(!r.start||now-r.start>900000)r={start:now,count:0};
      if(r.count>=5){r.until=now+900000;env.put('limits',k,r);fail('try_later');}
      r.count++;env.put('limits',k,r);return k;
    }
    function reserveMail(){
      var day=new Date(env.now()).toISOString().slice(0,10),r=env.get('limits','transactional-mail')||{};
      if(r.date!==day)r={date:day,count:0};
      if(r.count>=80||!env.canSend())return false;
      r.count++;env.put('limits','transactional-mail',r);return true;
    }
    function welcome(owner,user,lang){
      var result={status:'unavailable',eventId:env.random('welcome-event'),createdAt:env.now()};
      user.welcomeDelivery=result;
      // Account identity is durable before email. Reservation prevents automatic duplicate sends.
      var reserved=false;try{reserved=reserveMail();}catch(error){}
      if(!reserved){env.put('profiles',owner,user);return result.status;}
      result.status='sending';env.put('profiles',owner,user);
      try{env.send({purpose:'welcome',to:user.email,lang:lang,eventId:result.eventId});result.status='accepted';}
      catch(error){result.status='unconfirmed';}
      result.attemptedAt=env.now();env.put('profiles',owner,user);return result.status;
    }
    function execute(input) {
      if (!input || typeof input !== 'object') fail('invalid_request');
      return env.lock(function () {
        var now = env.now();
        if(input.action==='request'||input.action==='verify')fail('invalid_action');
        if(input.action==='signup'||input.action==='login'){
          var email=cleanEmail(input.email),owner=key('email',email);
          var work=expensiveLimit(owner),p=env.get('profiles',owner);
          if(input.action==='signup'){
            if(p){
              var retryId=String(input.registrationId||'');
              if(/^[a-f0-9-]{16,80}$/i.test(retryId)&&p.registrationReceipt===key('registration',owner+':'+retryId)&&p.credentials&&env.equal(p.credentials.hash,env.passwordHash(password(input.password),p.credentials.salt))){
                env.put('limits',work,{start:now,count:0});
                var replay=issue(owner,p);replay.accountCreated=true;replay.welcomeEmailStatus=p.welcomeDelivery?p.welcomeDelivery.status:'unconfirmed';return replay;
              }
              fail('registration_unavailable');
            }
            var client=profileFields(input.client,email),cred=credentials(input.password);
            var registrationId=String(input.registrationId||'');
            if(registrationId&&!/^[a-f0-9-]{16,80}$/i.test(registrationId))fail('invalid_request');
            p={email:email,client:client,credentials:cred,credentialVersion:1,createdAt:now};
            if(registrationId)p.registrationReceipt=key('registration',owner+':'+registrationId);
            env.put('profiles',owner,p);
            var welcomeStatus=welcome(owner,p,['es','en','fr'].indexOf(input.lang)>=0?input.lang:'es');
          }else{
            var pass=String(input.password||'');
            if(pass.length>128)fail('invalid_credentials');
            var cred=p&&p.credentials;
            // Same slow check for unknown addresses; do not reveal account existence.
            var candidate=env.passwordHash(pass,cred?cred.salt:key('dummy-salt',email));
            if(!cred||cred.algorithm!=='pbkdf2-sha256-hmac-v1'||!env.equal(cred.hash,candidate))fail('invalid_credentials');
          }
          env.put('limits',work,{start:now,count:0});
          var result=issue(owner,p);if(input.action==='signup'){result.accountCreated=true;result.welcomeEmailStatus=welcomeStatus;}return result;
        }
        if(input.action==='forgot'){
          var email=cleanEmail(input.email),owner=key('email',email),day=new Date(now).toISOString().slice(0,10);
          var limit=env.get('limits','reset:'+owner)||{last:0,date:'',count:0};
          if(limit.last&&now-limit.last<60000)fail('try_later');
          if(limit.date!==day)limit.count=0;
          if(limit.count>=5)fail('try_later');
          var global=env.get('limits','reset-global')||{date:day,count:0};
          if(global.date!==day)global={date:day,count:0};
          if(global.count>=80||!env.canSend())fail('try_later');
          var outbound=env.get('limits','transactional-mail')||{};
          if(outbound.date===day&&outbound.count>=80)fail('try_later');
          env.put('limits','reset:'+owner,{last:now,date:day,count:limit.count+1});
          env.put('limits','reset-global',{date:day,count:global.count+1});
          var p=env.get('profiles',owner);
          if(p){
            if(!reserveMail())fail('try_later');
            var id=env.random('reset'),token=env.random('reset-link');
            var previous=env.get('latestChallenge',owner);
            if(previous){var old=env.get('challenges',previous.id);if(old&&old.purpose==='password-reset'){old.used=true;env.put('challenges',previous.id,old);}}
            var row={owner:owner,purpose:'password-reset',created:now,expires:now+600000,attempts:0,used:false,link:key('reset-link',id+':'+token)};
            env.put('challenges',id,row);env.put('latestChallenge',owner,{id:id});
            try{env.send({to:email,challenge:id,linkToken:token,expires:row.expires,lang:['es','en','fr'].includes(input.lang)?input.lang:'es',purpose:'password-reset'});}
            catch(error){row.used=true;env.put('challenges',id,row);fail('delivery_unavailable');}
          }
          return {accepted:true};
        }
        if(input.action==='reset'){
          var c=env.get('challenges',String(input.challenge||''));
          if(!c||c.purpose!=='password-reset'||c.used||c.expires<=now||c.attempts>=5)fail('invalid_or_expired');
          c.attempts++;env.put('challenges',input.challenge,c);
          if(typeof input.linkToken!=='string'||!/^[a-f0-9]{64}$/.test(input.linkToken)||!env.equal(c.link,key('reset-link',input.challenge+':'+input.linkToken)))fail('invalid_or_expired');
          var p=env.get('profiles',c.owner);if(!p)fail('invalid_or_expired');
          expensiveLimit('reset-work:'+c.owner);
          p.credentials=credentials(input.password);p.credentialVersion=(p.credentialVersion||0)+1;p.verifiedAt=now;
          env.put('profiles',c.owner,p);c.used=true;env.put('challenges',input.challenge,c);
          env.put('limits','password:'+c.owner,{start:now,count:0});
          return {reset:true};
        }
        var auth = session(input), latest = env.get('latest', auth.session.owner);
        switch (input.action) {
          case 'quote.submit':
          case 'quote.status':
            var quotes=typeof InnovaQuoteRequests!=='undefined'?InnovaQuoteRequests:typeof require==='function'?require('./QuoteRequests.js'):null;
            if(!quotes)fail('quotes_disabled');
            return quotes.execute(input,auth,latest,env);
          case 'active': return {signedIn: true, email: auth.user.email, registrationRequired: !auth.user.client,
            quotesEnabled:Boolean(env.quoteEnabled),
            revision: latest ? latest.revision : 0, selection: latest ? copy(latest.selection) : null,
            clientSequence:latest && latest.clients && latest.clients[input.clientId] ? latest.clients[input.clientId].sequence : 0};
          case 'register':
            if (auth.user.client) fail('already_registered');
            auth.user.client = profileFields(input.client, auth.user.email);
            env.put('profiles', auth.session.owner, auth.user);
            return {registered: true, email: auth.user.email};
          case 'save':
            if (!auth.user.client) fail('registration_required');
            if (!/^[a-f0-9-]{16,80}$/i.test(String(input.mutationId || ''))) fail('invalid_mutation');
            if (!/^[a-f0-9-]{16,80}$/i.test(String(input.clientId || '')) || !Number.isSafeInteger(input.sequence) || input.sequence < 1) fail('invalid_mutation');
            var clients=latest && latest.clients || {},receipt=clients[input.clientId];
            if(receipt && input.sequence<=receipt.sequence)return {saved:true,revision:receipt.revision};
            if(input.sequence!==(receipt?receipt.sequence:0)+1)fail('invalid_mutation');
            if(!receipt && Object.keys(clients).length>=128)fail('invalid_mutation');
            if (input.revision !== (latest ? latest.revision : 0)) fail('revision_conflict');
            var next = {selection: selection(input.selection), revision: (latest ? latest.revision : 0) + 1,
              updatedAt: now, mutationId: input.mutationId,clients:clients};
            next.clients[input.clientId]={sequence:input.sequence,revision:next.revision};
            env.put('latest', auth.session.owner, next);
            return {saved: true, revision: next.revision};
          case 'exportProfile':
            if (input.explicitDownload !== true) fail('explicit_download_required');
            if (!auth.user.client) fail('registration_required');
            return {client: copy(auth.user.client)};
          case 'logout':
            auth.session.revoked = true;
            env.put('sessions', key('session', input.token), auth.session);
            return {signedOut: true};
          default: fail('invalid_action');
        }
      });
    }
    return {execute: execute};
  }
  return {create: create};
})();
if (typeof module === 'object' && module.exports) module.exports = InnovaVerifiedAccess;
