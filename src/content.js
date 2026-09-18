export const COPY_FIELDS={description:'Product Description',meta_title:'SEO Meta Title',meta_description:'SEO Meta Description'};
export const isCopyField=key=>Object.hasOwn(COPY_FIELDS,key);
export function normalizeSuggestionKey(key){
 const normalized=String(key??'').trim().toLowerCase().replace(/^seo[\s_-]+/,'').replace(/[\s-]+/g,'_');
 return normalized==='title'||normalized==='meta_title'?'meta_title':normalized==='seo_description'||normalized==='meta_description'?'meta_description':normalized;
}
export function dedupeSuggestionRows(rows){
 const unique=new Map();
 for(const source of Array.isArray(rows)?rows:[]){
  if(!source||typeof source.key!=='string')continue;
  const row={...source,key:normalizeSuggestionKey(source.key)};
  const existing=unique.get(row.key);
  if(!existing){unique.set(row.key,row);continue;}
  if(isCopyField(row.key)){
   const score=candidate=>{
    const value=typeof candidate.value==='string'?candidate.value.trim():'';
    try{validateCopy(row.key,value);return 10_000+value.length;}catch{return value.length;}
   };
   if(score(row)>score(existing))unique.set(row.key,row);
  } else if(Number(row.confidence)>Number(existing.confidence))unique.set(row.key,row);
 }
 return [...unique.values()];
}
export const characterCount=value=>[...String(value??'').trim()].length;
export function validateCopy(key,value){
 if(typeof value!=='string'||!value.trim())throw new Error(`${COPY_FIELDS[key]} is required.`);
 const n=characterCount(value);
 if(key==='description'&&n<800)throw new Error('Product description must contain at least 800 characters. Add supported product details before approving.');
 if(key==='meta_title'&&n>60)throw new Error('SEO meta title must be 60 characters or fewer.');
 if(key==='meta_description'&&n>160)throw new Error('SEO meta description must be 160 characters or fewer.');
}
export function validateGeneratedCopy(rows){
 for(const key of Object.keys(COPY_FIELDS))validateCopy(key,rows.find(r=>r.key===key)?.value);
 const description=rows.find(r=>r.key==='description').value.trim().toLowerCase();
 const meta=rows.find(r=>r.key==='meta_description').value.trim().toLowerCase();
 if(description.includes(meta))throw new Error('SEO meta description must be written separately, not copied from the product description.');
 return rows;
}
