async function getContent() {
 const query = `{
 "pages": *[_type=="portfolioPage"]{...,businessCard{heading,description,"front":front.asset->url,"back":back.asset->url,"pdf":pdf.asset->url}},
 "credentials": *[_type=="portfolioCredential" && coalesce(hidden,false)==false] | order(date desc,title asc){title,issuer,"group":select(defined(journey._ref) || count(*[_type=="journeyMilestone" && ^._id in supportingDocuments[]._ref]) > 0 => "Internships & Employment",group),date,credentialId,note,url,skills,attachments[]{_key,title,"preview":coalesce(preview.asset->url,sourceFile),"download":coalesce(download.asset->url,preview.asset->url,sourceFile)},"preview":coalesce(preview.asset->url,sourceFile),"download":coalesce(download.asset->url,preview.asset->url,sourceFile)},
 "milestones": *[_type=="journeyMilestone"] | order(year asc,order asc,title asc){_id,year,title,category,summary,description,links,journeyGroup,workType,startDate,endDate,isCurrent,"documents": *[_type=="portfolioCredential" && coalesce(hidden,false)==false && (journey._ref==^._id || _id in ^.supportingDocuments[]._ref)]{_id,title,issuer,note,skills,credentialId,url,attachments[]{_key,title,"preview":coalesce(preview.asset->url,sourceFile),"download":coalesce(download.asset->url,preview.asset->url,sourceFile)},"preview":coalesce(preview.asset->url,sourceFile),"download":coalesce(download.asset->url,preview.asset->url,sourceFile)}},
 "albums": *[_type=="galleryAlbum" && coalesce(hidden,false) == false && count(photos[defined(asset)]) > 0] | order(date desc,title asc){_id,title,date,description,"photos":photos[defined(asset)][]{_key,caption,altText,"image":asset->url}},
 "experience": *[_id=="portfolioExperience"][0]{..., "engineeringCV":engineering.cv.asset->url, "researchCV":research.cv.asset->url},
 "projects": *[_type=="portfolioProject"] | order(priority asc,title asc){..., "cover": coalesce(image.asset->url,cover)},
 "gallery": *[_type=="galleryPhoto" && defined(image.asset)] | order(date desc,_createdAt desc){title,caption,category,altText,date,"image":image.asset->url,"project":project->title},
 "settings": *[_id=="portfolioSettings"][0]{..., "heroImage":heroImage.asset->url,"aboutImage":aboutImage.asset->url}
 }`;
 try {
  const upstream=await fetch('https://b6pvf5uh.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query='+encodeURIComponent(query),{signal:AbortSignal.timeout(5000)});
  if(!upstream.ok) throw new Error('Content unavailable');
  const data=await upstream.json();
  if(!data.result||typeof data.result!=='object'||Array.isArray(data.result))throw new Error('Content unavailable');
  return Response.json(data.result,{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return Response.json({error:'Content temporarily unavailable'},{status:503,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
}

export function onRequest(context) {
 if(context.request.method==='GET')return getContent();
 return Response.json({error:'Method not allowed'},{status:405,headers:{Allow:'GET','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
