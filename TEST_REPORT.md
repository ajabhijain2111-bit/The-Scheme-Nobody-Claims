# Verification report

Local Windows run on 12 December 2026, Node.js 24.14.1. Verified a fresh
extraction of the staged project with npm ci on the declared Node 24 runtime.
The following checks require no provider keys.

| Check | Outcome |
| --- | --- |
| npm ci | Installed 64 packages from the lockfile |
| npm run verify:agent | Local Eve ready, three authored tools and six skills discovered, empty session created and clear accepted |
| npm run build:agent | Produced .output with a warning about the unavailable local Docker sandbox |
| npm test | 30 passed, 0 failed |
| TypeScript no-emit check | Passed |
| npm run build | Next.js production build passed |
| Browser PDF exercise | Three sample households in English and Hindi at 375 px viewport |
| PDF parsing | All six generated blobs contained one A4 page with a 1488 by 2105 image |
| Visual review | Savitri's English and Hindi pages showed the completed teacher task, 33% readiness, warnings and footer |
| Earlier browser checks | Language changes, reset, dependency undo, mobile width and simulated image review passed |

Headless Edge did not save downloads automatically. The browser check
captured the blobs from the download links. Native save dialogs and
physical printing were not verified. Live Gemini, Groq and hosted Eve
calls were not tested. Provider tests used simulated network responses.

To repeat the PDF exercise, run the dashboard, select each family,
download in both languages and open each file. On Savitri's sample
complete the teacher task first. Verify one page, visible footer,
readable text and identical progress before and after language switching.
