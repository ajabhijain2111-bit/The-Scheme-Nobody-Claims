# Verification report

Local Windows run on 12 December 2026, Node.js 24.14.1. Verified a fresh
extraction of the staged project with npm ci on the declared Node 24 runtime.
The following checks require no provider keys.

| Check | Outcome |
| --- | --- |
| npm ci | Installed 64 packages from the lockfile |
| npm run verify:agent | Local Eve ready, three authored tools and six skills discovered, empty session created and clear accepted |
| npm run build:agent | Produced .output with a warning about the unavailable local Docker sandbox |
| npm test | 32 passed, 0 failed |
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

## Dashboard audit

After the clean install check, the revised working tree passed 32 tests
and both builds. A production Edge session on Savitri's sample checked
English and Hindi at 320, 375, 768 and 1280 CSS pixels. No page overflow
was detected. Each of five shortcuts moved focus to its named section.
The upload panel loaded when expanded. A simulated request intercepted
in the browser contained a redaction marker instead of the synthetic
identifier. The response checks covered framing restrictions, referrer
policy and the extraction endpoint's no-store header.

The sum of uncompressed script files referenced by the initial HTML
dropped from 704,681 to 612,243 bytes compared with the previous clean
build. This excludes later chunks and does not measure network latency.
A local Node 24 loop calling screen 10,000 times across the three sample
profiles took 46 ms in total. This measures only in-process screening.
Neither measurement predicts performance on a particular phone.
