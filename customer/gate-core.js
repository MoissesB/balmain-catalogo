(function(root){
  'use strict';
  // Shared add-intent coordinator. The backend must still authorise every write.
  // Catalogue adapters supply a stable, unique ID until the intent succeeds.
  class AddGate {
    constructor({currentOwner,requestAccess,commit,remember=()=>{}}){Object.assign(this,{currentOwner,requestAccess,commit,remember});this.pending=new Map();this.running=new Map();this.completed=new Map();this.access=null;this.writes=Promise.resolve();}
    request(value){
      if(!value?.id||!value.item?.brand||!value.item?.key)return Promise.reject(new Error('invalid_intent'));
      const owner=this.currentOwner(),done=this.completed.get(value.id);
      if(done&&done.owner===owner)return Promise.resolve(done);
      if(this.running.has(value.id))return this.running.get(value.id);
      if(!this.pending.has(value.id)){this.pending.set(value.id,JSON.parse(JSON.stringify(value)));this.remember([...this.pending.values()]);}
      const promise=this.process(value.id).finally(()=>this.running.delete(value.id));this.running.set(value.id,promise);return promise;
    }
    async process(id){
      let owner=this.currentOwner();
      if(!owner){if(!this.access)this.access=Promise.resolve().then(()=>this.requestAccess()).finally(()=>this.access=null);owner=await this.access;}
      if(!owner)return {status:'cancelled',id,pending:true};
      const run=async()=>{
        if(this.currentOwner()!==owner)throw new Error('account_changed');
        const intent=this.pending.get(id);
        const committed=await this.commit(intent,owner);
        const result={id,owner,status:'added',...(committed?.count!==undefined?{count:committed.count}:{})};this.completed.set(id,result);this.pending.delete(id);this.remember([...this.pending.values()]);return result;
      };
      const next=this.writes.catch(()=>{}).then(run);this.writes=next;return next;
    }
  }
  if(typeof module==='object'&&module.exports)module.exports=AddGate;else root.INNOVA_ADD_GATE=AddGate;
})(typeof window==='object'?window:globalThis);
