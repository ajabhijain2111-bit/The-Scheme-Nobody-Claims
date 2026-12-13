import { defineTool } from "eve/tools"
import { flags } from "../../lib/flags.ts"
import { screen } from "../../lib/screen.ts"

export default defineTool({
  description: "Screen fictional schemes. Omit unknown facts. Use only flags, never personal identifiers.",
  inputSchema: flags,
  async execute(input) { return screen(input) }
})
