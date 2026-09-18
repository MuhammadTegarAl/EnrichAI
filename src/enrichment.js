import {dedupeSuggestionRows,validateGeneratedCopy} from './content.js';
import {api,imageForAI} from './storage.js';
import {fieldsFor,validateSuggestions} from './domain.js';
/** Provider contract: enrich(draft, {signal}) -> validated Suggestion[].
 * Future Gemini adapter should POST to a same-origin server endpoint. API keys must stay on the server.
 * The server must validate the taxonomy and source evidence again; client checks are demo checks only.
 */
export const mockProvider={
 id:'mock',
 async enrich(draft,{signal,delay=850}={}){
  await new Promise((resolve,reject)=>{const id=setTimeout(resolve,delay);signal?.addEventListener('abort',()=>{clearTimeout(id);reject(new DOMException('Cancelled','AbortError'));},{once:true});});
  const title=draft.title.toLowerCase();
  const gender=/women|female/.test(title)?'Female':/\bmen|male/.test(title)?'Male':'Unisex';
  const type=draft.productType;
  const common={product_type:type,target_gender:gender,age_group:/newborn/.test(title)?'Newborn':/infant/.test(title)?'Infant':/toddler/.test(title)?'Toddler':/kids|child/.test(title)?'Kids':'Adult',primary_color:['Blue','Pink','Green','White','Red','Grey'].find(c=>title.includes(c.toLowerCase()))||'Black',secondary_color:'White',pattern:'Solid',style_aesthetic:['Sporty'],activity:[draft.category==='Footwear'?'Running':'Lifestyle']};
  const specific=draft.category==='Footwear'?{shoe_height:'Low Top',closure_type:['Lace-up'],upper_material:['Mesh'],surface_terrain:['Road'],water_protection:null,cushioning_level:null,drop_height:null}:draft.category==='Clothing'?{fit:'Regular',neckline:'Crew Neck',sleeve_length:'Short Sleeve',primary_material:'Cotton',material_composition:null,care_instructions:null}:type==='Sunglasses'?{frame_shape:'Round',lens_type:'Tinted',accessory_dimensions:null,weight:null}:type==='Cap'?{hat_style:'Baseball Cap',brim_type:'Curved',adjustable:'Yes',material_composition:null}:type==='Belt'?{belt_buckle_type:'Pin Buckle',adjustable:'Yes',accessory_dimensions:null}:{accessory_closure:['Zipper'],strap_type:['Adjustable'],carry_style:['Backpack'],capacity:null,weight:null};
  const fields=fieldsFor(draft.category,type);
  const values={...common,...specific};
  const rows=Object.entries(values).filter(([key])=>fields.some(f=>f.key===key)).map(([key,value])=>({key,value,confidence:value==null?0:['upper_material','primary_material','secondary_color','surface_terrain'].includes(key)?.78:.97,evidence:['target_gender','age_group','activity','product_type'].includes(key)?'Demo product title: '+draft.title:'',reason:value==null?'A supplier specification or verified label is required. No value was inferred.':['upper_material','primary_material'].includes(key)?'Material appearance is a mock estimate. Confirm against a supplier source.':'Deterministic demo fixture; not live image analysis.'}));
  const details=rows.filter(r=>r.value!=null&&!['upper_material','primary_material'].includes(r.key)).map(r=>`${fields.find(f=>f.key===r.key).label}: ${Array.isArray(r.value)?r.value.join(', '):r.value}`).join('; ');
  const description=`${draft.title} is presented here as a ${draft.productType.toLowerCase()} option in the ${draft.category.toLowerCase()} collection from ${draft.brand}. This sample listing brings the product identity and its suggested catalog details together, so a shopper can compare the item with the type of product they are looking for.\n\nThe demo's suggested details are ${details}. These details describe the sample fixture used in this preview; they are not the result of live image analysis. In a reviewed listing, verified color, shape and styling information help explain how the item looks and how it relates to the rest of a wardrobe or collection.\n\nWhen comparing this item, consider the product type and the listed design details alongside the photographs and the available supplier information. Check the relevant size or dimensions before choosing a variant. Materials, care instructions and any technical performance features should come from a confirmed product label or brand specification, rather than an assumption based on appearance.\n\nUse this listing as a starting point for exploring ${draft.brand} ${draft.productType.toLowerCase()}. This is sample copy for the demo: a catalog reviewer must confirm the suggested information before publishing it. No stock availability, delivery offer or technical guarantee is implied.`;
  const compact=(text,max)=>{if(text.length<=max)return text;return text.slice(0,max+1).replace(/\s+\S*$/,'').trim();};
  const metaTitle=compact(`${draft.brand} ${draft.productType} | ${common.primary_color} ${gender==='Female'?"Women's":gender==='Male'?"Men's":'Unisex'}`,60);
  const metaDescription=compact(`Shop ${draft.brand} ${draft.productType.toLowerCase()} in ${common.primary_color.toLowerCase()}. Explore the product details and photos, compare your options and choose your next look.`,160);
  rows.unshift(...Object.entries({description,meta_title:metaTitle,meta_description:metaDescription}).map(([key,value])=>({key,value,contentVersion:2,confidence:.96,evidence:'Deterministic demo fixture; not live image analysis.',reason:'Review copy and supporting attributes together before approval.'})));
  validateGeneratedCopy(rows);
  return validateSuggestions(draft,rows);
 }
};
export const enrichmentProvider=mockProvider;
export const liveProvider={id:'gemini',async enrich(draft,{signal}={}){const images=await Promise.all(draft.images.slice(0,4).map(src=>imageForAI(src,signal)));const data=await api('enrich',{method:'POST',body:{product:draft,images},signal});return validateSuggestions(draft,dedupeSuggestionRows(data.suggestions));}};

/** Prepared transport for a future same-origin Gemini server. Not active in the demo. */
export function createHttpProvider(endpoint='/api/enrich'){
 if(!endpoint.startsWith('/')||endpoint.startsWith('//'))throw new Error('Use a same-origin endpoint.');
 return {id:'gemini',async enrich(draft,{signal}={}){
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product:draft,taxonomy:fieldsFor(draft.category,draft.productType)}),signal});
  if(!response.ok)throw new Error('Enrichment failed. Please retry.');
  const data=await response.json();
  return validateSuggestions(draft,data.suggestions);
 }};
}
