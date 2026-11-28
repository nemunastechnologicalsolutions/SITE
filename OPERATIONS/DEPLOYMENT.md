# Deployment and maintenance

Nemunas uses the existing `nts-website` Cloudflare Pages project and the GitHub repository `nemunastechnologicalsolutions/SITE`. Astro builds static pages to `dist/`. The public form at `/request-a-quote/` posts to the existing Formspree endpoint `https://formspree.io/f/mzerqarn`. Its earlier public URL, `/request-a-solution/`, redirects there. The existing Pages API handlers remain available to old clients. Optional first-party analytics uses `/api/events`.

## Existing Formspree form

1. Open the existing form ending in `mzerqarn` in the Formspree dashboard. Confirm it is active and that submission email notifications go to the designated Nemunas inbox. Keep the provider's spam protection enabled. The form also sends the provider-supported `_gotcha` honeypot. The submitted `email` field supplies Reply-To.
2. If the form uses server-side validation rules, review the rules for the required `name`, `business`, `email`, `phone`, `service`, `budget`, `timeline`, and `message` fields. Use the email type for `email` and text for the rest, including the dropdowns. Additional fields vary by service. If an automation references old field names, update it to read `timeline` and `message`.
3. If Formspree domain restrictions are enabled, test from a permitted hostname. The production domain is `nemunasts.com`. A local hostname or Pages preview hostname may be filtered as spam under production restrictions. Keep the existing `strict-origin-when-cross-origin` referrer policy.
4. Make one labeled test submission from an allowed deployment with an email address you can check. Confirm the on-page success message, the entry in Formspree, receipt in the designated inbox, and that **Reply** addresses the test submitter. Checking only the page or dashboard does not verify email delivery.

[Formspree setup guide](https://formspree.io/ai) · [Reply-To](https://help.formspree.io/articles/building-your-form/email-reply-to-address) · [Honeypot](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering/) · [Domain restrictions](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain/)

## Cloudflare Pages release

1. In the Git checkout, branch from the current `origin/main`, apply the request-system changes, then run `npm ci`, `npm run check`, `npm run test:requests`, `npm run test:quotes`, and `npm run build`.
2. In **Workers & Pages → nts-website → Settings**, keep the current repository and production branch `main`. Set **Build command** to `npm run build` and **Build output** to `dist`. Leave **Root directory** blank. Set `NODE_VERSION` to `22.22.1` or a compatible version. The request form requires no Cloudflare secret or build variable. Retain existing API credentials if legacy clients still use them.
3. Push a review branch and open the Pages preview. Check the public form, mobile layout, and redirect. Confirm the quote page's CSP allows `https://formspree.io` for `connect-src` and `form-action`. Run the manual inbox check from an allowed hostname.
4. After approval, merge into `main` to trigger the production deployment. Wait for **Success**, then confirm the form and old URL at `nemunasts.com`. If anything fails, roll back to the previous Pages deployment and investigate its configuration or provider response.

Optional build variables are `PUBLIC_GOOGLE_SITE_VERIFICATION` and `PUBLIC_NTS_ANALYTICS=true`. For analytics, bind `NTS_ANALYTICS` to dataset `nts_commercial` in the desired Pages environment. See [Cloudflare Pages previews](https://developers.cloudflare.com/pages/configuration/preview-deployments/) and [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/).

## Measurement

Data points use `blob1` for event, `blob2` for page path or selected service, and `blob3`–`blob7` for UTM source, medium, campaign, content, and term. Browser events honor Global Privacy Control and Do Not Track. Attribution uses tab-session storage for campaign slugs. Use tags like `utm_source=linkedin&utm_medium=organic&utm_campaign=commercial_launch`. Keep personal data out of tag values. The browser logs a quote conversion after receiving a successful Formspree response. It sends only the selected service and campaign dimensions. Legacy API submissions still record acceptance from the server. Browser events are directional and can be blocked or fabricated by a client.

Query through the Cloudflare Analytics Engine SQL API with a read-scoped token stored outside the website. Use a reporting query such as:

```sql
SELECT blob1 AS event, blob2 AS dimension, blob3 AS source,
       blob5 AS campaign, SUM(_sample_interval) AS events
FROM nts_commercial
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY blob1, blob2, blob3, blob5
ORDER BY events DESC
```

## Maintenance

Monitor Formspree submission quotas, spam, and recipient access. Keep customer details out of analytics and application logs. Recheck the form, dashboard entry, designated inbox, and Reply-To after provider, DNS, delivery-rule, or deployment changes.
