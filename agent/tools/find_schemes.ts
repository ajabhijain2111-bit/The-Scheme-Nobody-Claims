import { defineTool } from "eve/tools";
import { z } from "zod";
import { findSchemes, topics } from "../../lib/catalog.ts";

export default defineTool({
  description: "Look up official Indian benefit resources by need. No personal details required.",
  inputSchema: z.object({ topic: z.enum(topics) }),
  async execute({ topic }) {
    return { results: findSchemes(topic), eligibilityAssessed: false };
  },
});
