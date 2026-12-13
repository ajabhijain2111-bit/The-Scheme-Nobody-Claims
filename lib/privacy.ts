export function redact(text:string){
  return text
    .replace(/(?:\p{Nd}[\s.()\u200b\u200c\u200d\u2010-\u2015-]*){8,}\p{Nd}/gu,"[redacted]")
    .replace(/(?:otp|pin|passcode|ओटीपी|पिन)\s*(?:is|है|[:=-])?\s*\p{Nd}{4,8}/giu,"[redacted]")
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,"[redacted]");
}
