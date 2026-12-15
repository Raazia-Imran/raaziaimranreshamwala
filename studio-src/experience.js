import defaults from './experience.json'
const str=(name,title)=>({name,title,type:'string'})
const pdf=(name,title)=>({name,title,type:'file',options:{accept:'application/pdf'},description:'Public PDF. Upload a replacement here. Clearing it restores the bundled public copy.'})
export const careerPath={
 name:'careerPath',type:'object',title:'Role',fields:[
  str('title','Role title'),str('details','Short descriptor'),
  {name:'summary',type:'text',title:'Inside the door',rows:3},
  {name:'skills',type:'array',of:[{type:'string'}],title:'Skill tiles'},
  str('cta','Projects button'),
  { ...str('category','Projects filter'),options:{list:['Software','Technical','Research','Freelance','Community','All']}},
  pdf('cv','Primary CV')
 ]}
export const milestone={name:'milestone',title:'Milestone',type:'object',fields:[str('year','Year'),str('title','Title'),{name:'text',type:'text',title:'Description',rows:2}]}
const projectReferences={
 name:'projects',title:'Projects in display order',type:'array',
 of:[{type:'reference',to:[{type:'portfolioProject'}]}],
 validation:rule=>rule.unique().min(1).required()
}
const workCollection={
 name:'workCollection',type:'object',fields:[str('title','Heading'),projectReferences],
 preview:{select:{title:'title'}}
}
const stackGroup={
 name:'stackGroup',type:'object',fields:[
  str('title','Heading'),
  {name:'technologies',type:'array',title:'Technology names (match the project tags)',of:[{type:'string'}],validation:rule=>rule.unique().min(1).required()}
 ]
}
const ribbonItem={
 name:'ribbonItem',type:'object',fields:[str('label','Label'),str('href','Link (relative path or anchor)')]
}
export const portfolioSections=[workCollection,stackGroup,ribbonItem]
export const experience={
 name:'portfolioExperience',title:'Roles, CVs & highlights',type:'document',initialValue:defaults,
 groups:[
  {name:'roles',title:'Roles & CVs',default:true},
  {name:'work',title:'Project highlights'},
  {name:'stack',title:'Tech stack'},
  {name:'intro',title:'Intro & ribbon'}
 ],
 fields:[
  str('intro','Opening title'),{name:'motion',title:'Enable intro, curtains and interactive motion',type:'boolean'},
  str('roleLink','Homepage CV link'),str('roleHeading','Door heading'),str('roleLabel','Door introduction'),
  str('openLabel','Open button'),str('closeLabel','Close button'),
  {name:'engineering',title:'Engineering',type:'careerPath'},
  {name:'research',title:'Research',type:'careerPath'},
  str('preview','Preview link'),str('download','Download link'),
  {name:'collections',title:'Highlighted project groups',type:'array',of:[{type:'workCollection'}],validation:rule=>rule.unique().min(1).required()},
  {name:'ribbonItems',title:'Scrolling specialties',type:'array',of:[{type:'ribbonItem'}]},
  str('stackHeading','Tech stack heading'),
  {name:'stackGroups',title:'Tech stack groups',type:'array',of:[{type:'stackGroup'}]},
  str('allLabel','All projects link'),{...str('timelineTitle','Legacy timeline heading'),hidden:true},
  {name:'milestones',type:'array',hidden:true,title:'Legacy timeline',of:[{type:'milestone'}]}
 ].map(field=>({...field,group:
  ['collections','allLabel'].includes(field.name)?'work':
  field.name.startsWith('stack')?'stack':
  ['intro','motion','ribbonItems'].includes(field.name)?'intro':'roles'
 })),preview:{prepare:()=>({title:'Roles, CVs & highlights'})}
}
