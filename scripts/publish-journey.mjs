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
const credentials = JSON.parse(await readFile('studio-src/credentials.json', 'utf8'))
const certificatesPage = {_id:'page-certifications',_type:'portfolioPage',title:'Certifications page',heading:'Certifications',description:'Professional programs, courses, and recognition from competitions and events.'}
const documents = [heading, certificatesPage, ...journey, ...credentials]
const query = '*[_type in ["journeyMilestone","galleryAlbum","portfolioCredential"] || _id in ["page-journey", "drafts.page-journey","portfolio-journey-experience-20261216","portfolio-certificate-files-20261216","page-certifications","drafts.page-certifications","portfolio-work-documents-20261216","portfolio-certificate-attachments-second-20261216"] || _id == "portfolio-project-covers-work-fix-v2-20261217" || _id == "portfolio-contact-email-20261217" || _id == "portfolio-web3forms-20261217" || _id == "portfolio-web3forms-correct-key-20261217"]._id'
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
const receipt = 'portfolio-journey-experience-20261216'
if (missing(receipt)) {
 for (const id of ['journey-nc4scm', 'journey-wisp-dc']) {
  const {summary} = journey.find(item => item._id === id)
  if (exists.has(id)) mutations.push({patch:{id,set:{summary}}})
 }
 mutations.push({createIfNotExists:{_id:receipt,_type:'portfolioPublicationReceipt'}})
}
const filesReceipt = 'portfolio-certificate-files-20261216'
if (missing(filesReceipt)) {
 for (const credential of credentials) {
  if (!exists.has(credential._id)) continue
  const defaults = {}
  if (credential.sourceFile) defaults.sourceFile = credential.sourceFile
  if (credential.skills?.length) defaults.skills = credential.skills
  if (!Object.keys(defaults).length) continue
  mutations.push({patch:{id:credential._id,setIfMissing:defaults}})
 }
 mutations.push({createIfNotExists:{_id:filesReceipt,_type:'portfolioPublicationReceipt'}})
}
const workReceipt = 'portfolio-work-documents-20261216'
if (missing(workReceipt)) {
 const updated = journey.find(item => item._id === 'journey-wisp-dc')
 const {title,category,summary,description,links} = updated
 if(exists.has(updated._id)) mutations.push({patch:{id:updated._id,set:{title,category,summary,description,links}}})
 for(const document of credentials.filter(item=>item.journey)){
  if(exists.has(document._id)) mutations.push({patch:{id:document._id,set:{group:document.group,sourceFile:document.sourceFile,journey:document.journey}}})
 }
 mutations.push({createIfNotExists:{_id:workReceipt,_type:'portfolioPublicationReceipt'}})
}
if (missing('portfolio-certificate-attachments-second-20261216')) {
 for (const id of ["credential-google-soft-skills-program","credential-css","credential-code-in-place-2026","credential-cs50-puzzle-day-2026"]) {
  const {sourceFile,credentialId,url} = credentials.find(item=>item._id===id)
  const fields = {sourceFile}
  if(credentialId) fields.credentialId=credentialId
  if(url) fields.url=url
  if(exists.has(id)) mutations.push({patch:{id,set:fields}})
 }
 mutations.push({createIfNotExists:{_id:'portfolio-certificate-attachments-second-20261216',_type:'portfolioPublicationReceipt'}})
}
if (missing('portfolio-project-covers-work-fix-v2-20261217')) {
 for(const id of ['credential-rsi-w26','credential-rsi-recommendation','credential-bluenet-internship']){
  const desired=credentials.find(item=>item._id===id)
  const {_id,_type,...fields}=desired
  mutations.push({patch:{id,set:fields}})
 }
 for(const id of ['journey-wisp-dc','journey-rsi']){
  const desired=journey.find(item=>item._id===id)
  mutations.push({patch:{id,set:{links:desired.links}}})
 }
 mutations.push({createIfNotExists:{_id:'portfolio-project-covers-work-fix-v2-20261217',_type:'portfolioPublicationReceipt'}})
}
if(missing('portfolio-contact-email-20261217')){
 mutations.push({patch:{id:'portfolioSettings',set:{email:'raaziaimran2024@gmail.com',contactService:'formsubmit'},unset:['web3formsKey']}})
 mutations.push({createIfNotExists:{_id:'portfolio-contact-email-20261217',_type:'portfolioPublicationReceipt'}})
}
if(missing('portfolio-web3forms-20261217')){
 mutations.push({patch:{id:'portfolioSettings',set:{email:'raaziaimran2024@gmail.com',contactService:'web3forms',web3formsKey:'e68b1487-df22-4b05-912d-e4969f078386'}}})
 mutations.push({createIfNotExists:{_id:'portfolio-web3forms-20261217',_type:'portfolioPublicationReceipt'}})
}
if(missing('portfolio-web3forms-correct-key-20261217')){
 mutations.push({patch:{id:'portfolioSettings',set:{contactService:'web3forms',web3formsKey:'e68b1487-df22-4b05-912d-e4969f078386',email:'raaziaimran2024@gmail.com'}}})
 mutations.push({createIfNotExists:{_id:'portfolio-web3forms-correct-key-20261217',_type:'portfolioPublicationReceipt'}})
}
if (mutations.length) {
 await request('data/mutate/production', {
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})
 })
}
console.log('Created ' + mutations.length + ' missing Journey and Gallery documents.')

const coversReceipt = 'portfolio-project-images-20261217'
const coverPublished = await request('data/query/production?query=' + encodeURIComponent('*[_id=="'+coversReceipt+'"][0]._id'))
if (!coverPublished.result) {
 const covers = JSON.parse(await readFile('studio-src/project-covers.json','utf8'))
 const existingProjects = await request('data/query/production?query=' + encodeURIComponent('*[_type=="portfolioProject"]{_id,_rev,image}'))
 const images = [{patch:{id:'project-data-center-cooling-and-energy-efficiency-lab',set:{live:'https://greendatacenter.vercel.app/'}}}]
 for(const project of existingProjects.result) {
  const filename=covers[project._id]
  if(!filename || project.image?.asset?._ref) continue
  if(!/^assets\/[a-z0-9/._-]+$/.test(filename)) throw new Error('Unexpected cover path')
  const {document}=await request('assets/images/production?filename='+filename.split('/').pop(),{
   method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile(filename)
  })
  images.push({patch:{id:project._id,ifRevisionID:project._rev,set:{image:{_type:'image',asset:{_type:'reference',_ref:document._id}}}}})
 }
 images.push({createIfNotExists:{_id:coversReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:images})})
 console.log('Published '+(images.length-1)+' editable project images.')
}

const customReceipt='portfolio-user-covers-20261217'
const customPublished=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+customReceipt+'"][0]._id'))
if(!customPublished.result){
 const covers=["project-beat-safe","project-neighbourly","project-ned-software-engineering-study-library","project-rs-international-studio-x","project-bluenet","project-clinixtech","project-problem-solving-bootcamp-1-0","project-codesphere-2-0","project-cansat-explorer","project-samajh","project-obe-tracex","project-dental-object-detection","project-ai-generated-code","project-hosh-integrity"]
 const result=await request('data/query/production?query='+encodeURIComponent('*[_id in $ids]{_id,_rev}')+'&$ids='+encodeURIComponent(JSON.stringify(covers)))
 const mutations=[]
 for(const project of result.result){
  const filename='assets/custom-covers/'+project._id+'.webp'
  const {document}=await request('assets/images/production?filename='+project._id+'.webp',{method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile(filename)})
  mutations.push({patch:{id:project._id,ifRevisionID:project._rev,set:{image:{_type:'image',asset:{_type:'reference',_ref:document._id}}}}})
 }
 if(mutations.length!==covers.length)throw new Error('Missing project records, refusing partial update')
 mutations.push({createIfNotExists:{_id:customReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})
}

const orbitReceipt='portfolio-user-orbit-cover-20261217'
const orbitFound=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+orbitReceipt+'"][0]._id'))
if(!orbitFound.result){
 const {document}=await request('assets/images/production?filename=orbit-logo.webp',{method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile('assets/custom-covers/project-o-r-b-i-t.webp')})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:[{patch:{id:'project-o-r-b-i-t',set:{image:{_type:'image',asset:{_type:'reference',_ref:document._id}}}}},{createIfNotExists:{_id:orbitReceipt,_type:'portfolioPublicationReceipt'}}]})})
}

const removalReceipt='portfolio-project-pruning-20261217'
const wasPruned=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+removalReceipt+'"][0]._id'))
if(!wasPruned.result){
 const ids=["project-bijli-gayi","project-monsoon-listener","project-bol-ai","project-sharing-gpus-for-inference","project-utility-bill-decoder","project-devassist","project-qr-vehicle-contact","project-armv9-huffman-compression","project-stock-portfolio-tracker","project-profile-app","project-fruityfizz","project-eduford","project-c-practice-journal","project-javascript-practice-journal","project-mlfq-scheduler"]
 const references=await request('data/query/production?perspective=raw&query='+encodeURIComponent('*[_type=="portfolioExperience"]{_id,_rev,collections}'))
 const mutations=[]
 for(const entry of references.result){
  if(entry.collections)mutations.push({patch:{id:entry._id,ifRevisionID:entry._rev,set:{collections:entry.collections.map(group=>({...group,projects:(group.projects||[]).filter(item=>!ids.includes(item._ref))}))}}})
 }
 for(const id of ids){mutations.push({delete:{id:'drafts.'+id}});mutations.push({delete:{id}})}
 mutations.push({patch:{id:'project-wisp-dc',set:{title:"WISP-DC: GPU Workload and Sustainability Analysis"}}})
 mutations.push({patch:{id:'journey-wisp-dc',set:{'links[_key=="wisp"].url':'/projects/?project='+encodeURIComponent("WISP-DC: GPU Workload and Sustainability Analysis")}}})
 mutations.push({createIfNotExists:{_id:removalReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})
}

const gamesReceipt='portfolio-game-report-artwork-20261217'
const gamesFound=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+gamesReceipt+'"][0]._id'))
if(!gamesFound.result){
 const ids=["super-mario-bros","flappy-bird","minesweeper","tetris","hangman","space-invaders"]
 const changes=[]
 for(const id of ids){
  const {document}=await request('assets/images/production?filename='+id+'.webp',{method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile('assets/game-report/'+id+'.webp')})
  changes.push({patch:{id:'project-'+id,set:{image:{_type:'image',asset:{_type:'reference',_ref:document._id}}}}})
 }
 changes.push({createIfNotExists:{_id:gamesReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:changes})})
}

const kitabiReceipt='portfolio-kitabibuddy-logo-20261217'
const kitabiFound=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+kitabiReceipt+'"][0]._id'))
if(!kitabiFound.result){
 const {document}=await request('assets/images/production?filename=kitabibuddy-logo.webp',{method:'POST',headers:{'Content-Type':'image/webp'},body:await readFile('assets/custom-covers/kitabibuddy-logo.webp')})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:[{patch:{id:'project-kitabibuddy',set:{image:{_type:'image',asset:{_type:'reference',_ref:document._id}}}}},{createIfNotExists:{_id:kitabiReceipt,_type:'portfolioPublicationReceipt'}}]})})
}

const roleMetadataReceipt='journey-role-details-20261217'
const roleMetadataDone=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+roleMetadataReceipt+'"][0]._id'))
if(!roleMetadataDone.result){
 const seed={"journey-ned-community":{"workType":"Volunteer","isCurrent":true},"journey-bluenet":{"workType":"Internship","startDate":"2025-12-12","endDate":"2026-01-12","isCurrent":false},"journey-rsi":{"workType":"Internship"},"journey-nc4scm":{"workType":"Part-time","isCurrent":true},"journey-wisp-dc":{"workType":"Part-time","isCurrent":true},"journey-fatima-ai":{"workType":"Research fellowship","isCurrent":true}}
 const current=await request('data/query/production?perspective=raw&query='+encodeURIComponent('*[_id in $ids]{_id,_rev}')+'&$ids='+encodeURIComponent(JSON.stringify(Object.keys(seed))))
 const mutations=current.result.map(item=>({patch:{id:item._id,ifRevisionID:item._rev,setIfMissing:seed[item._id]}}))
 mutations.push({createIfNotExists:{_id:roleMetadataReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})
}

const groupReceipt='journey-color-categories-20261217'
const groupDone=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+groupReceipt+'"][0]._id'))
if(!groupDone.result){
 const groups={"journey-ned":"Education","journey-icpc":"Awards","journey-ned-community":"Leadership","journey-codesphere":"Awards","journey-bluenet":"Experience","journey-rsi":"Experience","journey-nc4scm":"Experience","journey-springer":"Research","journey-wisp-dc":"Experience","journey-iconics":"Research","journey-fatima-ai":"Experience","journey-ef-hult-prize":"Leadership"}
 const current=await request('data/query/production?perspective=raw&query='+encodeURIComponent('*[_id in $ids]{_id,_rev}')+'&$ids='+encodeURIComponent(JSON.stringify(Object.keys(groups))))
 const mutations=current.result.map(item=>({patch:{id:item._id,ifRevisionID:item._rev,setIfMissing:{journeyGroup:groups[item._id]}}}))
 mutations.push({createIfNotExists:{_id:groupReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})
}
