import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {createElement as h, useState} from 'react'
import {useClient} from 'sanity'
import seed from './seed.json'
function Starter(){
 const client=useClient({apiVersion:'2025-02-19'})
 const [message,setMessage]=useState('')
 async function importContent(){
  try{setMessage('Importing…');const transaction=client.transaction()
   for(const doc of seed) transaction.createIfNotExists(doc)
   await transaction.commit();setMessage('Ready. Open Structure to edit your portfolio.')
  }catch(error){setMessage(error.message)}
 }
 return h('section',{style:{padding:32}},h('h2',{},'Portfolio setup'),h('p',{},'Add the current portfolio entries. Existing documents keep their edits.'),h('button',{onClick:importContent},'Import starter content'),h('p',{role:'status'},message))
}
const field=(name,type='string',title=name)=>({name,type,title})
const array=(name,of)=>({name,type:'array',of})
const strings=name=>array(name,[{type:'string'}])
const fields=(names)=>names.split(' ').map(n=>field(n))
const doc=(name,title,fields)=>({name,title,type:'document',fields})
const project=doc('portfolioProject','Project',[...fields('title type'),{name:'category',type:'string',options:{list:['Technical','Research','Freelance','Community']}},field('description','text'),field('priority','number','Display order (lower appears first)'),field('image','image','Project cover'),...['github','relatedGithub','live','doi'].map(n=>field(n,'url')),field('status'),strings('technologies')])
const gallery=doc('galleryPhoto','Gallery photograph',[field('title'),field('image','image'),field('caption','text'),field('date','date'),field('category'),{name:'project',title:'Related project (optional)',type:'reference',to:[{type:'portfolioProject'}]}])
const settings=doc('portfolioSettings','Portfolio settings',[...fields('title homeTitle'),...['heroBio','aboutIntro','aboutBody'].map(n=>field(n,'text')),field('heroImage','image'),field('aboutImage','image'),field('email'),field('web3formsKey','string','Public Web3Forms access key'),array('socials',[{type:'object',fields:[field('label'),field('url','url')]}]),array('communityItems',[{type:'object',fields:[field('title'),field('description','text')]}])])
export default defineConfig({name:'portfolio',title:'RIR Portfolio',projectId:'b6pvf5uh',dataset:'production',basePath:'/studio',plugins:[structureTool({structure:S=>S.list().title('Portfolio').items([S.listItem().title('Website settings').child(S.document().schemaType('portfolioSettings').documentId('portfolioSettings')),S.documentTypeListItem('portfolioProject'),S.documentTypeListItem('galleryPhoto')])})],tools:prev=>[...prev,{name:'setup',title:'Import starter content',component:Starter}],schema:{types:[project,gallery,settings]}})
