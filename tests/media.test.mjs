import test from 'node:test';
import assert from 'node:assert/strict';
import {imageUrlsFromJson,loadImageJson,parseImageUrls} from '../src/media.js';

test('multiple URL input accepts one direct image URL per line',()=>{
 assert.deepEqual(parseImageUrls('https://example.com/a.jpg\nhttp://example.com/b.jpg'),[
  'https://example.com/a.jpg','https://example.com/b.jpg'
 ]);
 assert.throws(()=>parseImageUrls(''),/1–8/);
});

test('JD Sports-style JSON set extracts and secures item image URLs',()=>{
 const payload={name:'jd_product_is',items:[
  {type:'img',src:'http://images.jdsports.id/i/jpl/jd_product_a'},
  {type:'img',src:'http://images.jdsports.id/i/jpl/jd_product_b'}
 ]};
 assert.deepEqual(imageUrlsFromJson(payload),[
  'https://images.jdsports.id/i/jpl/jd_product_a','https://images.jdsports.id/i/jpl/jd_product_b'
 ]);
});

test('JSON set loader accepts exactly one endpoint and limits results to eight',async()=>{
 let requested='';
 const urls=await loadImageJson('https://images.example.com/product.json',async(url)=>{
  requested=url;return Response.json({images:Array.from({length:10},(_,i)=>({url:`https://images.example.com/${i}.jpg`}))});
 });
 assert.equal(requested,'https://images.example.com/product.json');
 assert.equal(urls.length,8);
});
