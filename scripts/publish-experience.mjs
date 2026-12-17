import {readFile} from 'node:fs/promises'

const origin = 'https://b6pvf5uh.api.sanity.io/v2025-02-19/'
const token = process.env.SANITY_AUTH_TOKEN
if (!token) throw new Error('Missing Sanity content token')

async function request(path, body, type) {
 const res = await fetch(origin + path, {
  headers:{Authorization:'Bearer '+token, ...(type ? {'Content-Type':type} : {})},
  method:body ? 'POST' : 'GET', body
 })
 if (!res.ok) throw new Error('Sanity ' + path.split('?')[0] + ' returned ' + res.status)
 return res.json()
}
const id = 'portfolioExperience'
const defaults = JSON.parse(await readFile('studio-src/experience.json', 'utf8'))
const query = `{
 "experiences": *[_id in ["portfolioExperience","drafts.portfolioExperience"]]{_id,_rev,engineering,research},
 "projectIds": *[_type=="portfolioProject" && !(_id in path("drafts.**"))]._id
}`
const {result} = await request('data/query/production?perspective=raw&query=' + encodeURIComponent(query))
const missing = defaults.collections.flatMap(group => group.projects.filter(project => !result.projectIds.includes(project._ref)))
if (missing.length) throw new Error('Missing published projects ' + missing.map(project => project._ref).join(', '))

const mutations = []
for (const document of result.experiences) {
 const set = {}
 const previous = {
  engineering:'I build web apps and the tools people use to keep them running, from a textile marketplace to research websites at NED.',
  research:'I study how AI tools affect developers, where dental X-ray models miss findings, and which GPUs suit different workloads.'
 }
 for (const role of ['engineering','research']) {
  if (document[role]?.summary === previous[role] || (role==='research' && document[role]?.summary === "My research interests lie in applied AI and machine learning, with a focus on healthcare AI, medical image analysis, responsible AI, software security, developer productivity, and sustainable computing. My work includes analysing AI-generated code, studying dental findings in panoramic X-rays, and evaluating GPU workloads using MLPerf data.") || (role==='engineering' && document[role]?.summary === "I build full-stack marketplaces, Supabase-backed learning tools, and Sanity-powered websites for clients and research teams.") || (role==='research' && document[role]?.summary === 'My applied AI research covers the security and productivity of AI-assisted coding, dental X-ray detection for ICONICS, and GPU workload analysis using MLPerf data.')) set[role + '.summary'] = defaults[role].summary
 }
 mutations.push({patch:{
  id:document._id,
  ifRevisionID:document._rev,
  setIfMissing:{
   collections:defaults.collections,
   ribbonItems:defaults.ribbonItems,
   stackHeading:defaults.stackHeading,
   stackGroups:defaults.stackGroups
  },
  ...(Object.keys(set).length ? {set} : {}),
  unset:['showAlternate','alternate','mitacs','portrait','featured']
 }})
}
async function cv(name) {
 const {document} = await request('assets/files/production?filename=' + name, await readFile('assets/cv/' + name), 'application/pdf')
 return {_type:'file',asset:{_type:'reference',_ref:document._id}}
}
if (!mutations.length) {
 defaults.engineering.cv = await cv('Raazia-Engineering.pdf')
 defaults.research.cv = await cv('Raazia-Research.pdf')
 mutations.push({createIfNotExists:{_id:id,_type:id,...defaults}})
}
await request('data/mutate/production', JSON.stringify({mutations}), 'application/json')
console.log('Portfolio collections and tech stack are available in Sanity.')

const tagsReceipt='portfolio-tech-associations-20261217'
const checked=await request('data/query/production?query='+encodeURIComponent('*[_id=="'+tagsReceipt+'"][0]._id'))
if(!checked.result){
 const additions={"project-kitabibuddy":["React Native","Expo"],"project-samajh":["HTML","CSS"],"project-obe-tracex":["HTML","CSS"],"project-bluenet":["React","TypeScript","Supabase"],"project-imran-autos":["Next.js","CSS"],"project-gcgc-2027":["Next.js","Sanity"],"project-evacrate":["HTML","CSS","JavaScript"],"project-data-center-cooling-and-energy-efficiency-lab":["React","TypeScript"]}
 const all=await request('data/query/production?perspective=raw&query='+encodeURIComponent('*[_type=="portfolioProject" && _id in $ids]{_id,_rev,technologies}')+'&$ids='+encodeURIComponent(JSON.stringify(Object.keys(additions))))
 const mutations=all.result.map(item=>({patch:{id:item._id,ifRevisionID:item._rev,set:{technologies:[...new Set([...(item.technologies||[]),...additions[item._id]])]}}}))
 const roles=await request('data/query/production?perspective=raw&query='+encodeURIComponent('*[_id in ["portfolioExperience","drafts.portfolioExperience"]]{_id,_rev,stackGroups}'))
 for(const item of roles.result)if(item.stackGroups)mutations.push({patch:{id:item._id,ifRevisionID:item._rev,set:{stackGroups:item.stackGroups.map(group=>({...group,technologies:(group.technologies||[]).map(value=>({'Matplotlib':'Tkinter','C++':'Data structures','Operating systems':'Telemetry'}[value]||value))}))}}})
 mutations.push({createIfNotExists:{_id:tagsReceipt,_type:'portfolioPublicationReceipt'}})
 await request('data/mutate/production',JSON.stringify({mutations}),'application/json')
}
