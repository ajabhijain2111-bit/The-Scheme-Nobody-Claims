// The scheduler only needs the job secret. Meta credentials stay on the Site.
export async function runDigest(env,request=fetch){
  if(env.HAQMITRA_SEND_REMINDERS!=="true")return {enabled:false};
  const secret=env.DIGEST_SECRET;
  if(!secret?.trim())throw Error("DIGEST_SECRET is required");
  const response=await request("https://haqmitra-family-demo.intentcrystal64.chatgpt.site/daily-alerts",{
    method:"POST",redirect:"error",headers:{Authorization:"Bearer "+secret},
    signal:AbortSignal.timeout(90000)
  });
  if(!response.ok)throw Error("Reminder job failed with status "+response.status);
  const {accepted,failed}=await response.json();
  if(!Number.isSafeInteger(accepted)||accepted<0||failed!==0)throw Error("Unexpected reminder response");
  return {enabled:true,accepted};
}

if(import.meta.main){
  const result=await runDigest(process.env);
  if(result.enabled)console.log("Provider accepted",result.accepted,"notifications");
  else console.log("WhatsApp reminders disabled. No request sent.");
}
