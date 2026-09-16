const names=['Pegasus 41','Supernova Rise 2','Fresh Foam X 1080v13','Infinite Elite 2','Vomero 18','Novablast 5','FuelCell Rebel v4','Adizero Boston 12'];
const brands=['Nike','Adidas','New Balance','Under Armour','Nike','ASICS','New Balance','Adidas'];
const original=names.map((name,i)=>({sku:i===0?'NIKE-PEGASUS-41-BLK':'DEMO-'+i,title:name,brand:brands[i],category:'footwear',product_type:'Running Shoes',description:"Men's Road Running Shoes",images:[`/assets/asset-${7+i}.webp`],price:{amount:[140,130,165,160,155,150,140,160][i],currency:'USD'},attributes:{target_gender:'Male',age_group:'Adult',primary_color:'Black',activity:['Running'],style_aesthetic:[i%2?'Performance':'Sporty'],primary_material:i%3===0?'Textile':'Mesh'},footwear:{shoe_height:'Low Top',upper_material:[i%3===0?'Textile':'Mesh'],surface_terrain:[i===3?'Trail':'Road']},status:'approved'}));

export const AGE_GROUPS=['Newborn','Infant','Toddler','Kids','Adult'];
export const GENDERS=['Male','Female','Unisex'];
const colors=['Blue','Pink','Green'];
const footwear=['Slip-ons','Slip-ons','Sandals','Sneakers','Sneakers'];
const clothing=['Bodysuit','Pajamas','T-Shirt','Hoodie','Shirt'];
const accessories=['Beanie','Beanie','Bucket Hat','Backpack','Tote Bag'];
const families={footwear,clothing,accessories};
const additions=Object.entries(families).flatMap(([category,types])=>AGE_GROUPS.flatMap((age,ai)=>GENDERS.map((gender,gi)=>{
 const type=types[ai],color=colors[gi],sku=`SEED-${category}-${age}-${gender}`.toUpperCase();
 const title=`${age} ${gender} ${color} ${type}`;
 const specific=category==='footwear'?{footwear_type:type,shoe_height:'Low Top',closure_type:[ai===3?'Lace-up':'Slip-on'],upper_material:['Textile'],surface_terrain:['Lifestyle']}:category==='clothing'?{clothing_type:type,fit:'Regular',sleeve_length:ai===2?'Short Sleeve':'Long Sleeve',primary_material:'Cotton'}:ai<3?{accessory_type:type,hat_style:type,brim_type:type==='Beanie'?'No Brim':'Wide'}:{accessory_type:type,carry_style:[ai===3?'Backpack':'Shoulder'],accessory_closure:[ai===3?'Zipper':'Open']};
 return {sku,title,brand:'Everyday Studio',category,product_type:type,description:`${color} ${type.toLowerCase()} from the ${age.toLowerCase()} everyday collection. Fictional demo product.`,images:[`/seeds/${category}-${ai}-${gi}.svg`],price:{amount:18+ai*8+gi*3+(category==='footwear'?12:0),currency:'USD'},attributes:{product_type:type,target_gender:gender,age_group:age,primary_color:color,pattern:'Solid',primary_material:'Cotton',activity:['Lifestyle'],style_aesthetic:['Casual']},[category]:specific,status:'approved',seed:true};
})));
export const catalog=[...original,...additions];
export function draftFromProduct(p){return {sku:p.sku,title:p.title,brand:p.brand,category:p.category[0].toUpperCase()+p.category.slice(1),productType:p.product_type,images:[...p.images],price:p.price.amount,sourceNote:`Fictional demo supplier record: ${JSON.stringify({...p.attributes,...p[p.category]})}`};}
export function storefrontCatalog(draft,approved,records={},base=catalog){
 const products=new Map(base.map(p=>[p.sku,p]));
 for(const record of Object.values(records)){const d=record.draft;products.set(d.sku,record.approved||{sku:d.sku,title:d.title,brand:d.brand,category:d.category.toLowerCase(),product_type:d.productType,description:'Awaiting approval',images:d.images,price:{amount:d.price,currency:'USD'},attributes:{},[d.category.toLowerCase()]:{}});}
 products.set(draft.sku,{sku:draft.sku,title:draft.title,brand:draft.brand,category:draft.category.toLowerCase(),product_type:draft.productType,description:'Awaiting approval',images:draft.images,price:{amount:draft.price,currency:'USD'},attributes:{},[draft.category.toLowerCase()]:{},...(approved||{})});
 return [...products.values()];
}
