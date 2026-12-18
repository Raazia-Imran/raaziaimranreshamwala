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
export const contentHeaders = {
 'Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff'
}

export async function getPublishedContent(){
 const url='https://b6pvf5uh.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query='+encodeURIComponent(query);
 const response=await fetch(url,{signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error('Content unavailable');
 const data=await response.json();
 if(!data.result||typeof data.result!=='object'||Array.isArray(data.result)){
  throw new Error('Invalid upstream content');
 }
 return data.result;
}
