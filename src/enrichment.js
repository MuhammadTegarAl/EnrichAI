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
  rows.unshift({key:'description',value:draft.category==='Footwear'?`${draft.title} features a streamlined low-top silhouette, a lace-up closure, and a versatile black colorway for your everyday rotation.`:`${draft.title} brings a clean silhouette and versatile styling to an everyday wardrobe. Review the suggested details against the supplied product information.`,confidence:.96,evidence:'Mock description based on title and demo fixture.',reason:'Editable draft. No technical performance claims are inferred.'});
  return validateSuggestions(draft,rows);
 }
};
export const enrichmentProvider=mockProvider;
export const liveProvider={id:'gemini',async enrich(draft,{signal}={}){const images=await Promise.all(draft.images.slice(0,4).map(src=>imageForAI(src,signal)));const data=await api('enrich',{method:'POST',body:{product:draft,images},signal});return validateSuggestions(draft,data.suggestions);}};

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
