# NTS launch-readiness review — 2026-10-20

Historical readiness review. The contact blocker below has since been resolved
with owner-supplied email and phone information; see `CONTACT-UPDATE.md`.

The existing static website was reviewed without redesigning it. All four supplied
brands are integrated. The production build works, but the contact channel is
still incomplete, so launch should wait for verified contact information.
No deployment, DNS change, or edits to another project were performed.

## Changes in this review

- Both navigation and footer now use the actual supplied transparent NTS standalone
  emblem at every screen width. The approved white-background corporate lockups
  remain in `public/brand/` for reference and are not selected by either component.
  All responsive header/footer sources are transparent WebP derivatives of
  `NTS_N_Transparent.png`. No logo shape or color was changed.
- Removed “Louisiana roots,” “Rooted in Louisiana,” and other geographic marketing
  copy from Home, Contact, the shared footer, metadata, and the social preview.
  The factual “based in Louisiana” statement remains on About, including its SEO
  description. The configured base location is retained internally.
- Updated brand documentation to reflect actual header/footer behavior.
- No scrolling workaround was added: duplicated text or unstable scrolling was
  not reproducible in browser testing.

## Readiness findings

| Area                 | Result                                                                                                                                                                                                                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NTS identity         | Genuine transparent emblem in header/footer on all pages, Home, About, favicon and social preview. No white rectangular logo background in the rendered header/footer.                                                                                                                                                             |
| AVENOR               | Approved artwork, Intelligent Hardware category, In development status, scoped orange `#FF6A00` / red `#D6341F` identity.                                                                                                                                                                                                          |
| VEYRA                | Approved artwork, Artificial Intelligence category, Early software prototype status, scoped purple `#8A5CFF` / violet `#B983FF` and blue accents.                                                                                                                                                                                  |
| WEARESANE            | Supplied monochrome artwork retained. Link targets `https://wearesane.co/` with safe new-tab attributes and an accessible announcement.                                                                                                                                                                                            |
| Missing assets       | None required for current brand integration. No rendered temporary wordmarks or geometric logo placeholders found.                                                                                                                                                                                                                 |
| Local links          | No broken internal links, buttons, assets, responsive image sources, or fragment destinations found.                                                                                                                                                                                                                               |
| External destination | WEARESANE returned HTTP 403 with `cf-mitigated: challenge` to the automated request. This is a Cloudflare bot challenge, not evidence of a missing page. Verify normal visitor access before launch; the configured URL was preserved.                                                                                             |
| Contact              | **Launch blocker:** no verified public contact channel has been supplied. Email, phone and address are blank in configuration, and Contact shows “Contact details coming soon.” A real inquiry channel is needed before the contact CTAs can fulfill their purpose. Phone/street address are optional; neither should be invented. |
| Early-stage content  | Product/prototype statuses are explicit. No invented clients, achievements, release dates, certifications, or contact details found. Founder biography remains optional rather than fabricated.                                                                                                                                    |

## Checks performed

- Astro/TypeScript check: **zero errors, warnings, or hints**.
- Successful static production build: five pages, custom 404, and sitemap.
- Main branding/browser regression: **75 page/viewport combinations**, **270 image
  decodes**, and **207 actual internal link/button clicks** across desktop, tablet,
  and phone. No text intersections or horizontal overflow found.
- Following the final footer and geographic-copy updates, **20 further page/viewport
  checks** at 320, 390, 820, and 1440 pixels verified both transparent logo sources,
  logo decoding, responsive layout, and About-only public Louisiana references.
- Ventures checked in normal/reduced-motion modes at **56 scroll positions and
  viewport combinations**. Heading counts, section text, positions and sizes remain
  stable. Hover transitions and smooth scrolling respect reduced motion.
- **24 axe-core audits** across all pages including the custom 404, mobile/tablet/
  desktop, and the open mobile menu: **zero automated violations** for the selected
  WCAG A/AA and best-practice rules. Gradient contrast requires manual review;
  affected content colors were checked against a conservative brightest-background
  bound and pass AA contrast. Decorative diagram labels are hidden from assistive
  technology. This is not a complete accessibility conformance certification.
- Keyboard skip link, menu activation, navigation focus, Escape dismissal/focus
  return, breakpoint reset, and visible focus behavior checked in Chromium.
- Production output served with the intended Cloudflare headers: **15 page/viewport
  checks**, mobile navigation, and venture anchors pass. Delayed logo decoding
  produced no measured section layout shifts; no JavaScript or CSP errors found.
- SEO: five unique titles/descriptions, HTTPS canonicals, matching Open Graph URL,
  social-image metadata and asset, favicon/Apple icon, document language, viewport,
  semantic main heading, 404 noindex, five-page sitemap, and robots sitemap reference.
- Images: explicit reserved dimensions, contained proportions, responsive WebP
  sources, eager header/lazy footer and venture assets. All 13 optimized variants
  are present with recorded dimensions. Original artwork is retained unchanged;
  no new website dependencies were added. Accessibility tooling is ignored in `.qa/`.
- Desktop/mobile screenshots visually confirm transparent header/footer artwork
  and removal of Louisiana marketing language.

## Remaining validation limits

Chromium was used; Safari, Firefox, real-device rendering, and full assistive-
technology testing remain unverified. Live-domain TLS, hosting configuration and
DNS were intentionally not changed or validated as a deployment. The WEARESANE
Cloudflare challenge needs a normal-browser check before launch.

The website is available locally at **http://localhost:4321/**. If needed, start
it with `npm run dev`; README includes the WSL-specific npm invocation.

Detailed local browser artifacts are under ignored `.qa/`, including
`launch-a11y.json`, `launch-home-desktop.png`, and `launch-home-mobile.png`.
