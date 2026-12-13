export default {
  async fetch(request,env){
    const route=new URL(request.url).pathname;
    try{
      if(route==="/family-api")return await account(request,env,data,{ready});
      if(route==="/family-news"){
        if(!request.headers.get("oai-authenticated-user-id"))return fail(401);
        return json(await news(env.DB));
      }
      if(route==="/whatsapp-hook")return await webhook(request,env);
      if(route==="/daily-alerts")return await digest(request,env,notices);
      if(!["GET","HEAD"].includes(request.method))return fail(405);
      const item=assets[route==="/" ? "/index.html":route];
      if(!item)return fail(404);
      const [mime,encoded]=item;
      return new Response(request.method==="HEAD"?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),{
        headers:{"Content-Type":mime+(mime.startsWith("text/")?"; charset=utf-8":""),
          "Cache-Control":route.startsWith("/_next/static/")?"public,max-age=31536000,immutable":"no-cache",
          "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
          "Content-Security-Policy":"base-uri 'self'; object-src 'none'; form-action 'self'",
          "X-Robots-Tag":"noindex"}
      });
    }catch{return fail(500)}
  }
};
