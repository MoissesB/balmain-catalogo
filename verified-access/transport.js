(function(root){
  'use strict';
  function connect(endpoint){
    const url=new URL(endpoint);
    if(url.origin!=='https://script.google.com'||!/^\/macros\/s\/[^/]+\/(?:exec|dev)$/.test(url.pathname))throw new Error('invalid_endpoint');
    const channel=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
    url.searchParams.set('origin',location.origin);url.searchParams.set('channel',channel);
    const frame=document.createElement('iframe');frame.hidden=true;frame.title='Innova verified access';frame.referrerPolicy='no-referrer';
    const pending=new Map();let peer,peerOrigin,readyResolve;
    const ready=new Promise(resolve=>{readyResolve=resolve;});
    window.addEventListener('message',event=>{
      const data=event.data;
      if(!data||data.channel!==channel||!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(event.origin))return;
      if(data.type==='innova-auth:ready'){
        // Apps Script wraps the HTML service in one sandbox iframe.
        try{if(event.source.parent!==frame.contentWindow)return;}catch{return;}
        peer=event.source;peerOrigin=event.origin;readyResolve();return;
      }
      if(event.source!==peer||event.origin!==peerOrigin||data.type!=='innova-auth:response')return;
      const job=pending.get(data.id);if(!job)return;pending.delete(data.id);clearTimeout(job.timer);
      if(data.result?.ok)job.resolve(data.result.result);
      else job.reject(Object.assign(new Error(data.result?.error||'unavailable'),{code:data.result?.error||'unavailable'}));
    });
    frame.src=url.href;document.body.append(frame);
    return async input=>{
      let timeout;
      await Promise.race([ready,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('connection_timeout')),25000);})]).finally(()=>clearTimeout(timeout));
      const id=crypto.randomUUID();
      return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{pending.delete(id);reject(new Error('request_timeout'));},30000);
        pending.set(id,{resolve,reject,timer});peer.postMessage({type:'innova-auth:request',channel,id,input},peerOrigin);
      });
    };
  }
  root.INNOVA_VERIFIED_TRANSPORT={connect};
})(window);
