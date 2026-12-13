# Submission | Problem 37

Submit HaqMitra-submission.zip. Extract the HaqMitra folder and follow
README.md. The archive includes the Eve agent, instructions, tools,
dashboard, fictional data, tests, package lock and demonstration guide.

The fastest evaluation uses npm ci followed by npm run dashboard.
No keys are required for the sample journey. For live text extraction
configure Gemini or Groq in the dashboard environment as described in
README.md. The dashboard works independently of Eve. To inspect the
agent without provider keys, run npm run verify:agent. The image route
requires Gemini in the dashboard
server environment. Never submit a credential or a real family record.

The package is built with git archive from tracked source. It excludes
generated output, installed dependencies, local secrets and user uploads.
The sample PDFs can be recreated through the dashboard.
The optional hosted family area can be tested locally with simulated
accounts using npm run build:testing followed by npm run test:family.
No live WhatsApp setup is required for the submission.
