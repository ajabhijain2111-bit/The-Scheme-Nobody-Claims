# Family accounts and reminders

## Try it

1. Open [My family](https://haqmitra-family-demo.intentcrystal64.chatgpt.site/?family=1) and sign in with ChatGPT. Anyone can continue using guest chat without signing in.
2. Create a family, then choose **Add family member**. Use an invented nickname such as Dadi. For the demo, choose Yes for age 60 or older and no existing pension. Save to see a potential senior pension match.
3. Add a document and its printed expiry date. Under **Applied scheme**, choose a scheme or enter a short title and its confirmed renewal date. Blank dates remain unknown. The app cannot check a government application or infer renewal obligations. Edit the date after renewal.
4. Each profile is screened independently against five invented schemes. An application already tracked under its exact catalogue name appears under applications instead of new matches. The inbox displays dates within 30 days, past dates and dates that need checking. Dates use the India calendar day.
5. To share all records, create a one-use code. Give it privately to someone you trust. It expires in 15 minutes. A new code cancels the previous one. They sign in separately, enter a nickname and join as a viewer. Each login belongs to one family. Owners can revoke viewers. Viewers can leave. Revocation blocks new access but cannot recall information someone already viewed or downloaded.
6. Sign out on shared phones. **Delete family** removes the shared records, invitations and linked notification settings for everyone. **Reset** only clears the current dashboard.

Use fictional information only. This is a pilot. Do not store identifiers,
real names, images or bank details. The account stores a site-scoped login
ID, nicknames, selected facts and dates. Guest messages and uploads are
not saved to the account. The public dashboard uses local chat rules.

## Policy updates

The inbox reads the [Press Information Bureau](https://www.pib.gov.in/allRel.aspx?reg=3&lang=1)
release list at most once an hour on demand. It filters English titles for
benefit topics and links to the original announcements. This can miss
policies and include related news. It does not cover every state, certify
eligibility or automatically change the demo rules. Recent cached notices
remain available if the source cannot be reached.

## WhatsApp activation

WhatsApp remains unavailable until the operator supplies Meta Business
Platform settings and enables a daily job. No messages were sent during
development. Follow the [WhatsApp business policy](https://business.whatsapp.com/policy)
on opt-in and approved templates. The operator is responsible for provider
pricing, privacy notices and appropriate approval before real use.

1. Configure a business sender in [Meta for Developers](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview).
   Get approval for a template with no variables, in the intended language.
   Explain that an update is available and include the fixed
   [family inbox link](https://haqmitra-family-demo.intentcrystal64.chatgpt.site/?family=1).
   Do not include member details. Obtain the appropriate approval for
   policy updates as well as reminder notifications before enabling delivery.
2. Set the **hosted Site** environment, never public variables or Git files.
   Set WA_NUMBER to the business phone with country code, digits only.
   Set WA_PHONE_ID, WA_GRAPH_VERSION (supported version including v),
   WA_TEMPLATE and WA_LANGUAGE. Store WA_TOKEN, WA_APP_SECRET,
   WA_VERIFY_TOKEN and DIGEST_SECRET as secrets. Use independent random
   verification and job secrets. The AI keys cannot be used here.
3. Configure the Meta messages webhook at
   https://haqmitra-family-demo.intentcrystal64.chatgpt.site/whatsapp-hook
   with the same verification token. The Worker validates signatures.
   Test with an authorized sandbox number. Send the generated START
   message within 10 minutes, then check the connection. Each user
   connects their own WhatsApp. Reply STOP or disconnect to remove
   the stored number. Removing family access also removes the subscription.
4. After verifying consent and template delivery, schedule
   `node scripts/send-digest.mjs` daily, for example at 09:00 Asia/Kolkata,
   on a trusted scheduler with DIGEST_SECRET and the explicit switch
   `HAQMITRA_SEND_REMINDERS=true`. Without that switch the runner exits
   without a network request. The endpoint uses
   the hosted token and returns counts only. It checks for newly seen
   matches, headlines and deadline windows starting 30, 14, 7, 3 and 1
   days before the date, on the date and one day after it. A missed
   run catches up once in the current window. Removing or reordering
   entries alone does not trigger a message. The message directs
   users to the private inbox. Acceptance does not confirm delivery.
   Monitor failures and rerun failed jobs. No schedule is active yet.

The inactive template `hosting/daily-reminders.yml.example` is outside
the GitHub Actions workflow directory. To use it later, put the runner
and the template as `.github/workflows/daily-reminders.yml` on the default
branch. Keep DIGEST_SECRET in Actions secrets and enable the repository
variable HAQMITRA_SEND_REMINDERS only when ready. Leave the Meta credentials
on the hosted Site. Use just one scheduler.

## Hosting and verification

The main application and public Site use separate builds. Run
`npm run build:testing`. In the existing Sites source checkout, retain the
project ID and D1 binding DB, without a static manifest field. Refresh
`client/` from the contents of `.test-site/out/`. Copy the contents of
`hosting/`, `lib/screen.ts`, `lib/household.ts` and `data/fictional.json`
to the checkout root. Preserve migrations. Run `node build.mjs` there
with Node 24. Use the Sites deployment workflow to package the Worker.
Never expose the Worker independently of Sites' identity boundary.
To verify the family flow from the submission folder, run
`npm run build:testing` followed by `npm run test:family`. The second
command builds a local Worker with simulated identities and in-memory
SQLite. It uses an installed Edge browser or Chrome with BROWSER_CHANNEL
set to chrome. It requires no hosting credentials or separate checkout.
Local app links open the hosted account area. Local answers stay local.
