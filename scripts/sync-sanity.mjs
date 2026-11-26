import fs from 'node:fs/promises';
const token=process.env.SANITY_AUTH_TOKEN;
if(!token)throw new Error('Add SANITY_AUTH_TOKEN as a GitHub Actions repository secret.');
const origin='https://b6pvf5uh.api.sanity.io/v2025-02-19';
async function request(path,body,type='application/json'){
 const r=await fetch(origin+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':type},body});
 if(!r.ok)throw new Error('Sanity request failed with status '+r.status);
 return r.json();
}
async function image(path){
 const data=await request('/assets/images/production',await fs.readFile(path),path.endsWith('.png')?'image/png':'image/webp');
 return {_type:'image',asset:{_type:'reference',_ref:data.document._id}};
}
const docs=JSON.parse(await fs.readFile('studio-src/seed.json','utf8'));
for(const doc of docs){
 if(doc.cover?.startsWith('/assets/'))doc.image=await image('.'+doc.cover);
 if(doc._id==='portfolioSettings'){
  doc.heroImage=await image('assets/raazia-studio.webp');
  doc.aboutImage=await image('assets/raazia-photo.webp');
  doc.shareImage=await image('assets/social-preview-v2.png');
 }
}
await request('/data/mutate/production',JSON.stringify({mutations:docs.map(doc=>({createIfNotExists:doc}))}));
console.log('Starter documents imported. Existing content was preserved.');
