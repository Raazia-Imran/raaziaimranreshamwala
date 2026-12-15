export async function onRequestGet() {
 const query = `{
 "pages": *[_type=="portfolioPage"],
 "experience": *[_id=="portfolioExperience"][0]{..., "engineeringCV":engineering.cv.asset->url, "researchCV":research.cv.asset->url, "alternateCV":mitacs.asset->url, "portrait":portrait.asset->url},
 "projects": *[_type=="portfolioProject"] | order(priority asc,title asc){..., "cover": coalesce(image.asset->url,cover)},
 "gallery": *[_type=="galleryPhoto" && defined(image.asset)] | order(date desc,_createdAt desc){title,caption,category,altText,date,"image":image.asset->url,"project":project->title},
 "settings": *[_id=="portfolioSettings"][0]{..., "heroImage":heroImage.asset->url,"aboutImage":aboutImage.asset->url,"shareImage":shareImage.asset->url}
 }`;
 try {
  const upstream=await fetch('https://b6pvf5uh.api.sanity.io/v2025-02-19/data/query/production?query='+encodeURIComponent(query),{signal:AbortSignal.timeout(5000)});
  if(!upstream.ok) throw new Error('Content unavailable');
  const data=await upstream.json();
  return Response.json(data.result,{headers:{'Cache-Control':'public, max-age=30'}});
 }catch{return Response.json({error:'Content temporarily unavailable'},{status:503})}
}
