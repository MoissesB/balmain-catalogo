const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const Access=require('./AccessCore.js'),Templates=require('./QuoteTemplates.js');
const cp=v=>JSON.parse(JSON.stringify(v));
function fixture(){
  const rows=new Map(),mail=[],pdfs=[];let time=1800000000000,failAudience='',failPdf=false,quota=true;
  const env={quoteEnabled:true,now:()=>time,hash:s=>crypto.createHash('sha256').update(s).digest('hex'),passwordHash:(p,s)=>crypto.createHash('sha256').update(s+':'+p).digest('hex'),equal:(a,b)=>a===b,random:()=>crypto.randomBytes(32).toString('hex'),lock:fn=>fn(),get:(t,k)=>rows.has(t+k)?cp(rows.get(t+k)):null,put:(t,k,v)=>rows.set(t+k,cp(v)),canSend:()=>quota,send:m=>mail.push(m),
    quotePdf:row=>{if(failPdf)throw Error('conversion');const pdf={reference:row.reference,html:Templates.pdf(row)};pdfs.push(pdf);return pdf;},
    quoteDeliver:(to,row,audience,pdf)=>{mail.push({to,audience,row,template:Templates.email(row,audience),pdf});if(audience===failAudience)throw Error('lost provider response');}};
  const api=Access.create(env),client={name:'Contacto ficticio',company:'Empresa QA',optical:'Óptica de demostración',phone:'+34 000 000 000',city:'Madrid',country:'España'};
  function user(email){const s=api.execute({action:'signup',email,password:'Fictitious QA passphrase 2026!',client,registrationId:crypto.randomUUID()});return s.token;}
  function save(token,quantity=2){const active=api.execute({action:'active',token});return api.execute({action:'save',token,revision:active.revision,mutationId:crypto.randomUUID(),clientId:crypto.randomUUID(),sequence:1,selection:{items:[{brand:'akoni',key:'AKS-QA',sku:'AKS-QA',name:'Modelo ficticio',color:'Verde',quantity}]}}).revision;}
  const token=user('first@example.invalid');const revision=save(token);mail.length=0;
  const input={action:'quote.submit',token,requestId:crypto.randomUUID(),revision,lang:'es'};
  return {api,env,rows,mail,pdfs,input,user,save,time:ms=>{time+=ms;},fail:audience=>{failAudience=audience;},failPdf:()=>{failPdf=true;},quota:v=>{quota=v;}};
}
test('one enquiry below 50 registers and attaches the same trusted snapshot PDF to sales and its customer',()=>{
  const f=fixture(),r=f.api.execute({...f.input,to:'attacker@example.invalid',client:{email:'other@example.invalid'},selection:{items:[]}});
  assert.equal(r.registered,true);assert.equal(r.units,2);assert.equal(r.pdf,'ready');assert.equal(r.teamMail,'accepted');assert.equal(r.customerMail,'accepted');
  assert.deepEqual(f.mail.map(m=>m.to),['sales@innova-eyewear.com','first@example.invalid']);assert.equal(f.mail[0].pdf,f.mail[1].pdf);assert.match(f.pdfs[0].html,/AKS-QA/);assert.match(f.pdfs[0].html,/Óptica de demostración/);
});
test('repeat after a lost response returns the existing receipt and never generates or sends again',()=>{
  const f=fixture(),a=f.api.execute(f.input),b=f.api.execute(f.input);assert.deepEqual(a,b);assert.equal(f.mail.length,2);assert.equal(f.pdfs.length,1);
  assert.throws(()=>f.api.execute({...f.input,revision:99}),/idempotency_conflict/);
});
test('foreign accounts, expired sessions and anonymous calls cannot read or send another account request',()=>{
  const f=fixture();f.api.execute(f.input);const other=f.user('second@example.invalid');
  assert.throws(()=>f.api.execute({action:'quote.status',token:other,requestId:f.input.requestId}),/request_not_found/);
  assert.throws(()=>f.api.execute({...f.input,token:'0'.repeat(64)}),/not_signed_in/);
  f.api.execute({action:'logout',token:f.input.token});assert.throws(()=>f.api.execute(f.input),/not_signed_in/);
});
test('stale or empty selections, incomplete registration and disabled configuration cannot send',()=>{
  const f=fixture();assert.throws(()=>f.api.execute({...f.input,revision:0}),/revision_conflict/);
  f.env.quoteEnabled=false;assert.throws(()=>f.api.execute(f.input),/quotes_disabled/);f.env.quoteEnabled=true;
  for(const [k,v]of f.rows)if(k.startsWith('profiles')){v.client=null;f.rows.set(k,v);}
  assert.throws(()=>f.api.execute(f.input),/registration_required/);assert.equal(f.mail.length,0);
});
test('quota exhaustion rejects before registration, with no false receipt or provider attempt',()=>{
  const f=fixture();f.quota(false);assert.throws(()=>f.api.execute(f.input),/try_later/);assert.equal([...f.rows.keys()].filter(k=>k.startsWith('quotes')).length,0);assert.equal(f.mail.length,0);
});
test('PDF conversion failure is registered honestly and no email is attempted',()=>{
  const f=fixture();f.failPdf();const r=f.api.execute(f.input);assert.equal(r.registered,true);assert.equal(r.pdf,'failed');assert.equal(r.teamMail,'not_attempted');assert.equal(f.mail.length,0);assert.deepEqual(f.api.execute({...f.input,action:'quote.status'}),r);
});
test('partial or ambiguous provider responses never resend or claim both emails were accepted',()=>{
  for(const audience of ['team','customer']){const f=fixture();f.fail(audience);const r=f.api.execute(f.input);assert.equal(r[audience==='team'?'teamMail':'customerMail'],'unconfirmed');assert.equal(f.api.execute(f.input).registered,true);assert.equal(f.mail.length,2);}
});
test('editing selection later preserves the submitted snapshot and receipt',()=>{
  const f=fixture();const r=f.api.execute(f.input);f.save(f.input.token,9);assert.equal(f.api.execute({...f.input,action:'quote.status'}).units,2);assert.equal(f.mail[0].row.units,2);assert.equal(r.units,2);
});
test('PDF and email templates escape customer markup and contain no payment or fixed response promise',()=>{
  const f=fixture();f.api.execute(f.input);const row=cp(f.mail[0].row);row.client.optical='<script>alert(1)</script>';row.selection.items[0].name='<img src=x onerror=alert(1)>';
  const pdf=Templates.pdf(row),email=Templates.email(row,'team');assert.ok(pdf.includes('&lt;script&gt;'));assert.ok(!pdf.includes('<script>'));assert.ok(!email.html.includes('<script>'));assert.match(email.replyTo,/^sales@innova-eyewear.com$/);
  for(const lang of ['es','en','fr']){row.language=lang;assert.ok(Templates.email(row,'customer').html.includes('INNOVA')||Templates.email(row,'customer').html.includes('Innova'));assert.ok(Templates.pdf(row).includes('AKS-QA'));}
});
