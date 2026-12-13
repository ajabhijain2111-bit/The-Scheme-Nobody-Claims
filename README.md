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

Open http://localhost:3000. Select **Savitri’s family**. The spelling
mismatch needs checking. A 14-month-old income certificate with no expiry
date needs office confirmation. Neither automatically disqualifies her.

Check off the teacher call while death registration is still unresolved.
The school enquiry can proceed independently. One income-proof check
counts toward both applications. Switch to Hindi and download the one-page
checklist. The 33% means one of three scholarship tasks is complete.
For a terminal-only example, run `npm run demo`.

## Run the Eve agent

Set `GOOGLE_GENERATIVE_AI_API_KEY` or `GROQ_API_KEY` in the terminal
environment before running `npm run dev`. Open the local Eve URL it prints.
Model calls may use paid quota.

Eve instructions keep fictional screening separate from public guidance.
Six on-demand skills help the agent explain uncertain documents, order
tasks, protect privacy and answer in the family’s language. The
`screen_family` tool shares the dashboard’s rules so corrections recalculate
the same shortlist. For public guidance, `find_schemes` looks up curated
links and `check_ujjwala` asks one question at a time.

## Try this fictional conversation

**Family** — Fictional demo. I am widowed. My daughter is in class 9.
Our annual income is Rs 72,000. I have no death certificate. What first?

**HaqMitra** — The girls scholarship and widow pension are possible matches.
Ask the teacher for the form and deadline. Call the registrar to check if
the death was registered. Confirm what proof the pension desk accepts.

**Family** — Correction, our annual income is Rs 120,000.

**HaqMitra** — Both leads drop off the shortlist because this is above
the fictional Rs 100,000 income limit.

In the public chat, choose **See full checklist** to inspect unmet rules.

## Optional features and checks

For local AI, copy `.env.example` to `.env.local`, set the provider keys
above and restart the dashboard. Gemini can also read synthetic images.
Set `EVE_BASE_URL` only for a trusted Eve server. Never share credentials.

The public chat uses local phrase matching. [Family accounts](FAMILY.md)
are optional. WhatsApp delivery is disabled.

Run `npm test` and `npm run verify:agent` without keys. See the
[demo script](DEMO_SCRIPT.md), [guide](GUIDE.md), [architecture](ARCHITECTURE.md)
and [test report](TEST_REPORT.md).
