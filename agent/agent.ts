import { defineAgent } from "eve";
import { familyModel } from "../lib/providers.ts";

export default defineAgent({ model: familyModel(), defaultTools: false });
