// Run only from a trusted scheduler after configuring the Meta sender.
const secret=process.env.DIGEST_SECRET;
if(!secret)throw Error("DIGEST_SECRET is required");
const response=await fetch("https://haqmitra-family-demo.intentcrystal64.chatgpt.site/daily-alerts",{
  method:"POST",redirect:"error",headers:{Authorization:"Bearer "+secret},
  signal:AbortSignal.timeout(90000)
});
if(!response.ok)throw Error("Reminder job failed with status "+response.status);
const {accepted,failed}=await response.json();
if(!Number.isInteger(accepted)||failed!==0)throw Error("Unexpected reminder response");
console.log("Provider accepted",accepted,"notifications");
