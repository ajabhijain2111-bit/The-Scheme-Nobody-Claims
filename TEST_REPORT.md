# Verification report

## Submission check, 13 December 2026

The release candidate was extracted to a new folder on Windows with
Node.js 24.14.1. No API credentials or separate Sites checkout were used.
Earlier checks below describe previous builds and provider tests.

| Check | Outcome |
| --- | --- |
| npm ci and npm run demo | Installed from the lockfile and screened Savitri’s sample |
| npm test | 43 passed, 0 failed |
| npm run verify:agent | Eve ready, three tools and six skills found, session created and clear accepted |
| npm run build:agent and npm run build | Both production builds passed |
| npm run test:e2e | Edge completed chat, manual screening and eight A4 downloads |
| npm run build:testing and node scripts/journey.mjs --testing | Public export passed the guest flow and eight A4 downloads |
| npm run test:family | Simulated owner and viewer accounts passed invitation, reminders, checklist and revocation checks |

The family test uses temporary SQLite storage. Node printed experimental
warnings for SQLite and type stripping. The test did not sign in to a
real account. WhatsApp tests use simulated responses and no daily job
is active. No government eligibility or application status was verified.

## Local Eve conversation, 13 December 2026

The first live checks exposed an unnecessary shell dependency and confusion
between income level and certificate acceptance. Optional default tools are
now disabled. The revised agent passed a two-turn live check against the
actual screen_family call inputs and results. It found the scholarship and
widow pension, then excluded both after an income correction. Both calls
preserved the missing death certificate and omitted certificate validity.
Run `node --env-file=.env.local scripts/verify-agent.mjs --live` to
repeat with provider quota. Generated language and tool use can vary.

## Dashboard APIs, 13 December 2026

All 33 automated tests and the production build passed. Direct calls to
the dashboard POST handlers with live provider keys returned HTTP 200.
Gemini 3.1 Flash-Lite and Groq GPT-OSS 20B each returned exactly the two
expected facts about widowhood and a missing death certificate. Gemini
read both printed dates from a synthetic income certificate and returned
null for name and birth date. A separate check simulated a 429 for 20B
and verified the same two facts from the live Groq GPT-OSS 120B model.

Run `node --env-file=.env.local scripts/verify-live.mjs` to repeat the
primary text and image checks. This uses provider quota. The script
requires both keys and an empty EVE_BASE_URL. It calls route handlers
directly and does not exercise the browser or hosted Eve.

## Live browser verification, 13 December 2026

After a production build, headless Edge verified eight offline PDF
downloads and both live Gemini review flows. The family answers and
certificate dates remained unchanged until confirmation. Both POST
responses included no-store. An initial text request returned 503.
The rebuilt run passed and the original cause was not established.

Run `npm run build` followed by
`node --env-file=.env.local scripts/journey.mjs --live` to repeat.
This uses Gemini quota for synthetic text and a generated certificate.
The browser test disables Eve and Groq to isolate Gemini. The default
`npm run test:e2e` remains offline.

## Browser fallback, 13 December 2026

Headless Edge completed the eight offline downloads, then submitted
a fictional description through the production dashboard. The test
server recorded a simulated Gemini 429 followed by a live Groq 200.
Both household answers stayed unset until confirmation. The response
included no-store and the browser made no direct provider requests.

After building, run
`node --env-file=.env.local scripts/journey.mjs --live-fallback`.
This uses Groq quota. The child server replaces the Gemini key with a
placeholder and simulates the rate limit locally. This mode tests text
only. Use the separate Gemini check above for document uploads.

## Earlier offline checks

Local Windows run on 12 December 2026, Node.js 24.14.1. Verified a fresh
extraction of the staged project with npm ci on the declared Node 24 runtime.
The following checks require no provider keys.

| Check | Outcome |
| --- | --- |
| npm ci | Installed 65 packages from the lockfile |
| npm run verify:agent | Local Eve ready, three authored tools and six skills discovered, empty session created and clear accepted |
| npm run build:agent | Produced .output with a warning about the unavailable local Docker sandbox |
| npm test | 32 passed, 0 failed |
| TypeScript no-emit check | Passed |
| npm run build | Next.js production build passed |
| npm run test:e2e | Three sample households in English and Hindi at 375 px viewport |
| PDF parsing | All six browser downloads had the expected language filename and one A4 page |
| Visual review | Savitri's English and Hindi pages showed the completed teacher task, 33% readiness, warnings and footer |
| Earlier browser checks | Language changes, reset, dependency undo, mobile width and simulated image review passed |

Playwright Core captured actual downloads from headless Edge. The clean
run passed without browser errors, external requests or AI calls. It verified
match counts of four, two and zero, the sample document warnings, a blocked
task, 33% scholarship progress across languages, a correction that cleared
progress, and a fresh profile accepting a Hinglish quick reply. An earlier
run found a missing favicon. Adding the application icon fixed the 404.

The native save dialog and physical printing were not tested. Live Gemini,
Groq and hosted Eve calls remain unverified. Provider tests used simulated
network responses.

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
