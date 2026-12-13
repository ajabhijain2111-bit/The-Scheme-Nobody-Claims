import {cleanImage,readImage} from "../../../lib/read-image.ts";
import {kind} from "../../../lib/extraction.ts";

let start=0,count=0;
export async function POST(req:Request){
  const fail=(status:number)=>Response.json({error:"Use manual entry"},{status});
  if(req.headers.get("x-fictional")!=="yes")return fail(400);
  const type=kind.safeParse(req.headers.get("x-document"));
  if(!type.success)return fail(400);
  if(!process.env.GOOGLE_GENERATIVE_AI_API_KEY)return fail(503);
  if(Date.now()-start>=60000){start=Date.now();count=0}
  if(++count>6)return fail(429);
  const image=await cleanImage(req).catch(()=>null);
  if(!image)return fail(400);
  try{
    const result=await readImage(image,type.data,req.signal);
    return Response.json(result,{headers:{"Cache-Control":"no-store"}});
  }catch{return fail(422)}
}
