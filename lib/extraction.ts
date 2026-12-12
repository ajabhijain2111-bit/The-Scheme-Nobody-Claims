import {z} from "zod";

export const limit=3*1024*1024;
export const mime=z.enum(["image/png","image/jpeg"]);
export const kind=z.enum(["identity","ration","income"]);
export const extraction=z.strictObject({
  type:kind,
  name:z.string().nullable(),
  birth:z.string().nullable(),
  issued:z.string().nullable(),
  expires:z.string().nullable()
});

const date=z.iso.date().nullable();
const checked=extraction.extend({
  name:z.string().trim().min(1).max(60).regex(/^[\p{L}\p{M} .'-]+$/u).nullable(),
  birth:date,issued:date,expires:date
});

export function paperPatch(value:unknown,expected:z.infer<typeof kind>){
  const doc=checked.parse(value);
  if(doc.type!==expected) throw Error("Unexpected document");
  const fields=expected==="income"?{issued:doc.issued,expires:doc.expires}
    :expected==="identity"?{identity:doc.name,birth:doc.birth}
    :{ration:doc.name,otherBirth:doc.birth};
  const patch=Object.fromEntries(Object.entries(fields).filter(([,v])=>v!==null));
  if(!Object.keys(patch).length) throw Error("No fields");
  return patch;
}
