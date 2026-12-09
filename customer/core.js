(function(root){
  'use strict';
  const fields=['name','company','optical','email','phone','city','country','notes'];
  const clone=v=>JSON.parse(JSON.stringify(v));
  const fail=code=>{throw Object.assign(new Error(code),{code});};
  function email(value){const s=String(value||'').trim().toLowerCase();if(s.length>254||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s))fail('invalid_email');return s;}
  function client(value){return Object.fromEntries(fields.map(k=>[k,String(value?.[k]||'').trim().slice(0,k==='notes'?10000:2000)]));}
  function registration(value){const c=client(value);c.email=email(c.email);for(const key of fields.filter(k=>k!=='notes'))if(!c[key])fail('required_'+key);if(!/^\+\d[\d\s().-]{6,}$/.test(c.phone))fail('invalid_phone');return c;}
  function order(value){if(!value||!Array.isArray(value.items))fail('invalid_order');return {...clone(value),client:client(value.client)};}
  function apply(input,command,env){
    const state=input?clone(input):{version:1,device:env.random(),profiles:{},versions:{},active:null};
    if(state.version!==1||!state.device||!state.profiles||!state.versions)fail('storage_corrupt');
    const now=env.now(), id=()=>env.random();
    if(command.action==='init')return {state,result:{device:state.device}};
    if(command.device!==state.device)fail('unknown_device');
    const profile=()=>{const p=state.profiles[state.active];if(!p)fail('not_signed_in');if(command.owner&&command.owner!==p.id)fail('account_changed');return p;};
    const snapshot=(p,data,kind='selection',blobKey=null)=>{
      const clean=order(data),latest=Object.values(state.versions).filter(v=>v.owner===p.id&&v.kind===kind).sort((a,b)=>b.created-a.created)[0];
      if(!blobKey&&latest&&JSON.stringify(latest.order)===JSON.stringify(clean))return latest;
      const row={id:id(),owner:p.id,kind,created:now,order:clean,blobKey};state.versions[row.id]=row;return row;
    };
    let result;
    switch(command.action){
      case 'register':{
        const c=registration(command.client);
        if(Object.values(state.profiles).some(p=>p.email===c.email))fail('already_registered');
        const p={id:id(),email:c.email,client:c,created:now,updated:now,draft:{...order(command.order),client:c}};
        state.profiles[p.id]=p;state.active=p.id;result=clone(p);break;
      }
      case 'login':{
        const address=email(command.email),p=Object.values(state.profiles).find(p=>p.email===address);if(!p)fail('not_found_here');
        if(command.guest?.items?.length&&JSON.stringify(command.guest)!==JSON.stringify(p.draft))snapshot(p,command.guest,'guest');
        state.active=p.id;result=clone(p);break;
      }
      case 'active':result=state.active?clone(profile()):null;break;
      case 'save':{
        const p=profile();if(command.owner!==p.id)fail('account_changed');p.draft=order(command.order);p.updated=now;
        for(const k of fields)if(k!=='email'&&p.draft.client[k])p.client[k]=p.draft.client[k];result={saved:true};break;
      }
      case 'version':{
        const p=profile();if(command.owner!==p.id)fail('account_changed');result=snapshot(p,command.order,command.kind||'selection',command.blobKey||null);break;
      }
      case 'list':{
        const p=profile();result=Object.values(state.versions).filter(v=>v.owner===p.id).sort((a,b)=>b.created-a.created).map(v=>({id:v.id,kind:v.kind,created:v.created,units:v.order.items.reduce((s,i)=>s+Number(i.quantity||0),0),pdf:Boolean(v.blobKey)}));break;
      }
      case 'restore':{
        const p=profile(),v=state.versions[command.id];if(!v||v.owner!==p.id)fail('not_found');snapshot(p,p.draft);p.draft=order(v.order);p.updated=now;result=clone(p.draft);break;
      }
      case 'document':{
        const p=profile(),v=state.versions[command.id];if(!v||v.owner!==p.id||!v.blobKey)fail('not_found');result={blobKey:v.blobKey};break;
      }
      case 'logout':state.active=null;result={signedOut:true};break;
      default:fail('invalid_action');
    }
    return {state,result};
  }
  const api={apply,email,client,registration,order};if(typeof module==='object'&&module.exports)module.exports=api;else root.INNOVA_CUSTOMER_CORE=api;
})(typeof window==='object'?window:globalThis);
