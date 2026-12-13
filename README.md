# HaqMitra AI | Problem 37 · The Scheme Nobody Claims

HaqMitra helps a family decide which offices to call, what to carry and
which paperwork to fix first. It screens five fictional schemes, shows
up to three priorities and explains missing or conflicting information.
The rules are invented for this exercise. Only officials decide real claims.

## Try the family dashboard

[Open the public testing demo](https://haqmitra-family-demo.intentcrystal64.chatgpt.site).
Try “I’m a widow. I have a ration card but no death certificate.” You can
also tap family choices and select papers. Check the first step, answer
one follow-up if useful, or open the full checklist. The public chat
uses local phrase matching and may miss details. Use fictional answers only.
Anyone with the link can open the guest chat. It does not upload documents
or call AI providers. Reset clears guest answers. Downloaded files remain.

[My family](https://haqmitra-family-demo.intentcrystal64.chatgpt.site/?family=1)
is optional. Sign in with ChatGPT before entering details, then create or
join a family. Use fictional nicknames, enter one person's facts at a time
and add document expiry or scheme renewal dates. Invited relatives sign in
separately and can view all saved profiles. Reset does not erase saved
records or sign you out. See [family access and alerts](FAMILY.md).

For the full local version, follow these steps.

Use Node.js 24 and npm. Open a terminal inside the extracted HaqMitra folder.

```sh
npm ci
npm run dashboard
```

Open http://localhost:3000. With Gemini configured, choose **Upload a document**
to review a fictional identity card, ration card or income certificate.
The chat keeps confirmed fields when you open the checklist. A document
alone cannot establish household eligibility. For the walkthrough,
select **Savitri’s family**. Compare the
two spellings, check the teacher call, switch to Hindi and download the
one-page checklist. The percentage tracks completed tasks. No key is
needed. For a terminal-only example run `npm run demo`.

## Run the Eve agent

Set **GOOGLE_GENERATIVE_AI_API_KEY** or **GROQ_API_KEY** in the terminal
environment and run `npm run dev`. Open the local Eve URL it prints.
Use fictional data only. Model calls can use paid quota.

Eve instructions separate the fictional exercise from public resource
lookup. Six skills guide explanations, privacy and paperwork sequencing.
The `screen_family` tool shares deterministic rules with the dashboard,
so both can recalculate matches after a correction. The separate
`find_schemes` and `check_ujjwala` tools provide public guidance.
Optional default tools are disabled. No shell or document store is needed.

## Example conversation

**Family** — Fictional demo. I am widowed. My daughter is in class 9.
Our income is within the demo limit. I have no death certificate. What first?

**HaqMitra** — The girls scholarship and widow pension are possible matches.
Ask the teacher for the current form and deadline. In parallel, ask the
registrar whether the death was registered. Check what proof the pension
desk accepts before travelling.

**Family** — Correction, our income exceeds the demo limit.

**HaqMitra** — Both leads fall outside the demo income rule. Is anyone
in your household 60 or older?

## Optional dashboard AI

Copy `.env.example` to `.env.local` and set server keys there. Restart
the dashboard. Gemini handles text and synthetic images. Groq handles
text and can take over on temporary Gemini errors. Set **EVE_BASE_URL**
only to route descriptions through a trusted Eve server. Review extracted
values before applying them. Never upload real records or share keys.

## Verify and explore

Run `npm test` and `npm run verify:agent` for keyless checks. See the
[three-minute demo](DEMO_SCRIPT.md), [setup and testing guide](GUIDE.md),
[architecture](ARCHITECTURE.md) and [test report](TEST_REPORT.md).
