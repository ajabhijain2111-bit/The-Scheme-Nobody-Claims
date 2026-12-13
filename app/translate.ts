import translations from "../data/hi.json";
import data from "../data/fictional.json";
import {hindi} from "../lib/guide";

const dict:Record<string,string>={...translations};
for(const [key,rule] of Object.entries(data.rules)) dict[rule.question]=hindi[key as keyof typeof hindi];
export const translate=(hi:boolean)=>(text:string)=>{
  return hi ? dict[text] ?? text : text;
};
