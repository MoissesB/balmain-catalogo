(function(root){
  'use strict';
  const copy=v=>JSON.parse(JSON.stringify(v));
  const key=i=>i.brand+':'+i.key;
  const quantity=i=>i?Number(i.quantity)||0:0;
  function merge(base,local,remote){
    const before=new Map((base?.items||[]).map(i=>[key(i),i]));
    const mine=new Map((local?.items||[]).map(i=>[key(i),i]));
    const combined=new Map((remote?.items||[]).map(i=>[key(i),copy(i)]));
    for(const id of new Set([...before.keys(),...mine.keys()])){
      const a=before.get(id),b=mine.get(id),delta=quantity(b)-quantity(a);
      if(!delta)continue;
      const total=quantity(combined.get(id))+delta;
      if(total>0)combined.set(id,{...(b||combined.get(id)),quantity:Math.min(9999,total)});
      else combined.delete(id);
    }
    return {items:[...combined.values()]};
  }
  function create(env){
    let active=null,base={items:[]},revision=0,running=null,paused=false;
    const selection=()=>({items:copy(env.read().items||[])});
    function replace(value){paused=true;try{env.replace(copy(value));}finally{paused=false;}}
    async function enter(session){
      const remote=await env.call({action:'active',token:session.token,clientId:env.clientId});
      const current=selection(),resume=env.loadBaseline?.(remote.email);
      env.backup();active={...session,email:remote.email,registrationRequired:remote.registrationRequired};
      base=remote.selection||{items:[]};revision=remote.revision;
      // An existing guest/other-account draft stays in local recovery, never uploads on sign-in.
      if(resume&&env.loadPending?.(active.email)){base=resume;replace(current);}
      else{env.saveBaseline?.(active.email,base);replace(resume?merge(resume,current,base):base);}
      env.change(active);return active;
    }
    async function sync(){
      if(!active||active.registrationRequired||paused)return;
      if(running)return running;
      const identity=active;
      running=(env.serialize||((fn)=>fn()))(async()=>{
        const interrupted=env.loadPending?.(identity.email);
        if(interrupted){
          try{await env.call({...interrupted.input,token:identity.token});if(active!==identity)return;
            const current=selection();base=interrupted.next;env.saveBaseline?.(identity.email,base);
            replace(merge(interrupted.wanted,current,base));env.clearPending?.();
          }catch(error){if(error.code==='revision_conflict')env.clearPending?.();else throw error;}
        }
        let wanted=selection(),known=env.loadBaseline?.(identity.email)||base;
        for(let attempt=0;attempt<4;attempt++){
          const remote=await env.call({action:'active',token:identity.token,clientId:env.clientId});
          if(active!==identity)return;
          const next=merge(known,wanted,remote.selection||{items:[]});
          if(JSON.stringify(next)===JSON.stringify(remote.selection||{items:[]})){
            const current=selection();base=next;revision=remote.revision;
            env.saveBaseline?.(active.email,base);replace(merge(wanted,current,next));return;
          }
          const mutationId=env.random();
          const input={action:'save',token:identity.token,revision:remote.revision,mutationId,clientId:env.clientId,sequence:remote.clientSequence+1,selection:next};
          env.savePending?.(identity.email,{input,next,wanted});
          let result;
          try{result=await env.call(input);env.clearPending?.();}
          catch(error){if(error.code==='revision_conflict'){env.clearPending?.();continue;}throw error;}
          if(active!==identity)return;
          const current=selection();base=next;revision=result.revision;
          env.saveBaseline?.(active.email,base);replace(merge(wanted,current,next));return;
        }
        throw new Error('sync_pending');
      }).finally(()=>{running=null;});
      return running;
    }
    async function logout(){const s=active;if(!s)return;await env.call({action:'logout',token:s.token});active=null;env.change(null);}
    return {enter,sync,logout,identity:()=>active,changed:()=>!paused&&Boolean(active),
      registered:()=>{if(active){active.registrationRequired=false;env.change(active);}},
      clear:()=>{active=null;env.change(null);},revision:()=>revision};
  }
  const api={merge,create};if(typeof module==='object'&&module.exports)module.exports=api;else root.INNOVA_VERIFIED_SYNC=api;
})(typeof window==='object'?window:globalThis);
