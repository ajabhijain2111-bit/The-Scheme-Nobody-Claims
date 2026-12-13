# HaqMitra AI | Problem 37 · The Scheme Nobody Claims

HaqMitra helps families avoid wasted office trips. It screens five fictional
schemes, explains up to three priority matches and shows which papers to
prepare first. Only officials decide real eligibility. Use fictional data.

## Try it without a key

Open the [English and Hindi demo](https://haqmitra-family-demo.intentcrystal64.chatgpt.site)
or run the dashboard locally. From the extracted HaqMitra folder, use
Node.js 24 and npm.

```sh
npm ci
npm run dashboard
```

Open http://localhost:3000. Select **Savitri’s family**, compare the two
spellings of her name and check off the teacher call. Switch to Hindi and
download the one-page checklist. The 33% measures scholarship preparation.
For a terminal-only example, run `npm run demo`.

## Run the Eve agent

Set `GOOGLE_GENERATIVE_AI_API_KEY` or `GROQ_API_KEY` in the terminal
environment before running `npm run dev`. Open the local Eve URL it prints.
Model calls may use paid quota.

Eve instructions separate the fictional exercise from public guidance.
Six skills cover language, privacy, documents, planning, explanations and
source selection. The `screen_family` tool shares the dashboard’s rules
so a correction recalculates the shortlist consistently. The separate
`find_schemes` and `check_ujjwala` tools guide public resource searches.

**Family** — Fictional demo. I am widowed. My daughter is in class 9.
Our income is within the demo limit. I have no death certificate. What first?

**HaqMitra** — The girls scholarship and widow pension are possible matches.
Ask the teacher for the form and deadline. Call the registrar to check if
the death was registered. Confirm what proof the pension desk accepts.

**Family** — Correction, our income exceeds the demo limit.

**HaqMitra** — Both leads fall outside the demo income rule. Is anyone
in your household 60 or older?

## Optional features and checks

For local AI, copy `.env.example` to `.env.local`, set the provider keys
above and restart the dashboard. Gemini can also read synthetic images.
Set `EVE_BASE_URL` only for a trusted Eve server. Never share credentials.

The public chat uses local phrase matching. [Family accounts](FAMILY.md)
are optional. WhatsApp delivery is disabled.

Run `npm test` and `npm run verify:agent` without keys. See the
[demo script](DEMO_SCRIPT.md), [guide](GUIDE.md), [architecture](ARCHITECTURE.md)
and [test report](TEST_REPORT.md).
