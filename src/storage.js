export async function api(action,{method='GET',body,signal}={}){
 const response=await fetch(`/api/service?action=${action}`,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal});
 const data=await response.json();if(!response.ok)throw new Error(data.error||'Server request failed.');return data;
}
// Send normalized pixels, not arbitrary URLs, so the server never fetches user-selected hosts.
export async function imageForAI(src,signal){
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 const img=new Image();img.crossOrigin='anonymous';
 await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Image cannot be read for AI. Upload the image directly instead.'));img.src=src;});
 const scale=Math.min(1,1024/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 try{return canvas.toDataURL('image/jpeg',.8);}catch{throw new Error('This image host blocks AI image access. Upload the image directly instead.');}
}
