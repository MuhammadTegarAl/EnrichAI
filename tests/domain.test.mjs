import test from 'node:test';
import assert from 'node:assert/strict';
import {initialDraft,applySuggestions,validateSuggestions,fieldsFor,matchesProduct,flatAttributes,TYPES,taxonomy} from '../src/domain.js';
import {mockProvider} from '../src/enrichment.js';
const draft=initialDraft();
const suggestions=await mockProvider.enrich(draft);
test('generation never approves suggestions automatically',()=>assert.ok(suggestions.every(s=>s.selected===false)));
test('unselected values cannot enter payload',()=>{const rows=suggestions.map(s=>({...s,selected:['primary_color','description'].includes(s.key)}));const p=applySuggestions(draft,rows);assert.equal(p.attributes.primary_color,'Black');assert.equal(p.attributes.target_gender,undefined);assert.equal(p.footwear.upper_material,undefined);assert.ok(p.pending_fields.includes('water_protection'));});
test('source-required values cannot be approved without evidence',()=>{const rows=suggestions.map(s=>s.key==='water_protection'?{...s,value:'Waterproof',selected:true}:s);assert.throws(()=>applySuggestions(draft,rows),/source evidence/);});
test('source-required manual edit preserves source and provenance',()=>{const rows=suggestions.map(s=>s.key==='drop_height'?{...s,value:'10 mm',selected:true,evidence:'Demo supplier sheet: 10 mm',edited:true}:s);const p=applySuggestions(draft,rows);assert.equal(p.footwear.drop_height,'10 mm');assert.equal(p.enrichment.provenance.drop_height.method,'human_edited');});
test('schema rejects unknown fields, invalid enums, duplicates, and confidence',()=>{assert.throws(()=>validateSuggestions(draft,[{key:'fake',value:'fake',confidence:1}]));assert.throws(()=>validateSuggestions(draft,[{key:'primary_color',value:'Almost Black',confidence:1}]));assert.throws(()=>validateSuggestions(draft,[suggestions[0],suggestions[0]]));assert.throws(()=>validateSuggestions(draft,[{...suggestions[0],confidence:2}]));});
test('search respects approval, gender normalization and multi-value filtering',()=>{const p=applySuggestions(draft,suggestions.map(s=>({...s,selected:s.value!=null})));assert.ok(matchesProduct(p,"black men's running shoes",{upper_material:['Mesh']}));assert.equal(matchesProduct(p,"black women's running shoes"),false);assert.equal(matchesProduct(p,"black men's running shoes",{upper_material:['Leather']}),false);assert.equal(matchesProduct(p,"black men's running shoes",{},false),false);});
test('accessory applicability excludes bag fields from caps',()=>{const f=fieldsFor('Accessories','Cap').map(x=>x.key);assert.ok(f.includes('brim_type'));assert.ok(!f.includes('laptop_compartment'));assert.ok(!f.includes('frame_shape'));});
test('all category presets generate valid policy-constrained suggestions',async()=>{for(const [category,types] of Object.entries(TYPES)){for(const productType of types){const rows=await mockProvider.enrich({...draft,category,productType},{delay:0});assert.ok(rows.length>0);assert.ok(rows.filter(s=>s.policy==='SOURCE_REQUIRED').every(s=>s.value===null));}}});
test('master taxonomy retains four groups and all three policies',()=>{assert.equal(new Set(taxonomy.map(t=>t.category)).size,4);assert.equal(new Set(taxonomy.map(t=>t.policy)).size,3);assert.equal(new Set(taxonomy.map(t=>t.key)).size,taxonomy.length);});

test('new copy is comprehensive, separately approved, and saved under SEO rather than attributes',()=>{
 const description=suggestions.find(r=>r.key==='description');assert.ok([...description.value.trim()].length>=800);
 const meta=suggestions.find(r=>r.key==='meta_description');assert.ok(meta.value.length<=160);assert.ok(!description.value.includes(meta.value));
 const p=applySuggestions(draft,suggestions.map(r=>({...r,selected:['description','meta_title'].includes(r.key)})));
 assert.equal(p.seo.meta_title,suggestions.find(r=>r.key==='meta_title').value);assert.equal(p.seo.meta_description,'');assert.equal(p.attributes.meta_title,undefined);assert.equal(p.footwear.meta_title,undefined);assert.ok(p.pending_fields.includes('meta_description'));assert.ok(p.enrichment.provenance.meta_title);
 const edited=suggestions.map(r=>r.key==='description'?{...r,value:'Too short',selected:true,edited:true}:r);
 assert.throws(()=>applySuggestions(draft,edited),/800/);
 const longMeta=suggestions.map(r=>r.key==='meta_title'?{...r,value:'x'.repeat(61),selected:true}:r);assert.throws(()=>applySuggestions(draft,longMeta),/60/);
});
test('legacy saved approvals remain valid until content is regenerated',()=>{
 const old=validateSuggestions(draft,[{key:'description',value:'Previous short description.',confidence:.9}]).map(r=>({...r,selected:true}));
 assert.equal(applySuggestions(draft,old).description,'Previous short description.');
});
