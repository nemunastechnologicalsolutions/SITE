# Request a Solution

> Historical implementation notes. Earlier implementations used Resend and Formspree. The current public inquiry form uses Cloudflare Pages Functions and D1. See the [current deployment instructions](OPERATIONS/DEPLOYMENT.md).

`/request-a-solution/` reuses the NTS layout, colors, panels, and contact details.
The homepage’s primary button and Contact page link here. Required fields:
business name, email, US ZIP/ZIP+4, service, scope, and desired timing.
AI phone answering also requires call coverage (after hours, team busy, or both)
and one or more tasks (common questions, messages, routing). Other services do
not submit hidden phone details. All inquiries go to
`nemunastechnologicalsolutions@gmail.com`, from the shared `src/contact.js`.
The visitor’s email is Reply-To. Requests are plain text, validated on the server,
and success is returned only after the email provider accepts the message.
Errors preserve entered details. Provider acceptance does not prove inbox receipt.

## What must be connected before going live

There was no existing form backend or email credential in this checkout. No real
email has been sent or inbox receipt verified. The new handler returns HTTP 503
with a direct-email fallback until its two runtime settings are supplied.

1. Use a Cloudflare Pages deployment that includes `functions/api/request-solution.js`
   alongside the Astro build (`npm run build`, output `dist`). Git-integrated Pages
   deployment bundles Functions; a static-only upload of `dist` does not. If using
   another host, port the handler to its server runtime and preserve the same URL.
2. Create a Resend account and verify an owned sending domain, for example
   `nemunasts.com`, by adding the exact SPF/DKIM records Resend supplies to its DNS.
   Gmail stays the recipient; you cannot verify `gmail.com` as your sender domain.
3. Create a Resend API key with sending permission for that verified domain.
   In Cloudflare Pages → Settings → Variables and Secrets, add:
   - `RESEND_API_KEY`: secret containing the sending API key.
   - `REQUEST_FROM_EMAIL`: a verified-domain sender such as
     `NTS <requests@nemunasts.com>` (only after domain verification).
   Configure the intended preview and production environments and redeploy.
   Never put API keys in public Astro variables, browser code, or version control.
4. Submit one clearly labeled test per service from the deployed preview. Check
   Resend delivery status and the NTS Gmail inbox/spam folder. For the AI test,
   confirm the message includes `Call coverage: Both` and all selected tasks.
   Reply to verify Reply-To. This is the outstanding real-delivery test.

References: [Resend sending API](https://resend.com/docs/api-reference/emails/send-email),
[domain verification](https://resend.com/docs/dashboard/domains/introduction), and
[Cloudflare runtime settings](https://developers.cloudflare.com/pages/functions/bindings/).
No deployment, DNS change, or external account setup was performed.

## Test each service locally without sending email

Use Node 22.22+ and run:

```sh
npm run test:requests
npm run build
npm run preview:requests
```

Open http://localhost:4321/request-a-solution/ (stop any other server on port 4321).
The local capture preview serves `dist` and the actual handler with a fake email
transport. Each accepted request prints its recipient, Reply-To, subject, and full
body in the terminal under `LOCAL CAPTURE — NO EMAIL SENT`. Its success response
simulates provider acceptance; nothing arrives in Gmail.

Use business `Local Test Business`, email `owner@example.com`, ZIP `70501`, timing
`Within a month`, and scope `LOCAL TEST — please disregard` for each request:

1. Select **Website project** and submit. Confirm the terminal message includes
   that service and every shared field, addressed to the NTS Gmail inbox.
2. Select **On-site IT installation** and submit. Confirm the service and shared
   fields in the captured message; there should be no phone coverage or tasks.
3. Select **Set up AI phone answering**. Choose **Both** and check **Answer common
   questions**, **Take messages**, and **Route calls**. Submit. Confirm the same
   recipient plus `Call coverage: Both` and all three tasks in the captured body.

4. Select **Other**, describe the requested service in **Project scope**, and submit.
   Confirm `Service: Other`, the scope, and the same NTS recipient in the capture.

Also select AI without any task: browser validation must prevent submission.
Switch from AI to another service: the phone fields disappear and cease being
required. Ctrl+C stops the preview. `npm run dev` and `npm run preview` alone serve
Astro pages but do not run Cloudflare Pages Functions.

`npm run test:requests` verifies all four email payloads against a mocked provider,
including the complete AI details, and checks invalid fields, cross-origin requests,
unconfigured delivery, provider rejection, and network failures. It does not test
Gmail delivery or browser layout.
