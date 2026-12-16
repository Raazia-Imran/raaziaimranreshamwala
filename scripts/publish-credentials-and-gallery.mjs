import {readFile} from 'node:fs/promises'

const origin = 'https://b6pvf5uh.api.sanity.io/v2025-02-19/'
const token = process.env.SANITY_AUTH_TOKEN
if (!token) throw new Error('Missing Sanity content token')
const readJSON = async path => JSON.parse(await readFile(path,'utf8'))

async function request(path, options = {}) {
 const response = await fetch(origin + path, {...options, headers:{Authorization:'Bearer '+token, ...options.headers}})
 if (!response.ok) throw new Error('Sanity '+path.split('?')[0]+' returned '+response.status)
 return response.json()
}
const updateId = 'portfolio-gallery-credentials-20261216'
const albums = await readJSON('studio-src/albums.json')
const credentials = await readJSON('studio-src/credentials.json')
const query = '*[_type in ["galleryAlbum","portfolioCredential"] || _id == "' + updateId + '"]{_id,_rev,photos,description,hidden}'
const {result} = await request('data/query/production?perspective=raw&query='+encodeURIComponent(query))
if (result.some(d=>d._id===updateId)) process.exit(0)

async function upload(photo) {
 if (!/^[-a-z0-9]+\.webp$/.test(photo.filename)) throw new Error('Unexpected gallery filename')
 const {document} = await request('assets/images/production?filename='+photo.filename,{
  method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile('studio-src/album-photos/'+photo.filename)
 })
 return {_key:photo._key,_type:'image',caption:photo.caption,altText:photo.altText,asset:{_type:'reference',_ref:document._id}}
}

const mutations = []
const existing = new Set(result.map(d=>d._id))
for (const credential of credentials) {
 if (!existing.has(credential._id) && !existing.has('drafts.'+credential._id)) mutations.push({createIfNotExists:credential})
}
for (const album of albums) {
 const found = result.filter(d=>[album._id,'drafts.'+album._id].includes(d._id))
 for (const document of found) {
  if(album.hidden){
   mutations.push({patch:{id:document._id,ifRevisionID:document._rev,set:{hidden:true}}})
   continue
  }
  const desired = new Map(album.photos.map(photo=>[photo._key,photo]))
  const current = (document.photos||[]).filter(photo=>!(album._id==='album-codesphere-3'&&photo._key==='photo-0-26'))
  const keys = new Set(current.map(photo=>photo._key))
  const photos = current.map(photo=>{
   const update = desired.get(photo._key)
   return update ? {...photo,caption:update.caption,altText:update.altText} : photo
  })
  for (const photo of album.photos) if (!keys.has(photo._key)) photos.push(await upload(photo))
  mutations.push({patch:{id:document._id,ifRevisionID:document._rev,set:{description:album.description,photos}}})
 }
}
mutations.push({createIfNotExists:{_id:updateId,_type:'portfolioMigration'}})
await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})
console.log('Published '+credentials.length+' credential records and updated the gallery albums.')
