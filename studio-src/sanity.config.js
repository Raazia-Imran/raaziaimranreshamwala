import {credential} from './credential.js'
import {journeyMilestone,galleryAlbum} from './journey.js'
import {experience,careerPath,milestone,portfolioSections} from './experience.js'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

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
 {name:'startDate',title:'Start date (optional)',type:'date'},
 {name:'endDate',title:'End date (optional)',type:'date',hidden:({document})=>document?.isCurrent===true},
 {name:'isCurrent',title:'Currently active',type:'boolean',description:'Turn off when the project ends, then enter an end date.'},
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
 field('email','string','Contact email'),
 {name:'contactService',title:'Form delivery service',type:'string',options:{list:[{title:'FormSubmit (free)',value:'formsubmit'},{title:'Web3Forms',value:'web3forms'}]},initialValue:'formsubmit'},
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
 {...field('shareImage','image','Social sharing banner (Open Graph / Twitter)'),description:'Upload the portrait-free 1200 × 630 banner used for link previews. The static site metadata is updated in index.html.'}
].map(definition=>({...definition,group:
 ['email','web3formsKey','contactService'].includes(definition.name)?'contact':definition.name.startsWith('share')?'sharing':'profile'
})))
settings.groups=[
 {name:'profile',title:'Bio, portraits & profiles',default:true},
 {name:'contact',title:'Contact delivery'},
 {name:'sharing',title:'Search & sharing'}
]

const fieldsByPage={
 home:new Set(['heroGreeting','heroName','heroLabel','primaryLabel','sectionTitle','aboutTitle','communityTitle','footerHeading','footerLabel','galleryLabel','projectsLabel','journeyLabel','aboutLabel','contactLabel']),
 projects:new Set(['heading','description']),
 gallery:new Set(['heading','description','emptyMessage']),
 journey:new Set(['heading','description']),
 certifications:new Set(['heading','description']),
 contact:new Set(['heading','description','emailLabel','contactTopics','businessCard'])
}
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
 field('journeyLabel','string','Journey navigation label'),
 field('projectsLabel','string','Projects navigation label'),
 field('aboutLabel','string','About navigation label'),
 field('contactLabel','string','Contact button label'),
 strings('contactTopics'),
 {name:'businessCard',title:'Business card',type:'object',description:'Optional overrides for the card shown on the Contact page.',fields:[
  field('heading','string','Section heading'),
  field('description','text','Short introduction'),
  {name:'front',title:'Front preview',type:'image'},
  {name:'back',title:'Back preview',type:'image'},
  {name:'pdf',title:'Downloadable card',type:'file',options:{accept:'application/pdf'}}
 ]}
].map(definition=>({
 ...definition,
 hidden:({document})=>{
  const id=document?._id?.replace(/^drafts\./,'').replace(/^page-/,'')
  return definition.name!=='title' && fieldsByPage[id] && !fieldsByPage[id].has(definition.name)
 }
})))

page.groups=[
 {name:'heading',title:'Heading & introduction',default:true},
 {name:'form',title:'Contact form'},
 {name:'card',title:'Business card'},
 {name:'navigation',title:'Navigation & footer'},
 {name:'sections',title:'Home sections'}
]
for (const field of page.fields) {
 field.group=field.name==='businessCard'?'card':
  ['contactTopics','emailLabel'].includes(field.name)?'form':
  /^(footer|galleryLabel|journeyLabel|projectsLabel|aboutLabel|contactLabel)/.test(field.name)?'navigation':
  /^(hero|primaryLabel|secondaryLabel|sectionTitle|aboutTitle|communityTitle)/.test(field.name)?'sections':'heading'
}
const singleton=(S,title,type,id)=>S.listItem().title(title).child(S.document().schemaType(type).documentId(id))

export default defineConfig({
 name:'portfolio',
 title:'RIR Portfolio',
 projectId:'b6pvf5uh',
 dataset:'production',
 basePath:'/',
 plugins:[structureTool({structure:S=>S.list().title('Website content').items([
  S.listItem().title('Home').child(S.list().title('Home page').items([
   singleton(S,'Headings & navigation','portfolioPage','page-home'),
   singleton(S,'Roles, CVs, highlights & tech stack','portfolioExperience','portfolioExperience'),
   singleton(S,'Bio, portraits & profiles','portfolioSettings','portfolioSettings')
  ])),
  S.listItem().title('Journey').child(S.list().title('Journey page').items([
   singleton(S,'Page heading & introduction','portfolioPage','page-journey'),
   S.documentTypeListItem('journeyMilestone').title('Milestones')
  ])),
  S.listItem().title('Projects').child(S.list().title('Projects page').items([
   singleton(S,'Page heading & introduction','portfolioPage','page-projects'),
   S.documentTypeListItem('portfolioProject').title('Project cards & publications')
  ])),
  S.listItem().title('Gallery').child(S.list().title('Gallery page').items([
   singleton(S,'Page heading & introduction','portfolioPage','page-gallery'),
   S.documentTypeListItem('galleryAlbum').title('Event albums'),
   S.documentTypeListItem('galleryPhoto').title('Standalone photos')
  ])),
  S.listItem().title('Certifications').child(S.list().title('Certifications page').items([
   singleton(S,'Page heading & introduction','portfolioPage','page-certifications'),
   S.documentTypeListItem('portfolioCredential').title('Certificates, skills & files')
  ])),
  S.listItem().title('Contact').child(S.list().title('Contact page').items([
   singleton(S,'Page heading & form','portfolioPage','page-contact'),
   singleton(S,'Contact address & delivery','portfolioSettings','portfolioSettings')
  ])),
  singleton(S,'Site settings & sharing','portfolioSettings','portfolioSettings')
 ])})],
 schema:{types:[project,gallery,galleryAlbum,journeyMilestone,credential,settings,page,experience,careerPath,milestone,...portfolioSections]}
})
