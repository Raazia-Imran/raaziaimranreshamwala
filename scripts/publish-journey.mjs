import {readFile} from 'node:fs/promises'

const token = process.env.SANITY_AUTH_TOKEN
const origin = 'https://b6pvf5uh.api.sanity.io/v2025-02-19/'
if (!token) throw new Error('Missing Sanity content token')

async function request(path, options = {}) {
 const response = await fetch(origin + path, {
  ...options,
  headers:{Authorization:'Bearer ' + token, ...options.headers}
 })
 if (!response.ok) throw new Error('Sanity ' + path.split('?')[0] + ' returned ' + response.status)
 return response.json()
}
const journey = JSON.parse(await readFile('studio-src/journey.json', 'utf8'))
const heading = {
 _id:'page-journey', _type:'portfolioPage', title:'Journey page', heading:'Journey',
 description:'Milestones in software engineering and research, starting at NED in 2024.'
}
const documents = [heading, ...journey]
const query = '*[_type in ["journeyMilestone","galleryAlbum"] || _id in ["page-journey", "drafts.page-journey"]]._id'
const {result} = await request('data/query/production?perspective=raw&query=' + encodeURIComponent(query))
const exists = new Set(result)
const missing = id => !exists.has(id) && !exists.has('drafts.' + id)

let albums = []
try {
 albums = JSON.parse(await readFile('studio-src/albums.json', 'utf8'))
} catch (error) {
 if (error.code !== 'ENOENT') throw error
}

async function upload(photo) {
 if(!/^[-a-z0-9]+\.webp$/.test(photo.filename))throw new Error('Unexpected gallery filename')
 const {document} = await request('assets/images/production?filename=' + photo.filename, {
  method:'POST',
  headers:{'Content-Type':'image/webp'},
  body:await readFile('studio-src/album-photos/' + photo.filename)
 })
 return {
  _key:photo._key, _type:'image', altText:photo.altText, caption:photo.caption,
  asset:{_type:'reference',_ref:document._id}
 }
}
for (const album of albums.filter(album => missing(album._id))) {
 const photos = []
 for (const photo of album.photos) photos.push(await upload(photo))
 documents.push({...album,photos})
}
const mutations = documents.filter(doc => missing(doc._id)).map(doc => ({createIfNotExists:doc}))
if (mutations.length) {
 await request('data/mutate/production', {
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})
 })
}
console.log('Created ' + mutations.length + ' missing Journey and Gallery documents.')
