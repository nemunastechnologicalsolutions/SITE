# NTS website deployment and inquiry operations

The existing GitHub repository is `nemunastechnologicalsolutions/SITE`. The existing Cloudflare Pages project is `nts-website`, with production branch `main` and domain `nemunasts.com`. Keep the existing DNS and project. Use Node 22.22 or newer, build command `npm run build`, and output directory `dist`. The public site is static Astro. Root `functions/` serves `/api/*`.

## Local development and tests

```sh
npm ci
npm run check
npm run test:requests
npm run test:quotes
npm run test:inquiries
npm run build
npm run preview -- --port 4321
```

Open `http://localhost:4321/`. Use `npm run dev` while editing. The default build shows the inquiry form with submission disabled and the business contact details if a Turnstile site key is absent. Astro preview serves static files. The inquiry test runs the production migration and SQL against in-memory SQLite on Node, with mocked Turnstile and Resend. It creates no provider traffic.

## Inquiry architecture

`/contact/` accepts allowlisted service preselection. It submits URL-encoded POST data to the same-origin Pages Function `/api/inquiries`. The function caps the body, validates fields, rejects honeypot hits, verifies the Turnstile token and its hostname/action, and performs a parameterized atomic database insert. The same normalized inquiry from the same connection receives the existing reference ID during the 15-minute retry window. The database accepts at most five distinct inquiries in that window per keyed connection hash. The application does not store raw IP addresses. If protection or storage is unavailable, intake fails closed. Configure an additional Cloudflare rate-limiting rule for POSTs to `/api/inquiries` at the edge where available, to limit abusive traffic before Function and Turnstile processing.

D1 is the system of record. The function returns a UUID only after durable write, and stores UTC timestamp, category, structured JSON, and stage `new`. Future CRM ingestion can use the UUID as its external key and map stages independently. Optional Resend email is queued after storage via Pages `waitUntil`. Notification status is `pending`, `accepted`, `failed`, or `unconfigured`. Acceptance concerns the provider API. It is not proof the designated inbox received the message. Email failure leaves the inquiry in D1.

Prior public request URLs redirect to Contact. Existing API endpoints remain for legacy clients. Keep their current runtime settings while they are still in use. The new form does not depend on Formspree.

## Cloudflare configuration for the approved release

1. Create separate free-tier D1 databases for Preview and Production in the existing Cloudflare account. With authenticated Wrangler, run the checked-in schema for each database:

   ```sh
   npx wrangler d1 execute nts-inquiries-preview --remote --file=migrations/0001_inquiries.sql
   npx wrangler d1 execute nts-inquiries-production --remote --file=migrations/0001_inquiries.sql
   ```

   Use the actual database names if different. In **Workers & Pages → nts-website → Settings → Bindings**, add a D1 database binding named `INQUIRY_DB` in each environment and select its matching database.

2. Create a managed Turnstile widget for each environment. Use the exact project preview hostname (or stable preview alias) and the production domain `nemunasts.com` on the respective widget. The verification action is `inquiry`. Set the following in Pages. Preview and production should have separate credentials and databases.

   | Setting | Location and value |
   | --- | --- |
   | `NODE_VERSION` | Build variable, `22.22.1` or newer compatible release |
   | `PUBLIC_INQUIRY_TURNSTILE_SITE_KEY` | Build variable, the widget public site key |
   | `INQUIRY_TURNSTILE_SECRET_KEY` | Encrypted Function secret, the matching widget secret |
   | `INQUIRY_HASH_SECRET` | Encrypted Function secret, at least 32 random characters, e.g. generated with `openssl rand -hex 32` |
   | `RESEND_API_KEY` | Optional encrypted Function secret for notifications |
   | `REQUEST_FROM_EMAIL` | Optional approved sender address on an existing verified Resend domain |
   | `INQUIRY_TO_EMAIL` | Optional authorized internal recipient. Required together with both Resend settings to enable notifications. |
   | `PUBLIC_GOOGLE_SITE_VERIFICATION`, `PUBLIC_NTS_ANALYTICS` | Existing optional Build variables |
   | `NTS_ANALYTICS` | Existing optional Analytics Engine binding |

3. With release authorization, open a clean checkout of the existing repository, fetch `main`, and apply the reviewed patch. From that checkout run:

   ```sh
   git fetch origin
   git switch -c corporate-expansion origin/main
   git am /home/ntsdev/projects/nts-website/corporate-expansion.patch
   git push -u origin corporate-expansion
   ```

   Open the Pages preview. The patch was prepared on `a94adec`; resolve any newer upstream changes before pushing. Confirm Cloudflare still treats `main` as the production branch.
4. On Preview, use only founder-controlled test data and recipients. Submit one labeled test and confirm the on-screen reference ID and D1 row. If notifications are configured, confirm receipt in the intended inbox and inspect Reply-To. Check spam rejection, mobile navigation, and old URL redirects. Never use a prospect address for testing.
5. After founder approval, merge to `main` and monitor the existing Pages deployment. Check the production routes, submission, admin record, and email if enabled. To roll back, use the Pages deployment rollback. Preserve D1 records during rollback.

## Administrative retrieval and privacy

Use the Cloudflare dashboard's D1 Console for the bound database with an authorized account and limited permissions. There is no public inquiry lookup. Review references and notification status first, then inspect a specific record only when needed:

```sql
SELECT id, created_at, service, category, stage, notification_status
FROM inquiries
ORDER BY created_at DESC LIMIT 25;
```

Look up a known reference by `id` in the Console to view its payload. Inspect pending or failed notifications in D1 and the provider dashboard, and arrange internal follow-up where needed. Review account access, retention and deletion practices, privacy copy, and terms with the founder before production. Avoid exporting inquiry payloads unless necessary and authorized. Use verified corporate social profiles when supplied. See [portfolio management](PORTFOLIO.md).

[Pages D1 bindings](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases) · [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/) · [Turnstile verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
