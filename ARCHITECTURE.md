# Architecture

The Next.js App Router dashboard and Eve runtime have separate entry
points. The client keeps answers, record fields and completed steps in
React state. Reset clears the current view. Saved PDFs remain on the device.

| Boundary | Choice and reason |
| --- | --- |
| Screening | Both the dashboard and the Eve screen_family tool call lib/screen.ts. Catalogue order breaks ties. Unknown answers stay unresolved. |
| Conversation | Eve instructions separate fictional screening from public resource lookup. find_schemes and check_ujjwala support the separate public guide. |
| Extraction | The Next.js extract route starts a short Eve session and requests a Zod-validated set of flags. The user reviews it before applying. Session clear is best effort. |
| Images | The document route decodes and re-encodes synthetic files in memory. The AI SDK sends them directly to Gemini. Only validated fields can update the local comparison. |
| Planning | lib/plan.ts builds shared prerequisites. Only tasks reachable from satisfied prerequisites can finish. Changes to the task graph reset completion. |
| Export | A lazy-loaded pdf-lib module places a browser-rendered PNG on A4. A bundled Noto Sans Devanagari font supports offline Hindi shaping. |

## Deployment preparation

For a dashboard preview, import this repository into a Vercel Next.js
project and use npm run build. Leave provider settings empty for the
keyless demonstration. Check the hosted dashboard and both PDF languages.

For a separate agent deployment, review the installed Eve deployment guide
at node_modules/eve/docs/guides/deployment/vercel.mdx. From an isolated
checkout use npx eve link and npx eve deploy with a dedicated agent project.
Check costs, access controls and credentials first. The current client
expects a trusted reachable EVE_BASE_URL. Configure authenticated transport
and shared rate limiting before exposing an agent to the public.
No live deployment has been verified.

## Limits and future work

The rule set models one applicant per role. Manual comparison does not
override the family's eligibility answers. Image pixels are not redacted.
The app does not submit applications. Priorities for future work include
accessible text PDFs, authenticated agent hosting and a verified process
for reviewing real local rules.
