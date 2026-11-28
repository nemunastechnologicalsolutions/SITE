# Official contact update — 2026-10-20

The owner-supplied contact information is now configured once in `src/config.ts`:

- Email: `NemunasTechnologicalSolutions@gmail.com`
- Email URI: `mailto:NemunasTechnologicalSolutions@gmail.com`
- Phone display: `(732) 239-3230`
- Phone URI: `tel:+17322393230`
- Website: `https://nemunasts.com`

## Updated areas

- Contact page prominently displays email, phone, and website.
- Footer on all pages displays clickable email and phone.
- Shared contact CTA, including the Services page, offers the same direct links.
- “Coming soon” and unavailable-channel text has been removed from rendered content.
- Contact SEO description and its Open Graph description include the verified details.
- Organization/ContactPoint JSON-LD on indexable pages contains the exact email,
  international telephone number, official website, legal name, and genuine logo.
  The Contact page is identified as a ContactPage. No address, office, hours,
  social profile, or other unsupported contact information has been added.
- README and the historical launch review now reflect resolution of the contact blocker.

The existing dark design, logos, colors, motion, navigation, and page structure are
preserved. A reusable ContactDetails component and narrow-screen wrapping prevent
long email addresses from overflowing the existing columns.

## Verification

- Astro/TypeScript check: zero errors, warnings, or hints.
- Production build passes: five static pages, custom 404, and sitemap.
- Browser review of all five pages at 320, 390, 600, 820, 1024, and 1440 pixels:
  30 page/viewport combinations, no horizontal overflow or stale contact notices.
- 120 contact-link clicks verified exact mailto/tel targets; keyboard activation
  also checked on mobile-sized Contact. Browser handlers were intercepted during
  testing so no email was sent and no call was placed. Actual email/telephone
  client availability depends on the visitor's device configuration.
- Structured data parses correctly and matches the visible information; no invented
  address is present. Contact metadata and website link match the supplied details.
- Contact and Services automated accessibility checks pass with no violations.
- Production security headers were applied during testing; no browser JavaScript
  or CSP errors were observed. Desktop/mobile Contact screenshots were visually reviewed.
- No contact form exists; the site makes no claim that a form submission is delivered.
  Direct email and phone links are the active contact options.

No site dependencies were added. Nothing was deployed, and DNS was not modified.
Local review remains at http://localhost:4321/contact/; use `npm run dev` if the
server is stopped. Temporary browser tests/screenshots are in ignored `.qa/`.

## Source files changed

- `src/config.ts`
- `src/components/ContactDetails.astro` (new)
- `src/components/Footer.astro`
- `src/components/ContactCTA.astro`
- `src/pages/contact.astro`
- `src/layouts/Layout.astro`
- `src/styles/global.css`
- `README.md`, `LAUNCH-REVIEW.md`, `FILES.md`, and this report
