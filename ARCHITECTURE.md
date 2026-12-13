# Architecture

The Next.js App Router dashboard and Eve runtime have separate entry
points. The client keeps answers, record fields and completed steps in
React state. Reset clears the current view. Saved PDFs remain on the device.

| Boundary | Choice and reason |
| --- | --- |
| Screening | Both the dashboard and the Eve screen_family tool call lib/screen.ts. Catalogue order breaks ties. Unknown answers stay unresolved. |
| Conversation | Eve instructions separate fictional screening from public resource lookup. find_schemes and check_ujjwala support the separate public guide. |
| Extraction | The Next.js route masks descriptions and requests JSON from Gemini or Groq. Setting EVE_BASE_URL selects a short Eve session instead. Both paths validate flags with Zod before user review. Session clear is best effort. |
| Images | The document route decodes and re-encodes synthetic files in memory. The AI SDK sends them directly to Gemini. Only validated fields can update the local comparison. |
| Planning | lib/plan.ts builds shared prerequisites. Only tasks reachable from satisfied prerequisites can finish. Changes to the task graph reset completion. |
| Export | A lazy-loaded pdf-lib module places a browser-rendered PNG on A4. A bundled Noto Sans Devanagari font supports offline Hindi shaping. |

## Eve skills

Six on-demand procedures under agent/skills cover source selection,
document verification, eligibility explanations, application planning,
privacy and multilingual communication. They keep optional instructions
out of routine turns. The TypeScript evaluator remains authoritative for
the fictional conditions. The flat Markdown skills need no support files.

## Public testing site

The public Site serves a separate browser build. Chat uses local phrase
matching and tap choices. No provider-backed text or image routes are
published. Optional ChatGPT sign-in opens a Worker backed by D1. The
owner chooses which profiles to save. A single-use invitation grants a
relative read-only access. Dates come from the user, and the news feed
does not change the fictional rules. WhatsApp delivery is inactive.
See [family access and alerts](FAMILY.md) for storage and test details.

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
Use Node 24 for both projects. A local Eve production build without
Docker can finish with a DefaultSandbox warning. That bundle cannot
provide sandbox operations or file attachments. The three authored tools
use local data and the dashboard image endpoint runs separately. Verify
the target Vercel Sandbox configuration before relying on those facilities.
Never expose an unauthenticated agent or a key-backed demo publicly.

After deployment, check the protected Eve endpoint with Client.health(),
test a fictional description through the dashboard and confirm that only
reviewed fields change. Clear EVE_BASE_URL and both dashboard provider
keys to use local phrase matching and guided buttons. Removing
GOOGLE_GENERATIVE_AI_API_KEY also disables image processing. The separate
public Site is live. A hosted Eve server has not been verified.

## Limits and future work

The rule set models one applicant per role. Manual comparison does not
override the family's eligibility answers. Image pixels are not redacted.
The app does not submit applications. Priorities for future work include
accessible text PDFs, authenticated agent hosting and a verified process
for reviewing real local rules.
