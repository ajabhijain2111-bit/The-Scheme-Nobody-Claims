import type {Family} from "./screen.ts";

export const hindi:Record<keyof Family,string>={
  student:"क्या परिवार की कोई लड़की कक्षा 9 या 10 में पढ़ती है?",
  lowIncome:"क्या परिवार की सालाना आय ₹1 लाख या उससे कम है?",
  senior:"क्या किसी की उम्र 60 साल या ज़्यादा है?",
  uncovered:"क्या उस बुज़ुर्ग को कोई पेंशन नहीं मिलती?",
  widowed:"क्या आवेदक विधवा हैं?",
  priority:"क्या राशन कार्ड प्राथमिकता श्रेणी का है?",
  rural:"क्या परिवार गाँव में रहता है?",
  noPermanentHome:"क्या परिवार के पास पक्का घर नहीं है?",
  deathProof:"क्या मृत्यु प्रमाण पत्र है?",
  homebound:"क्या किसी को आने-जाने में मदद चाहिए?",
  bankIssue:"क्या बैंक खाता नहीं है या उसकी स्थिति पता नहीं है?",
  identityIssue:"क्या कागज़ों में नाम या जन्मतिथि अलग हैं?",
  rosterIssue:"क्या राशन कार्ड की सदस्य सूची पुरानी है?",
  landIssue:"क्या ज़मीन का मालिकाना हक़ स्पष्ट नहीं है?",
  incomeValid:"क्या आय प्रमाण पत्र की वैधता की पुष्टि हुई है?"
};

export function answer(text:string){
  const value=text.trim().toLowerCase();
  if(["yes","haan","han","ha","हाँ","हां"].includes(value)) return true;
  if(["no","nahi","nahin","नहीं","नही"].includes(value)) return false;
  if(["unsure","pata nahi","पता नहीं"].includes(value)) return null;
  return undefined;
}
export function nextQuestion(f:Family){
  return (Object.keys(hindi) as (keyof Family)[]).find(k=>
    !Object.hasOwn(f,k) && (k!=="uncovered"||f.senior===true)
    && (k!=="deathProof"||f.widowed===true)
    && (k!=="noPermanentHome"||f.rural===true));
}
