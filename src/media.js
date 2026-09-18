const asHttps=value=>{
 const url=new URL(String(value).trim());
 if(!['http:','https:'].includes(url.protocol))throw new Error('Only http(s) URLs are supported.');
 if(url.protocol==='http:')url.protocol='https:';
 return url.href;
};

export function parseImageUrls(value){
 const urls=String(value).split(/\r?\n/).map(v=>v.trim()).filter(Boolean).map(asHttps);
 if(!urls.length||urls.length>8)throw new Error('Enter 1–8 image URLs, one URL per line.');
 return [...new Set(urls)];
}

export function imageUrlsFromJson(payload){
 const collection=Array.isArray(payload)?payload:Array.isArray(payload?.items)?payload.items:Array.isArray(payload?.images)?payload.images:null;
 if(!collection)throw new Error('The JSON response must contain an items or images array.');
 const urls=collection.map(item=>typeof item==='string'?item:item?.src||item?.url||item?.imageUrl).filter(Boolean).map(asHttps);
 const unique=[...new Set(urls)];
 if(!unique.length)throw new Error('No image URLs were found in the JSON response.');
 return unique.slice(0,8);
}

export async function loadImageJson(endpoint,fetcher=fetch){
 const url=asHttps(endpoint);
 const response=await fetcher(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error(`Image JSON could not be loaded (HTTP ${response.status}).`);
 let payload;try{payload=await response.json();}catch{throw new Error('The URL did not return valid JSON.');}
 return imageUrlsFromJson(payload);
}
