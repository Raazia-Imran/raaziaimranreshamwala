import {getPublishedContent,contentHeaders} from '../../lib/content.mjs';

export async function onRequest({request}){
 if(request.method!=='GET'){
  return Response.json({error:'Method not allowed'},{status:405,headers:{...contentHeaders,Allow:'GET'}});
 }
 try{
  return Response.json(await getPublishedContent(),{headers:contentHeaders});
 }catch{
  return Response.json({error:'Content temporarily unavailable'},{status:503,headers:contentHeaders});
 }
}
