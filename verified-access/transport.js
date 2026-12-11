(function(root){
  'use strict';
  function connect(endpoint){
    const url=new URL(endpoint);
    if(url.origin!=='https://script.google.com'||!/^\/macros\/s\/[^/]+\/exec$/.test(url.pathname)||url.search||url.hash)throw new Error('invalid_endpoint');
    return async input=>{
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),30000);
      try{
        // Public API uses its own verified bearer sessions, never Google browser cookies.
        // A simple text/plain request avoids preflight; ContentService supplies CORS.
        const response=await fetch(url.href,{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(input),signal:abort.signal});
        if(!response.ok)throw new Error('unavailable');
        const data=await response.json();
        if(!data.ok)throw Object.assign(new Error(data.error||'unavailable'),{code:data.error||'unavailable'});
        return data.result;
      }catch(error){if(error.name==='AbortError')throw new Error('request_timeout');throw error;}
      finally{clearTimeout(timer);}
    };
  }
  root.INNOVA_VERIFIED_TRANSPORT={connect};
})(window);
