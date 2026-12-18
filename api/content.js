module.exports=async function handler(req,res){
 const {getPublishedContent,contentHeaders}=await import('../lib/content.mjs');
 for(const [key,value] of Object.entries(contentHeaders))res.setHeader(key,value);
 if(req.method!=='GET'){
  res.setHeader('Allow','GET');
  return res.status(405).json({error:'Method not allowed'});
 }
 try{
  return res.json(await getPublishedContent());
 }catch{
  return res.status(503).json({error:'Content temporarily unavailable'});
 }
};
