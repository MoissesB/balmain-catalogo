(function(){
  'use strict';
  let connection,device;
  const open=()=>connection||(connection=new Promise((resolve,reject)=>{
    const req=indexedDB.open('innova-customer-device-v1',3);
    req.onupgradeneeded=()=>{for(const key of ['state','documents','pending','credentials'])if(!req.result.objectStoreNames.contains(key))req.result.createObjectStore(key);};
    req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result);};req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('storage_blocked'));
  }));
  const changes=new BroadcastChannel('innova-customer-device-v1');
  const mutate=new Set(['register','login','save','version','restore','logout']);
  async function execute(command,blob){
    const db=await open();return new Promise((resolve,reject)=>{
      const tx=db.transaction(['state','documents'],'readwrite'),state=tx.objectStore('state');let response,issue;
      const req=state.get('current');
      req.onsuccess=()=>{try{
        const action={...command,device};
        if(blob){if(!(blob instanceof Blob)||blob.type!=='application/pdf')throw new Error('invalid_pdf');action.blobKey=crypto.randomUUID();tx.objectStore('documents').add(blob,action.blobKey);}
        const result=window.INNOVA_CUSTOMER_CORE.apply(req.result,action,{random:()=>crypto.randomUUID(),now:()=>Date.now()});
        state.put(result.state,'current');response=result.result;
      }catch(error){issue=error;tx.abort();}};
      tx.oncomplete=()=>{if(command.action==='init')device=response.device;if(mutate.has(command.action))changes.postMessage({type:'changed'});resolve(response);};
      tx.onabort=tx.onerror=()=>reject(issue||tx.error||new Error('storage_failed'));
    });
  }
  async function document(id){
    const ref=await execute({action:'document',id}),db=await open();
    return new Promise((resolve,reject)=>{const tx=db.transaction(['state','documents'],'readonly'),req=tx.objectStore('state').get('current');let blob;
      req.onsuccess=()=>{try{window.INNOVA_CUSTOMER_CORE.apply(req.result,{action:'document',id,device},{random:()=>'',now:()=>Date.now()});const get=tx.objectStore('documents').get(ref.blobKey);get.onsuccess=()=>{blob=get.result;};}catch(e){reject(e);tx.abort();}};
      tx.oncomplete=()=>blob?resolve(blob):reject(new Error('document_missing'));tx.onerror=()=>reject(tx.error);
    });
  }
  async function pending(owner,value){
    const db=await open();return new Promise((resolve,reject)=>{
      const tx=db.transaction('pending',value===undefined?'readonly':'readwrite'),store=tx.objectStore('pending');let result;
      const req=value===undefined?store.get(owner):value===null?store.delete(owner):store.put(value,owner);
      req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);
    });
  }
  async function credential(value){
    const db=await open();return new Promise((resolve,reject)=>{
      const tx=db.transaction('credentials',value===undefined?'readonly':'readwrite'),s=tx.objectStore('credentials');let result;
      const req=value===undefined?s.get('active'):value===null?s.delete('active'):s.put(value,'active');req.onsuccess=()=>{result=req.result;};
      tx.oncomplete=()=>{if(value!==undefined)changes.postMessage({type:'changed'});resolve(result);};tx.onerror=()=>reject(tx.error);
    });
  }
  async function pdfQueue(id,value){
    const db=await open();return new Promise((resolve,reject)=>{
      const tx=db.transaction('documents',value===undefined?'readonly':'readwrite'),s=tx.objectStore('documents');let result;
      const req=id===null?s.getAll():value===undefined?s.get('pending-pdf:'+id):value===null?s.delete('pending-pdf:'+id):s.put(value,'pending-pdf:'+id);
      req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);
    });
  }
  window.INNOVA_CUSTOMER_STORAGE={ready:execute({action:'init'}),execute,document,changes,pending,credential,pdfQueue};
})();
