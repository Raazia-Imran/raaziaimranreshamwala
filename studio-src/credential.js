export const credential = {
 name:'portfolioCredential',
 title:'Credential',
 type:'document',
 fields:[
  {name:'hidden',title:'Hide this record',type:'boolean',initialValue:false},
  {name:'attachments',title:'Supporting documents',type:'array',of:[{type:'object',fields:[{name:'title',title:'Document title',type:'string'},{name:'preview',title:'Preview image',type:'image'},{name:'download',title:'Downloadable file',type:'file'},{name:'sourceFile',title:'Imported file URL',type:'string'}]}]},
  {name:'title',title:'Credential title',type:'string',validation:r=>r.required()},
  {name:'issuer',title:'Issuer',type:'string',validation:r=>r.required()},
  {name:'group',title:'Category',type:'string',options:{list:['Internships & Employment','Professional programs','Courses & skills','Competitions & recognition','Events & workshops']},validation:r=>r.required()},
  {name:'date',title:'Issue date',type:'string',description:'Use YYYY, YYYY-MM, or YYYY-MM-DD.'},
  {name:'credentialId',title:'Public credential ID',type:'string'},
  {name:'url',title:'Issuer verification URL',type:'url'},
  {name:'journey',title:'Related Journey role',type:'reference',to:[{type:'journeyMilestone'}],description:'This document also appears in the linked Journey role. Use Internships & Employment for work documents.'},
  {name:'skills',title:'Skills',type:'array',of:[{type:'string'}]},
  {name:'preview',title:'Certificate preview',type:'image'},
  {name:'download',title:'Certificate download',type:'file',options:{accept:'application/pdf,image/png,image/jpeg'}},
  {name:'sourceFile',title:'Imported certificate image',type:'string',description:'Relative URL for the imported image. An uploaded preview or download takes precedence.'},
  {name:'note',title:'Notes',type:'text',rows:2}
 ],
 preview:{select:{title:'title',subtitle:'issuer'}}
}
