const text = (name, title, type = 'string') => ({name, title, type, validation: rule => rule.required()})

export const journeyMilestone = {
  name:'journeyMilestone',
  title:'Milestone',
  type:'document',
  fields:[
    text('title','Title'),
    {name:'year',title:'Year',type:'number',validation:rule=>rule.required().integer().min(2024).max(9999)},
    {name:'order',title:'Order within year',description:'Lower numbers appear first.',type:'number',initialValue:10},
    text('category','Label'),
    text('summary','Card summary','text'),
    text('description','Full story','text'),
    {name:'supportingDocuments',title:'Certificates & supporting documents',type:'array',of:[{type:'reference',to:[{type:'portfolioCredential'}]}],description:'Select an existing credential. You can also link a credential to this role from Certifications.'},
    {name:'links',title:'Related links',type:'array',of:[{
      type:'object',fields:[
        text('label','Link label'),
        {name:'url',title:'URL',type:'url',validation:rule=>rule.required().uri({scheme:['https','http'],allowRelative:true})}
      ]
    }]}
  ],
  orderings:[{title:'Journey order',name:'journeyOrder',by:[{field:'year',direction:'asc'},{field:'order',direction:'asc'}]}],
  preview:{select:{title:'title',year:'year',category:'category'},prepare:({title,year,category})=>({title,subtitle:[year,category].filter(Boolean).join(' · ')})}
}

export const galleryAlbum = {
  name:'galleryAlbum',
  title:'Photo album',
  type:'document',
  fields:[
    text('title','Event title'),
    {name:'hidden',type:'boolean',title:'Hide this album from the gallery',initialValue:false},
    {name:'date',title:'Event date',type:'date'},
    text('description','Event story','text'),
    {name:'photos',title:'Photographs in display order',type:'array',validation:rule=>rule.required().min(1),of:[{
      type:'image',options:{hotspot:true},
      fields:[text('caption','Caption'),text('altText','Image description')],
      validation:rule=>rule.required().assetRequired(),
      preview:{select:{title:'caption',media:'asset'}}
    }]}
  ],
  preview:{select:{title:'title',subtitle:'date',media:'photos.0.asset'}}
}
