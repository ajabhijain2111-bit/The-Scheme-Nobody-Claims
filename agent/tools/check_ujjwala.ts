import { defineTool } from "eve/tools";
import { z } from "zod";
import { check } from "../../web/check.js";

const answer = z.enum(["yes", "no", "unsure"]).optional();

export default defineTool({
  description: "Screen Ujjwala conditions. Include all explicit answers so far. Omit unanswered fields.",
  inputSchema: z.object({
    adultWoman: answer.describe("Applicant is a woman aged at least 18"),
    hasGas: answer.describe("Any household member already has LPG"),
    declaration: answer.describe("Household qualifies under the official deprivation declaration"),
  }),
  async execute(answers) {
    return check(answers);
  },
});
