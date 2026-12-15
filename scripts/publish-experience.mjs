// Only initialize the new singleton. Never replace editorial changes.
import {readFile} from 'node:fs/promises'
const origin='https://b6pvf5uh.api.sanity.io/v2025-02-19/'
const token=process.env.SANITY_AUTH_TOKEN
if(!token) throw Error('Missing Sanity content token')
async function request(path,body,type){
 const res=await fetch(origin+path,{headers:{Authorization:'Bearer '+token,...(type?{'Content-Type':type}:{})},method:body?'POST':'GET',body})
 if(!res.ok)throw Error('Sanity '+path.split('?')[0]+' returned '+res.status)
 return res.json()
}
const id='portfolioExperience'
const query='*[_id in ["portfolioExperience","drafts.portfolioExperience"] || _type=="portfolioProject"]._id'
const {result}=await request('data/query/production?perspective=raw&query='+encodeURIComponent(query))
if(result.includes(id)||result.includes('drafts.'+id))process.exit(0)
const doc={_id:id,_type:id,...JSON.parse(await readFile('studio-src/experience.json'))}
doc.featured=doc.featured.filter(x=>result.includes(x._ref))
if(!doc.featured.length)throw Error('No featured projects found')
async function asset(name,image=false){
 const {document}=await request('assets/'+(image?'images':'files')+'/production?filename='+name.split('/').pop(),await readFile('assets/'+name),image?'image/webp':'application/pdf')
 return {_type:image?'image':'file',asset:{_type:'reference',_ref:document._id}}
}
doc.engineering.cv=await asset('cv/Raazia-Engineering.pdf')
doc.research.cv=await asset('cv/Raazia-Research.pdf')
doc.mitacs=await asset('cv/Raazia-Mitacs.pdf')
doc.portrait=await asset('raazia-research.webp',true)
await request('data/mutate/production',JSON.stringify({mutations:[{createIfNotExists:doc}]}),'application/json')
