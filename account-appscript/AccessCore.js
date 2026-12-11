/* Verified email access. No legacy data import. Storage and crypto are injected. */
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
      if (!user || !user.verifiedAt) fail('not_signed_in');
      return {session: row, user: user};
    }
    function execute(input) {
      if (!input || typeof input !== 'object') fail('invalid_request');
      return env.lock(function () {
        var now = env.now();
        if (input.action === 'request') {
          var email = cleanEmail(input.email), owner = key('email', email);
          var limit = env.get('limits', owner) || {last: 0, date: '', count: 0};
          var day = new Date(now).toISOString().slice(0, 10);
          if (limit.last && now - limit.last < 60000) fail('try_later');
          if (limit.date !== day) limit.count = 0;
          if (limit.count >= 5) fail('try_later');
          var global = env.get('limits', 'global') || {date: day, count: 0};
          if (global.date !== day) global = {date: day, count: 0};
          if (global.count >= 80 || !env.canSend()) fail('try_later');
          var pending = input.registration ? profileFields(input.registration, email) : null;
          var id = env.random('challenge'), token = env.random('link');
          var code = String(parseInt(env.random('code').slice(0, 12), 16) % 100000000).padStart(8, '0');
          var row = {owner: owner, email: email, pending: pending, created: now,
            expires: now + 600000, attempts: 0, used: false,
            code: key('code', id + ':' + code), link: key('link', id + ':' + token)};
          // A new challenge invalidates the previous link AND code for this email.
          var previous = env.get('latestChallenge', owner);
          if (previous) { var old = env.get('challenges', previous.id); if (old) {old.used = true; env.put('challenges', previous.id, old);} }
          env.put('challenges', id, row);
          env.put('latestChallenge', owner, {id: id});
          env.put('limits', owner, {last: now, date: day, count: limit.count + 1});
          env.put('limits', 'global', {date: day, count: global.count + 1});
          try { env.send({to: email, challenge: id, code: code, linkToken: token, expires: row.expires, lang: ['es','en','fr'].includes(input.lang) ? input.lang : 'es'}); }
          catch (error) {row.used = true; env.put('challenges', id, row); fail('delivery_unavailable');}
          return {sent: true, challenge: id, expiresIn: 600};
        }
        if (input.action === 'verify') {
          var c = env.get('challenges', String(input.challenge || ''));
          if (!c || c.used || c.expires <= now || c.attempts >= 5) fail('invalid_or_expired');
          c.attempts += 1;
          var valid = typeof input.code === 'string' && /^\d{8}$/.test(input.code)
            ? env.equal(c.code, key('code', input.challenge + ':' + input.code))
            : typeof input.linkToken === 'string' && /^[a-f0-9]{64}$/.test(input.linkToken)
              && env.equal(c.link, key('link', input.challenge + ':' + input.linkToken));
          if (!valid) {env.put('challenges', input.challenge, c); fail('invalid_or_expired');}
          c.used = true;
          env.put('challenges', input.challenge, c);
          var p = env.get('profiles', c.owner);
          if (!p) {p = {email: c.email, client: c.pending, verifiedAt: now}; env.put('profiles', c.owner, p);}
          // Pending registration never overwrites an existing verified profile.
          var bearer = env.random('session');
          env.put('sessions', key('session', bearer), {owner: c.owner, created: now, expires: now + 30 * 86400000});
          return {token: bearer, email: p.email, registrationRequired: !p.client, expiresIn: 30 * 86400};
        }
        var auth = session(input), latest = env.get('latest', auth.session.owner);
        switch (input.action) {
          case 'active': return {signedIn: true, email: auth.user.email, registrationRequired: !auth.user.client,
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
