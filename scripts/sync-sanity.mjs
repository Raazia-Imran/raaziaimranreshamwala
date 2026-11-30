import fs from 'node:fs/promises'

const token=process.env.SANITY_AUTH_TOKEN
if(!token) throw new Error('Add SANITY_AUTH_TOKEN as a GitHub Actions repository secret.')

const origin='https://b6pvf5uh.api.sanity.io/v2025-02-19'
const headers={Authorization:'Bearer '+token}

async function uploadImage(path){
 const content=await fs.readFile(path)
 const contentType=path.toLowerCase().endsWith('.png')?'image/png':'image/webp'
 const response=await fetch(origin+'/assets/images/production',{
  method:'POST',
  headers:{...headers,'Content-Type':contentType},
  body:content
 })
 if(!response.ok) throw new Error('Sanity image upload failed ('+response.status+'): '+path)
 const result=await response.json()
 const id=result.document?._id||result._id
 if(!id) throw new Error('Sanity did not return an asset ID for '+path)
 return {_type:'image',asset:{_type:'reference',_ref:id}}
}

const seed=JSON.parse(await fs.readFile('studio-src/seed.json','utf8'))
const ids=seed.map(doc=>JSON.stringify(doc._id)).join(',')
const query='*[_id in ['+ids+']]._id'
const lookup=await fetch(origin+'/data/query/production?query='+encodeURIComponent(query),{headers})
if(!lookup.ok) throw new Error('Could not check existing Sanity documents ('+lookup.status+').')
const existing=(await lookup.json()).result||[]
const existingSet=new Set(existing)
const missing=seed.filter(doc=>!existingSet.has(doc._id))

if(!missing.length){
 console.log('All starter documents already exist. No assets or documents were created.')
 process.exit(0)
}

for(const doc of missing){
 if(doc.cover?.startsWith('/assets/')){
  doc.image=await uploadImage('.'+doc.cover)
  delete doc.cover
 }
 if(doc._id==='portfolioSettings'){
  doc.heroImage=await uploadImage('assets/raazia-studio.webp')
  doc.aboutImage=await uploadImage('assets/raazia-photo.webp')
  doc.shareImage=await uploadImage('assets/social-preview-v3.png')
 }
}

const response=await fetch(origin+'/data/mutate/production',{
 method:'POST',
 headers:{...headers,'Content-Type':'application/json'},
 body:JSON.stringify({mutations:missing.map(doc=>({createIfNotExists:doc}))})
})
if(!response.ok) throw new Error('Sanity document import failed ('+response.status+').')
console.log('Imported '+missing.length+' missing starter documents. Existing content was left untouched.')
