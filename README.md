# HaqMitra

An independent public benefits guide built with [Vercel Eve](https://github.com/vercel/eve).
The first version runs in the terminal and routes requests to the
[National Scholarship Portal](https://scholarships.gov.in/) and
[Ujjwala](https://www.pmuy.gov.in/). It does not determine eligibility or file applications.

## Local development

Use Node.js 26 and npm. Run `npm install`, then `npm run dev`.
Follow Eve's model sign-in prompts. See [Eve setup](https://eve.dev/docs/quickstart).
Keep credentials out of Git. Use fictional requests in development.

Try “Mujhe LPG connection ke liye madad chahiye” or “Where can I look for scholarships?”
A request about housing should return a coverage limitation.

## Testing

Run `npm test` for offline catalogue checks. These tests do not call a model.
After installation run `npx tsc --noEmit` to check framework integration.
Commit the generated lockfile after verifying the first install.

## Extending coverage

Review official sources before editing `lib/catalog.ts`. Update the topic list,
agent guidance and tests together. Keep directories distinct from individual schemes.
