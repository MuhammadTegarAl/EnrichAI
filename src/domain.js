import {COPY_FIELDS,isCopyField,validateCopy} from './content.js';
import rawTaxonomy from './taxonomy.json' with { type: 'json' };
export const TYPES=Object.fromEntries([['Footwear','footwear_type'],['Clothing','clothing_type'],['Accessories','accessory_type']].map(([category,key])=>[category,rawTaxonomy.find(f=>f.key===key).format.split(' | ')]));
const bagTypes=['Backpack','Tote Bag','Shoulder Bag','Crossbody Bag','Handbag','Bucket Bag','Clutch','Duffel Bag','Gym Bag','Waist Bag','Wallet','Card Holder','Pouch'];
const bagKeys=['accessory_closure','strap_type','handle_type','carry_style','structure','compartment_count','external_pockets','internal_pockets','laptop_compartment','laptop_size','bottle_pocket','capacity'];
export const taxonomy=rawTaxonomy.map(r=>({...r,allowed:r.format.includes(' | ')?r.format.split(' | '):undefined,required:false}));
export function fieldsFor(category,productType){return taxonomy.filter(f=>{
 if(f.category!=='Global'&&f.category!==category)return false;
 if(category==='Accessories'){
  if(bagKeys.includes(f.key))return bagTypes.includes(productType);
  if(['frame_shape','lens_type'].includes(f.key))return productType==='Sunglasses';
  if(['hat_style','brim_type'].includes(f.key))return ['Cap','Bucket Hat','Beanie','Visor'].includes(productType);
  if(f.key==='belt_buckle_type')return productType==='Belt';
  if(f.key==='jewelry_material')return ['Necklace','Bracelet','Ring','Earrings','Watch'].includes(productType);
 }
 if(category==='Clothing'){
  if(['bottom_length','rise','leg_fit','waist_type'].includes(f.key))return ['Pants','Jeans','Joggers','Shorts','Leggings','Skirt'].includes(productType);
  if(['neckline','collar_type','sleeve_length','sleeve_style'].includes(f.key))return !['Pants','Jeans','Joggers','Shorts','Leggings','Skirt'].includes(productType);
 }
 return true;
});}
export const initialDraft=()=>({sku:'NIKE-PEGASUS-41-BLK',title:"Nike Pegasus 41 Men's Road Running Shoes",brand:'Nike',category:'Footwear',productType:'Running Shoes',images:['/assets/asset-1.webp','/assets/asset-2.webp','/assets/asset-3.webp','/assets/asset-4.webp'],sourceNote:'',price:140});
export const initialState=()=>({version:1,draft:initialDraft(),suggestions:[],approved:null,history:[],records:{}});
export function allowedValues(field,draft){
 if(field.key==='product_type') return TYPES[draft.category];
 if(field.format==='Same normalized color list')return taxonomy.find(f=>f.key==='primary_color').allowed;
 if(field.format==='Same material list')return taxonomy.find(f=>f.key==='primary_material').allowed;
 return field.allowed;
}
export function validateValue(field,value,draft){
 const values=field.multi?value:[value];
 if(!Array.isArray(values)||!values.length||values.some(v=>v==null||String(v).trim()===''))return false;
 const allowed=allowedValues(field,draft);
 if(allowed&&!values.every(v=>allowed.includes(v)))return false;
 if(field.type==='Integer'&&!values.every(v=>Number.isInteger(Number(v))&&Number(v)>=0))return false;
 if(field.type==='Boolean'&&!values.every(v=>v==='Yes'||v==='No'||typeof v==='boolean'))return false;
 if(field.type==='Number + Unit'&&!values.every(v=>/^\d+(\.\d+)?\s*(mm|g|oz|kg|L|ml)$/i.test(String(v))))return false;
 return true;
}
export function validateSuggestions(draft,rows){
 if(!Array.isArray(rows))throw new Error('The enrichment response must be a list of suggestions.');
 const fields=fieldsFor(draft.category,draft.productType); const seen=new Set();
 return rows.map(r=>{
  const field=fields.find(f=>f.key===r.key);
  if(seen.has(r.key)||(!field&&!isCopyField(r.key)))throw new Error('Unexpected or duplicate suggestion: '+r.key);
  seen.add(r.key);
  if(!Number.isFinite(r.confidence)||r.confidence<0||r.confidence>1)throw new Error('Invalid confidence.');
  if(r.value!=null&&field&&!validateValue(field,r.value,draft))throw new Error('Invalid value for '+field.label);
  if(isCopyField(r.key)&&(typeof r.value!=='string'||!r.value.trim()))throw new Error('Invalid '+COPY_FIELDS[r.key]);
  if(isCopyField(r.key)&&r.contentVersion===2)validateCopy(r.key,r.value);
  const evidence=r.evidence?.trim()||'';
  const blocked=field?.policy==='SOURCE_REQUIRED'&&!evidence;
  return {...r,label:field?.label||COPY_FIELDS[r.key],policy:field?.policy||'SOURCE_PREFERRED',value:blocked?null:r.value,evidence,selected:false,edited:false};
 });
}
export function applySuggestions(draft,suggestions,now=new Date().toISOString()){
 const checked=suggestions.filter(s=>s.selected);
 if(!checked.length)throw new Error('Select at least one suggestion to approve.');
 validateSuggestions(draft,suggestions);
 const fields=fieldsFor(draft.category,draft.productType);
 const attributes={},categoryAttributes={},provenance={}; let description='';const seoCopy={};
 for(const s of checked){
  const field=fields.find(f=>f.key===s.key);
  if(s.value==null|| (field?.policy==='SOURCE_REQUIRED'&&!s.evidence?.trim()))throw new Error('Add source evidence for '+s.label+' before approving.');
  if(s.key==='description')description=s.value;
  else if(isCopyField(s.key))seoCopy[s.key]=s.value;
  else (field.category==='Global'?attributes:categoryAttributes)[s.key]=s.value;
  provenance[s.key]={policy:field?.policy||'SOURCE_PREFERRED',confidence:s.confidence,evidence:s.evidence||(s.provider==='gemini'?'AI image/title inference; reviewed by catalog operator':'Mock visual fixture; reviewed by catalog operator'),method:s.edited?'human_edited':'human_approved',approved_at:now};
 }
 return {schema_version:'catalog-enrich-v1',sku:draft.sku,title:draft.title,brand:draft.brand,category:draft.category.toLowerCase(),product_type:draft.productType,description,images:[...draft.images],price:{amount:draft.price,currency:'USD'},attributes,[draft.category.toLowerCase()]:categoryAttributes,seo:{meta_title:suggestions.some(s=>isCopyField(s.key)&&s.key!=='description')?(seoCopy.meta_title||''):draft.title,meta_description:suggestions.some(s=>isCopyField(s.key)&&s.key!=='description')?(seoCopy.meta_description||''):description.slice(0,160),slug:draft.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')},status:'approved',enrichment:{provider:suggestions.find(s=>s.provider)?.provider||'mock',approved_at:now,provenance},pending_fields:suggestions.filter(s=>!s.selected).map(s=>s.key)};
}
export function flatAttributes(p){return {...p.attributes,...p[p.category]};}
const canonical=v=>String(v).toLowerCase().replace(/women['’]?s|female/g,'woman').replace(/men['’]?s|male/g,'man').replace(/\bmen\b/g,'man').replace(/\bwomen\b/g,'woman').replace(/[^a-z0-9]+/g,' ').trim();
export function matchesProduct(product,query,filters={},useEnrichment=true){
 const attrs=useEnrichment?flatAttributes(product):{};
 const searchable=canonical([product.title,product.brand,product.category,product.product_type,...Object.values(attrs).flat()].join(' '));
 if(!canonical(query).split(' ').filter(Boolean).every(t=>searchable.split(' ').some(w=>w===t||w===t+'s'||w+'s'===t)))return false;
 return Object.entries(filters).every(([k,vs])=>!vs.length||vs.some(v=>(k==='category'?product.category:[attrs[k]].flat()).toString().toLowerCase().split(',').includes(v.toLowerCase())));
}
export const displayValue=v=>Array.isArray(v)?v.join(', '):v==null?'Insufficient information':String(v);
