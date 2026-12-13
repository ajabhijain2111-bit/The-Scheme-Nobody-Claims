# HaqMitra AI | The Scheme Nobody Claims

**Problem 37 · Your family's guide to government benefits**

A family can lose a day's wages travelling to an office with the wrong
paperwork. HaqMitra screens five fictional schemes, points out conflicting
records and groups preparation tasks by desk. The bilingual checklist works
without an AI account once the app is installed.

## Run the demonstration

Use Node.js 24 and npm. From the extracted project folder run

```sh
npm ci
npm run dashboard
```

Open http://localhost:3000 and select Savitri's family. Try changing the
income answer, checking off a school task and switching to Hindi. Choose
**Download PDF** for a single A4 page or **Print** for the browser print
dialog. Each application has its own numbered steps. For example, “After
step 2” refers to step 2 in that same application. Export runs locally
and includes no entered names or birth dates.
The PDF uses an image to preserve Indic shaping, so its text cannot be
selected. The HTML checklist remains available to screen readers.

Read the [three-minute demo](DEMO_SCRIPT.md), [architecture](ARCHITECTURE.md),
[test report](TEST_REPORT.md) and [submission notes](SUBMISSION.md).

```mermaid
flowchart LR
  UI[Next.js dashboard] --> Rules[TypeScript rules and fictional JSON]
  Rules --> Plan[Document checks and roadmap]
  Plan --> PDF[Local A4 export]
  UI -->|Optional descriptions| Text[Text API]
  Text --> Gemini
  Text -->|Text fallback| Groq
  Text -->|If EVE_BASE_URL is set| Eve[Eve session]
  Eve --> Gemini
  Eve -->|Text fallback| Groq
  UI -->|Optional synthetic image| Vision[Sharp and Gemini]
```

## Separate public resource catalogue

An independent public benefits guide built with [Vercel Eve](https://github.com/vercel/eve).
The public catalogue runs in the terminal and routes requests to the
[National Scholarship Portal](https://scholarships.gov.in/), [PM SVANidhi](https://pmsvanidhi.mohua.gov.in/) and
[Ujjwala](https://www.pmuy.gov.in/). It does not determine eligibility or file applications.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`.
Set at least one provider key in the server environment (see below). See [Eve setup](https://eve.dev/docs/quickstart).
Keep credentials out of Git. Use fictional requests in development.

Try “Mujhe LPG connection ke liye madad chahiye” or “Where can I look for scholarships?”
A request about housing should return a coverage limitation.

## Agent verification

Run `npm run verify:agent` after installation. This starts a temporary
loopback Eve server, checks readiness and project discovery, opens an
empty session, requests a clear and stops the server. No model is needed.
Run `npm run build:agent` for Eve and `npm run build` for Next.js.
See [deployment preparation](ARCHITECTURE.md#deployment-preparation)
before enabling any hosted features.

## Browser journey

### Public testing build

After installing dependencies, run `npm run build:testing` and then
`node scripts/journey.mjs --testing` with Python 3 and Edge installed.
The build copies the dashboard into an isolated directory, skips API
routes and disables remote AI and image uploads. The home chat uses
short phrases and buttons locally. Check suggested facts before opening
the checklist. The export alone supports guest testing. The hosted
family area requires the [Sites Worker and D1 database](FAMILY.md).
Never replace the live Worker with a static export. The public link in the
README is a separate release. Git pushes do not update it automatically.
The crawler directive discourages indexing and provides no access control.

### Full dashboard

After installation, run `npm run build` and `npm run test:e2e`. The test
starts a temporary local production server and runs Playwright Core with
an installed Microsoft Edge browser. For an installed Google Chrome browser,
set BROWSER_CHANNEL to chrome. No additional browser is installed by npm.

The test checks three households plus a variant matching all five schemes,
eight English and Hindi PDF downloads, numbered tasks, prerequisites, a
correction that removes two matches, reset and a Hinglish quick reply.
It fails on browser errors, third-party requests or dashboard API calls.
It deliberately exercises the offline flow. Live AI requires separate tests.

## Testing

Run `npm ci` then `npm test` for offline catalogue and family checks. These tests do not call a model.
After installation run `npx tsc --noEmit` to check framework integration.
The lockfile pins the tested Eve and SDK versions.

## Extending coverage

Review official sources before editing `lib/catalog.ts`. Update the topic list,
agent guidance and tests together. Keep directories distinct from individual schemes.

## Ujjwala walkthrough

Run `python -m http.server 8080 --bind 127.0.0.1 --directory web` from the repository root.
Open http://127.0.0.1:8080 in a browser. This standalone English questionnaire
works without a model. Answers stay in memory. The Eve chat tool shares the
same rules, but chat messages can be processed by the model provider.

Check the [PMUY criteria](https://www.pmuy.gov.in/ujjwala2.html) before release.
This covers the three listed conditions only. Uncertainty ends the check with
guidance to verify the condition. Use Back to correct an answer.

## Fictional family screening (Problem 37)

Run `npm run demo` for Savitri's synthetic household. This offline command
needs no API keys or installed packages. The browser walkthrough remains
separate. Never supply real personal details to the agent.

In Eve, try "Fictional demo. A widow has a daughter in class 9. Household
income is within the demo limit. There is no death certificate. What next?"
Expect scholarship and widow pension leads plus a death registration check.
Then try "Correction, income exceeds the demo limit." Both leads should drop.

Eve calls `screen_family` with boolean facts. The TypeScript evaluator uses
`data/fictional.json` in priority order, with school and senior checks first.
The thresholds are invented. Missing facts prompt follow-up questions.
Missing documents affect preparation only. Each run covers one applicant
per role. Evaluate different seniors separately. Only officials can decide
actual eligibility. No live government records are checked.

## Family dashboard

Run `npm ci`, then `npm run dashboard`. Open http://localhost:3000 and
select Savitri’s family or enter synthetic answers. Change the income
answer to No to see both income-dependent matches drop. Reset clears the answers. Both languages use the same local rules. Use `npm run build` for
a production build. Eve stays available separately via `npm run dev`.

## Dashboard API setup

Create `.env.local` beside package.json using `.env.example` as a template.
Enter server keys there and restart `npm run dashboard`. Keep this file
private. Leave EVE_BASE_URL empty for direct provider calls.

| Dashboard setting | Family descriptions | Synthetic document uploads |
| --- | --- | --- |
| GOOGLE_GENERATIVE_AI_API_KEY | Gemini | Gemini |
| GROQ_API_KEY | Groq | Manual entry only |
| Both keys | Gemini with Groq fallback on transient errors | Gemini only |
| Neither key | Guided buttons | Manual entry only |

For a quick check, start a new family and send “I am widowed and have
no official death certificate.” Review the two proposed answers before
confirming. To check uploads, select an identity card image containing
only a fictional name, send it and review the name before applying it.

## Eve providers

Set GOOGLE_GENERATIVE_AI_API_KEY and/or GROQ_API_KEY in the shell running
`npm run dev`. See .env.example. Never put these in NEXT_PUBLIC variables.
With both keys, synthetic text may reach either provider. Gemini
3.1 Flash-Lite runs first. Transient failures before generation or stream
startup trigger Groq GPT-OSS 20B then 120B with short backoff. Each attempt
has a 25 second timeout including streaming. Streams are never replayed
after opening. File prompts require Gemini. The dashboard masks long digit sequences, labelled PINs and OTPs, and common email formats before sending descriptions. The server repeats the check but this cannot anonymise files or detect every identifier.
Use fictional data exclusively. Check account quotas and billing before use.
Without keys, use `npm run dashboard` or `npm run demo`.

## Guided conversation

The dashboard asks one question at a time in English or Hindi. Short replies
like haan, nahi and pata nahi work locally. Longer descriptions use the
dashboard keys by default. To route them through Eve instead, start
the keyed agent with `npm run dev`. In the dashboard server environment
set EVE_BASE_URL to the local Eve HTTP origin printed at startup, then run
`npm run dashboard`. Only use a trusted private Eve endpoint. The local demo
route limits extractions to ten per minute per process. In Eve mode each
description starts a separate session. Review suggested facts before
applying. Reset clears browser state. Providers may retain submitted text.
Only use fictional data. Use the header language switch for the entire checklist, including print.

## Document health

Open Compare fictional records to compare two spellings and birth dates
for one person. Only enter synthetic data. The browser checks the printed
valid-through date against the calendar day in India. The final day is
included. A desk may still reject proof. The sample issue day is illustrative.
Manual checks are independent of self-reported answers and do not change
eligibility. Reset discards entries.
### Optional synthetic image extraction

Set GOOGLE_GENERATIVE_AI_API_KEY in the Next.js server environment and restart
the dashboard. Under Compare fictional records, choose the document type
and a synthetic single-frame PNG or JPEG (3 MiB, 16 megapixels maximum).
Crop out all identifiers before sending. Selecting a file does not upload it.
The send button submits to the local server, which strips metadata and
resizes to a maximum of 1600 pixels per side before calling Gemini directly
through the shared AI SDK provider. No Groq fallback or Eve session is used
for images. Files are processed in memory. Google may retain submitted data.
No automatic pixel redaction is provided. Never submit real documents.
The demo allows six requests per minute per server process.

Review returned values before applying them to the local comparison.
Unreadable fields do not overwrite existing values. Verify any older fields
still belong to the same person. Without a key, enter details manually.

## Application roadmap

Only matched fictional schemes enter the roadmap. Check a task once to
update all applications sharing it. Undoing a prerequisite clears dependent
steps. Percentages measure completed tasks, with equal weight per task.
They never predict approval. Changing the task list or resetting the family
clears progress. Desk groupings suggest calls to make before travelling.
No office location, appointment or acceptance is guaranteed.

## Additional examples

Hari is an older agricultural worker without a pension or permanent home.
Neha is a single parent with two pupils and household income above the
fictional scholarship threshold. Each example uses the same screening
rules. Switch English and Hindi without losing task progress.
