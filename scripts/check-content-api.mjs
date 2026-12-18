import test from 'node:test'
import assert from 'node:assert/strict'
import vercelHandler from '../api/content.js'
import {onRequest as cloudflareHandler} from '../functions/api/content.js'

function response(){
 return {
  headers:{},statusCode:200,
  setHeader(name,value){this.headers[name]=value},
  status(code){this.statusCode=code;return this},
  json(data){this.data=data;return this}
 }
}
const cfRequest=method=>({request:new Request('https://portfolio.example/api/content',{method})})

test('content endpoints enforce GET, published content, no-store and upstream validation',async()=>{
 const originalFetch=globalThis.fetch
 let calls=0
 try{
  globalThis.fetch=async url=>{
   calls++
   assert.match(url,/perspective=published/)
   return {ok:true,json:async()=>({result:{projects:[]}})}
  }
  let result=response()
  await vercelHandler({method:'POST'},result)
  assert.equal(result.statusCode,405)
  assert.equal(result.headers.Allow,'GET')
  assert.equal((await cloudflareHandler(cfRequest('POST'))).status,405)
  assert.equal(calls,0)

  result=response()
  await vercelHandler({method:'GET'},result)
  assert.deepEqual(result.data,{projects:[]})
  assert.equal(result.headers['Cache-Control'],'no-store')
  const cf=await cloudflareHandler(cfRequest('GET'))
  assert.equal(cf.status,200)
  assert.equal(cf.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(await cf.json(),{projects:[]})
  assert.equal(calls,2)

  globalThis.fetch=async()=>({ok:true,json:async()=>({result:null})})
  result=response()
  await vercelHandler({method:'GET'},result)
  assert.equal(result.statusCode,503)
  assert.equal((await cloudflareHandler(cfRequest('GET'))).status,503)
 }finally{globalThis.fetch=originalFetch}
})
