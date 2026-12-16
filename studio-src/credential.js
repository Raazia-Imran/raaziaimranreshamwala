export const credential = {
 name:'portfolioCredential',
 title:'Credential',
 type:'document',
 fields:[
  {name:'title',title:'Credential title',type:'string',validation:r=>r.required()},
  {name:'issuer',title:'Issuer',type:'string',validation:r=>r.required()},
  {name:'group',title:'Category',type:'string',options:{list:['Professional programs','Courses & skills','Competitions & recognition','Events & workshops']},validation:r=>r.required()},
  {name:'date',title:'Issue date',type:'string',description:'Use YYYY, YYYY-MM, or YYYY-MM-DD.'},
  {name:'credentialId',title:'Public credential ID',type:'string'},
  {name:'url',title:'Issuer verification URL',type:'url'},
  {name:'note',title:'Notes',type:'text',rows:2}
 ],
 preview:{select:{title:'title',subtitle:'issuer'}}
}
