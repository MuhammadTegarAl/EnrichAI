import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,createService,enforceSourcePolicy,validateState} from '../server/service.js';
import {initialState,initialDraft,applySuggestions,matchesProduct} from '../src/domain.js';
import {catalog,AGE_GROUPS,GENDERS,draftFromProduct} from '../src/catalog.js';
import {mockProvider} from '../src/enrichment.js';
const env={SUPABASE_URL:'https://test.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'test-key',DEMO_ADMIN_PASSWORD:'test-only-long-password',GEMINI_API_KEY:'test-gemini',GEMINI_FREE_TIER_CONFIRMED:'true'};
async function request(handler,action,method='GET',body,cookie='') {const result={headers:{},setHeader(k,v){this.headers[k]=v;},end(text){this.data=JSON.parse(text);}};await handler({url:`/api/service?action=${action}`,method,headers:{host:'localhost','content-type':'application/json',cookie},body},result);return result;}
function harness(){let record={body:initialState(),revision:0};const h=createService(env,async(url,options)=>{if(url.includes('demo_workspace')){if(options.method==='PATCH'){const expected=Number(new URL(url).searchParams.get('revision').slice(3));if(expected!==record.revision)return Response.json([]);record=JSON.parse(options.body);return Response.json([record]);}return Response.json([record]);}if(url.includes('claim_demo_ai_request'))return Response.json(false);throw Error('Unexpected external request');});return h;}
test('seed matrix covers every category × age × gender and uses unique SKUs',()=>{assert.equal(catalog.length,53);assert.equal(new Set(catalog.map(p=>p.sku)).size,53);for(const category of ['footwear','clothing','accessories'])for(const age of AGE_GROUPS)for(const gender of GENDERS)assert.ok(catalog.some(p=>matchesProduct(p,'',{category:[category],age_group:[age],target_gender:[gender]})));});
test('live AI requires free-tier confirmation and storage requires password',()=>{assert.equal(configuration({...env,GEMINI_FREE_TIER_CONFIRMED:'false'}).ai,false);assert.equal(configuration({...env,DEMO_ADMIN_PASSWORD:''}).database,false);});
test('SOURCE_REQUIRED rejects model-fabricated evidence',()=>{const d={...initialDraft(),sourceNote:'Supplier label: 10 mm'};const rows=enforceSourcePolicy(d,[{key:'drop_height',value:'10 mm',confidence:.8,evidence:'10 mm'},{key:'water_protection',value:'Waterproof',confidence:.9,evidence:'Supplier says waterproof'}]);assert.equal(rows[0].value,'10 mm');assert.equal(rows[1].value,null);assert.ok(rows.every(s=>!s.selected));});
test('server rejects forged approvals and unknown draft category',async()=>{const s=initialState();s.suggestions=(await mockProvider.enrich(s.draft,{delay:0})).map(r=>({...r,selected:r.value!=null}));s.approved=applySuggestions(s.draft,s.suggestions);assert.doesNotThrow(()=>validateState(s));s.approved.attributes.primary_color='Red';assert.throws(()=>validateState(s),/does not match/);assert.throws(()=>validateState({...initialState(),draft:{...s.draft,category:'Invalid'}}));});
test('seed records validate for all new editable samples',()=>{for(const p of catalog.filter(p=>p.seed)){const s={...initialState(),draft:draftFromProduct(p),approved:p};assert.doesNotThrow(()=>validateState(s));}});
test('save needs auth, persists to next session and rejects concurrent stale writes',async()=>{const h=harness();assert.equal((await request(h,'state')).statusCode,401);assert.equal((await request(h,'login','POST',{password:'wrong'})).statusCode,401);const login=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});const cookie=login.headers['Set-Cookie'].split(';')[0];const s=initialState();s.draft.title='Updated shared product';assert.equal((await request(h,'state','PUT',{state:s,revision:0},cookie)).statusCode,200);const second=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});const loaded=await request(h,'state','GET',undefined,second.headers['Set-Cookie'].split(';')[0]);assert.equal(loaded.data.body.draft.title,s.draft.title);assert.equal((await request(h,'state','PUT',{state:s,revision:0},cookie)).statusCode,409);});
test('exhausted AI budget makes zero Gemini calls',async()=>{const h=harness();const login=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});const r=await request(h,'enrich','POST',{product:initialDraft(),images:['data:image/jpeg;base64,AAAA']},login.headers['Set-Cookie'].split(';')[0]);assert.equal(r.statusCode,429);});
test('write rejects cross-origin requests',async()=>{const h=harness();const r={setHeader(){},end(text){this.data=JSON.parse(text);}};await h({url:'/api/service?action=login',method:'POST',headers:{host:'demo.test',origin:'https://evil.test','content-type':'application/json'},body:{password:env.DEMO_ADMIN_PASSWORD}},r);assert.equal(r.statusCode,403);});
test('live adapter sends image pixels, enforces policy and cannot auto-approve',async()=>{let geminiCalls=0;const h=createService(env,async(url,options)=>{if(url.includes('claim_demo_ai_request'))return Response.json(true);assert.ok(url.startsWith('https://generativelanguage.googleapis.com/'));geminiCalls++;const sent=JSON.parse(options.body);assert.equal(sent.contents[0].parts[1].inlineData.mimeType,'image/jpeg');return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({suggestions:[{key:'primary_color',value:'Black',values:null,confidence:.9,evidence:'',reason:'Visible image color',selected:true},{key:'water_protection',value:'Waterproof',values:null,confidence:.9,evidence:'Invented source',reason:'Guess'},...(await mockProvider.enrich(initialDraft(),{delay:0})).filter(r=>['description','meta_title','meta_description'].includes(r.key)).map(r=>({...r,values:null}))]})}]}}]});});const login=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});const response=await request(h,'enrich','POST',{product:initialDraft(),images:['data:image/jpeg;base64,AAAA']},login.headers['Set-Cookie'].split(';')[0]);assert.equal(response.statusCode,200);assert.equal(geminiCalls,1);assert.equal(response.data.suggestions[0].selected,false);assert.equal(response.data.suggestions[0].provider,'gemini');assert.equal(response.data.suggestions[1].value,null);});
test('public catalog never leaks private draft or provenance',async()=>{const state=initialState();state.draft.title='PRIVATE DRAFT TEXT';state.draft.sourceNote='PRIVATE SOURCE';const h=createService(env,async()=>Response.json([{body:state,revision:0}]));const r=await request(h,'catalog');assert.equal(r.statusCode,200);assert.ok(!JSON.stringify(r.data).includes('PRIVATE'));});

test('JSONB key reordering preserves valid seed and human approvals',async()=>{
 const reorder=x=>Array.isArray(x)?x.map(reorder):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).reverse().map(([k,v])=>[k,reorder(v)])):x;
 const s=initialState();s.suggestions=(await mockProvider.enrich(s.draft,{delay:0})).map(r=>({...r,selected:r.value!=null}));s.approved=applySuggestions(s.draft,s.suggestions);
 const seed=catalog.find(p=>p.seed);s.records[seed.sku]={draft:draftFromProduct(seed),suggestions:[],approved:seed};
 const stored=reorder(s);assert.doesNotThrow(()=>validateState(stored));
 const record=Object.values(stored.records).find(r=>r.approved?.seed);record.approved.title='Tampered seed';assert.throws(()=>validateState(stored),/Invalid seed/);
});

test('AI schema deviations become pending review without losing valid suggestions',()=>{
 const rows=enforceSourcePolicy(initialDraft(),[{key:'primary_color',value:'Black',confidence:.9},{key:'primary_material',value:'Unrecognized fabric',confidence:.9},{key:'target_gender',value:'Male',confidence:97},{key:'unknown',value:'x',confidence:.8},{key:'primary_color',value:'Red',confidence:.8},{key:'description',value:null,confidence:0}]);
 assert.equal(rows.length,3);assert.equal(rows[0].value,'Black');assert.equal(rows[1].value,null);assert.equal(rows[2].confidence,0);assert.ok(rows.every(r=>!r.selected));
});

test('duplicate and aliased AI copy keys are normalized before client validation',async()=>{
 const fixture=await mockProvider.enrich(initialDraft(),{delay:0});
 const copy=fixture.filter(r=>['description','meta_title','meta_description'].includes(r.key)).map(r=>({...r,values:null}));
 const duplicate={...copy.find(r=>r.key==='meta_title'),key:'SEO Meta Title',value:'Too long '.repeat(20),values:null,confidence:.99};
 const h=createService(env,async(url,options)=>{
  if(url.includes('claim_demo_ai_request'))return Response.json(true);
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({suggestions:[...copy,duplicate]})}]}}]});
 });
 const login=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});
 const result=await request(h,'enrich','POST',{product:initialDraft(),images:['data:image/jpeg;base64,AAAA']},login.headers['Set-Cookie'].split(';')[0]);
 assert.equal(result.statusCode,200);
 assert.equal(result.data.suggestions.filter(r=>r.key==='meta_title').length,1);
 assert.ok(result.data.suggestions.find(r=>r.key==='meta_title').value.length<=60);
});

 test('short or missing generated copy fails cleanly without automatic paid retries',async()=>{
 for(const badKey of ['description','meta_title','meta_description']){
  let calls=0;const copy=(await mockProvider.enrich(initialDraft(),{delay:0})).filter(r=>['description','meta_title','meta_description'].includes(r.key)).map(r=>({...r,values:null,value:r.key===badKey?'':r.value}));
  if(badKey==='description')copy[0].value='Short unsupported output.';
  const h=createService(env,async url=>{if(url.includes('claim_demo_ai_request'))return Response.json(true);calls++;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({suggestions:copy})}]}}]});});
  const login=await request(h,'login','POST',{password:env.DEMO_ADMIN_PASSWORD});
  const result=await request(h,'enrich','POST',{product:initialDraft(),images:['data:image/jpeg;base64,AAAA']},login.headers['Set-Cookie'].split(';')[0]);
  assert.equal(result.statusCode,502);assert.match(result.data.error,/regeneration/);assert.equal(calls,1);
 }
});
