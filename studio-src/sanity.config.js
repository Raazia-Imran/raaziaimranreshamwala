import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {createElement as h, useState} from 'react'
import {useClient} from 'sanity'
import seed from './seed.json'

function Starter(){
 const client=useClient({apiVersion:'2025-02-19'})
 const [message,setMessage]=useState('')
 async function importContent(){
  try{
   setMessage('Importing missing starter documents…')
   const transaction=client.transaction()
   for(const doc of seed) transaction.createIfNotExists(doc)
   await transaction.commit()
   setMessage('Ready. Existing documents and edits were preserved.')
  }catch(error){setMessage(error.message)}
 }
 return h('section',{style:{padding:32}},h('h2',{},'Portfolio setup'),h('p',{},'Import only the original starter records that are missing. Existing published content is never overwritten.'),h('button',{onClick:importContent},'Import missing starter content'),h('p',{role:'status'},message))
}

const field=(name,type='string',title=name)=>({name,type,title})
const array=(name,of,title=name)=>({name,type:'array',title,of})
const strings=name=>array(name,[{type:'string'}])
const doc=(name,title,fields)=>({name,title,type:'document',fields})

const project=doc('portfolioProject','Project',[
 field('title','string','Project title'),
 {name:'category',title:'Category',type:'string',options:{list:['Technical','Research','Freelance','Community'].map(value=>({title:value,value}))},validation:Rule=>Rule.required()},
 field('type','string','Short descriptor'),
 field('description','text','Project description'),
 field('priority','number','Display order (lower appears first)'),
 {name:'image',title:'Project cover image',type:'image',options:{hotspot:true}},
 field('github','url','GitHub repository'),
 field('relatedGithub','url','Related repository'),
 field('live','url','Live website or demo'),
 field('doi','url','Paper DOI or publication link'),
 field('status','string','Status / recognition'),
 strings('technologies')
])

const gallery=doc('galleryPhoto','Gallery photograph',[
 field('title','string','Photo title'),
 {name:'image',title:'Image',type:'image',options:{hotspot:true},validation:Rule=>Rule.required()},
 field('altText','string','Accessible image description'),
 field('caption','text','Caption'),
 field('date','date','Photo date'),
 field('category','string','Category'),
 {name:'project',title:'Related project (optional)',type:'reference',to:[{type:'portfolioProject'}]}
])

const settings=doc('portfolioSettings','Global settings',[
 field('title','string','Site title'),
 field('email','string','Contact email'),
 field('web3formsKey','string','Public Web3Forms access key'),
 field('heroBio','text','Homepage introduction'),
 field('heroImage','image','Homepage illustration'),
 field('aboutIntro','text','About section — first paragraph'),
 field('aboutBody','text','About section — second paragraph'),
 field('aboutImage','image','About portrait'),
 array('socials',[{type:'object',fields:[field('label','string','Platform name'),field('url','url','Profile URL')]}],'Social profiles'),
 array('communityItems',[{type:'object',fields:[field('title','string','Activity title'),field('description','text','Description')]}],'Community and volunteering entries'),
 field('shareTitle','string','Browser/share title'),
 field('shareDescription','text','Browser/share description'),
 field('shareImage','image','Social sharing image')
])

const page=doc('portfolioPage','Page content',[
 field('title','string','Page name'),
 field('heading','string','Page main heading'),
 field('description','text','Page introduction'),
 field('heroGreeting','string','Homepage greeting (for example: Hi, I’m)'),
 field('heroName','string','Homepage name'),
 field('heroLabel','string','Homepage eyebrow label'),
 field('primaryLabel','string','Homepage primary button'),
 field('secondaryLabel','string','Homepage secondary link'),
 field('sectionTitle','string','Selected work heading'),
 field('aboutTitle','string','About section heading'),
 field('communityTitle','string','Community section heading'),
 field('emptyMessage','string','Gallery empty-state message'),
 field('emailLabel','string','Email link label'),
 field('footerHeading','string','Footer heading'),
 field('footerLabel','string','Footer eyebrow label'),
 field('galleryLabel','string','Gallery navigation label'),
 field('projectsLabel','string','Projects navigation label'),
 field('aboutLabel','string','About navigation label'),
 field('contactLabel','string','Contact button label'),
 strings('contactTopics')
])

const singleton=(S,title,type,id)=>S.listItem().title(title).child(S.document().schemaType(type).documentId(id))
export default defineConfig({
 name:'portfolio',
 title:'RIR Portfolio',
 projectId:'b6pvf5uh',
 dataset:'production',
 basePath:'/',
 plugins:[structureTool({structure:S=>S.list().title('Website content').items([
  singleton(S,'Global settings','portfolioSettings','portfolioSettings'),
  singleton(S,'Home page','portfolioPage','page-home'),
  S.listItem().title('Projects').child(S.list().title('Projects').items([
   singleton(S,'Projects page headings','portfolioPage','page-projects'),
   S.documentTypeListItem('portfolioProject').title('Project cards')
  ])),
  S.listItem().title('Gallery').child(S.list().title('Gallery').items([
   singleton(S,'Gallery page headings','portfolioPage','page-gallery'),
   S.documentTypeListItem('galleryPhoto').title('Photographs')
  ])),
  singleton(S,'Contact page','portfolioPage','page-contact')
 ])})],
 tools:prev=>[...prev,{name:'setup',title:'Starter content',component:Starter}],
 schema:{types:[project,gallery,settings,page]}
})
