// Commercial email identification, as selected by Innova. No identity verification.
export async function connect(endpoint) {
  const storage=window.INNOVA_CUSTOMER_STORAGE;let revision=null,session=await storage.credential();
  const changes=storage.changes;
  const error=(code,status)=>Object.assign(new Error(code),{code,status});
  async function call(command,options={}){
    const current=await storage.credential();
    if(command.owner&&current?.id!==command.owner)throw error('account_changed',403);
    const headers={'Content-Type':'application/json'};if(current?.token)headers['X-Innova-Session']=current.token;
    const response=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(command),cache:'no-store',...options});
    const result=await response.json();if(!response.ok){if(response.status===401){session=null;await storage.credential(null);}throw error(result.error||'storage_failed',response.status);}return result;
  }
  async function remember(result){
    const previous=await storage.credential();
    session={id:result.profile.id,email:result.profile.email,token:result.token||session?.token};revision=result.revision;
    if(previous?.id!==session.id||previous?.token!==session.token)await storage.credential(session);
    const pending=(await storage.pdfQueue(null)).filter(v=>v?.pendingPdf&&v.owner===session.id);
    for(const job of pending.slice(0,3))try{await execute(job.command,job.blob);}catch{result.profile.pendingDocuments=true;}
    return result.profile;
  }
  async function execute(command,blob){
    const c={...command,requestId:command.requestId||crypto.randomUUID()};
    if(c.action==='active'){
      session=await storage.credential();if(!session)return null;
      try{return await remember(await call(c));}catch(e){if(e.status===401)return null;throw e;}
    }
    if(c.action==='login'){
      const result=await call(c);
      if(result.new)return {new:true,email:result.email,client:{email:result.email}};
      return remember(result);
    }
    if(c.action==='register')return remember(await call(c));
    if(c.action==='save'){c.expectedRevision=revision;const result=await call(c);revision=result.revision;return result;}
    if(c.action==='add'){const result=await call(c);revision=result.revision;return result.profile;}
    if(c.action==='restore'){const result=await call(c);revision=result.revision;return result.order;}
    if(c.action==='version'){
      // Always preserve the exact prepared PDF locally before attempting transfer.
      if(blob)await storage.pdfQueue(c.requestId,{pendingPdf:true,owner:c.owner,command:c,blob});
      const result=await call(c);
      if(blob){const current=await storage.credential();if(current?.id!==c.owner)throw error('account_changed',403);
        const url=new URL(endpoint);url.searchParams.set('document',result.id);
        const upload=await fetch(url,{method:'PUT',headers:{'Content-Type':'application/pdf','X-Innova-Session':current.token},body:blob});
        if(!upload.ok)throw error((await upload.json()).error||'storage_failed',upload.status);result.pdf=true;await storage.pdfQueue(c.requestId,null);
      }return result;
    }
    if(c.action==='logout'){const result=await call(c);session=null;revision=null;await storage.credential(null);return result;}
    return call(c);
  }
  async function document(id){
    const current=await storage.credential();if(!current)throw error('not_signed_in',401);
    const url=new URL(endpoint);url.searchParams.set('document',id);
    const response=await fetch(url,{headers:{'X-Innova-Session':current.token},cache:'no-store'});
    if(!response.ok)throw error('document_missing',response.status);return response.blob();
  }
  return {execute,document,changes,mode:'cloud',get revision(){return revision;}};
}
