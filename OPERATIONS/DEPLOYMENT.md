# Commercial launch deployment and maintenance

Use the existing Cloudflare Pages project for nemunasts.com. Astro generates static pages in `dist/`. Pages Functions in the repository root handle quote requests, the legacy request endpoint, and optional first-party analytics. `public/_routes.json` restricts Functions invocation to `/api/*`. No Astro runtime adapter or paid package is required.

## Configuration

| Name | Location | Value |
| --- | --- | --- |
| `NODE_VERSION` | Pages build | Node 22.22.1, or a compatible version meeting `package.json` |
| `PUBLIC_TURNSTILE_SITE_KEY` | Pages build | Public key for the managed Turnstile widget. Blank leaves the form visible with submission disabled and directs visitors to email or phone. |
| `TURNSTILE_SECRET_KEY` | Pages encrypted runtime secret | Secret for the same widget. Server verifies action `quote` and the request hostname. |
| `RESEND_API_KEY` | Pages encrypted runtime secret | Sending-only Resend key scoped to the verified sender domain where available |
| `REQUEST_FROM_EMAIL` | Pages runtime variable | Approved sender on the verified Resend domain, e.g. `Nemunas <requests@notify.nemunasts.com>` |
| `REQUEST_TO_EMAIL` | Pages runtime variable | Optional single recipient for quote notifications. Defaults to the public NTS email in `src/contact.js`. |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | Pages build | Optional Google Search Console URL-prefix property HTML meta token value |
| `PUBLIC_NTS_ANALYTICS` | Pages build | Optional `true` enables first-party browser events and session campaign attribution. Default is off. |
| `NTS_ANALYTICS` | Optional Pages Analytics Engine binding | Bind to dataset `nts_commercial` to collect events. Omit outside production unless using a distinct preview dataset. |

Use separate Preview and Production variables and keys. Add the exact permitted hostnames to the matching Turnstile widget. Use a stable Pages preview branch alias so the preview hostname stays the same. Use a test inbox in preview. Keep real secrets in Pages encrypted variables and ignored `.dev.vars` for local Wrangler testing. Verify the Resend sending domain and publish the DNS records provided by Resend. Use a dedicated sending subdomain if needed to preserve existing mailbox DNS. [Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/) · [Resend domains](https://resend.com/docs/dashboard/domains/introduction) · [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/)

## Verification and release

1. In the real Git checkout, run `git status --short`. Preserve existing edits and create the review branch with `git switch -c commercial-launch`. Apply or transfer the reviewed files from this workspace if working from a source snapshot.
2. From the repository root with the required Node version, run `npm ci`, `npm run check`, `npm run test:requests`, `npm run test:quotes`, and `npm run build`. To build the fully configured form locally, supply the Preview widget site key at build time. To exercise Functions locally with Wrangler installed, run `npx wrangler pages dev dist` from the repository root. Use a widget permitted for the local hostname or test through the stable preview alias.
3. In **Workers & Pages → existing NTS Pages project → Settings**, keep the current Git integration, production branch, and custom domain. Confirm the repository root, **Build command** `npm run build`, and **Build output directory** `dist`. Set the Preview variables and bindings above. Confirm the branch is covered by Preview branch deployments and use Access if the preview should be private.
4. Commit reviewed files, then run `git push -u origin commercial-launch` and open a pull request against the existing production branch. Check the preview deployment and verify the quote response, real Turnstile verification, Resend acceptance and inbox receipt, and expected error cases. Check the header on the quote page includes the Turnstile CSP allowlist. Confirm the sitemap, canonical metadata, mobile layout, keyboard navigation, demo workflows, and analytics events.
5. Obtain explicit production approval. Set Production variables and bindings with the production widget, verified sender, and intended recipient. Merge to the existing configured production branch. Watch the Pages build until it succeeds, then run the same smoke checks on `https://nemunasts.com`. For Search Console, verify the URL-prefix property and submit `https://nemunasts.com/sitemap-index.xml`. If the project uses existing Direct Upload instead of Git integration, keep that workflow and only after approval run `npx wrangler pages deploy dist --project-name <existing-pages-project> --branch <configured-production-branch>` from the repository root. The CLI includes the root `functions/` directory. [Pages preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/) · [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/)
6. If the release breaks a production path, use the existing Pages deployment rollback and verify the domain and both request endpoints. Record the restored deployment and investigate provider settings, build output, or configuration before redeploying.

## Measurement

Data points use `blob1` for event, `blob2` for page path or selected service, and `blob3`–`blob7` for UTM source, medium, campaign, content, and term. Browser events honor Global Privacy Control and Do Not Track. Attribution uses tab-session storage for campaign slugs. Use tags like `utm_source=linkedin&utm_medium=organic&utm_campaign=commercial_launch`. Keep personal data out of tag values. Conversion is written by the server only after Resend accepts a quote notification, independent of page-view tracking. It represents provider acceptance. Monitor final delivery and bounce events in Resend. Browser events are directional and can be blocked or fabricated by a client.

Query through the Cloudflare Analytics Engine SQL API with a read-scoped token stored outside the website. Use a reporting query such as:

```sql
SELECT blob1 AS event, blob2 AS dimension, blob3 AS source,
       blob5 AS campaign, SUM(_sample_interval) AS events
FROM nts_commercial
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY blob1, blob2, blob3, blob5
ORDER BY events DESC
```

## Maintenance and recurring cost

Check deployments, provider quotas, bounce reports, and mailbox access regularly. Restrict lead access, avoid recording request bodies in logs, and confirm the operational retention schedule with the owner. Review package pricing and each vendor’s limits before campaigns. Run the pre-release checks again when updating dependencies, configuration, or DNS. If delivery is disrupted, remove the public Turnstile site key and rebuild to present the contact fallback while restoring the service.

Estimated incremental infrastructure is **$0/month within free-tier allowances**, excluding the existing domain and mailbox, optional paid plan upgrades, and telephony. Cloudflare Pages static requests are free while Pages Functions share the Workers Free quota of 100,000 requests per day. Turnstile has a free plan. Resend Free allows 100 transactional emails per day and 3,000 per month. Analytics Engine documents a Workers Free allowance of 100,000 data points and 10,000 read queries per day. Live voice, booking, and telephony costs depend on selected providers and usage. [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/) · [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) · [Resend limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits) · [Analytics Engine pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/)
