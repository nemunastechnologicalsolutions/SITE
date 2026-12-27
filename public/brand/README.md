# Approved NTS and venture brand assets

The supplied PNG originals are retained unchanged in this directory:

| Artwork                                    | Use                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `NTS_Horizontal_Logo_White_Background.png` | Approved full corporate lockup retained for reference; not used in the current header/footer. |
| `NTS_Full_Logo_White_Background.png`       | Approved stacked lockup retained for future use.                                              |
| `NTS_N_Transparent.png`                    | Header/footer at all screen sizes, homepage, About, favicon, and social preview emblem.       |
| `NTS_Original_Brand_Board.png`             | Brand reference retained; not downloaded by site visitors.                                    |
| `avenor-logo.png`                          | Official orange-red AVENOR artwork, including lettering and tagline.                          |
| `veyra-logo.png`                           | Official purple-blue VEYRA artwork, including lettering and tagline.                          |
| `wearesane-wordmark.png`                   | Current WEARESANE logo: the lowercase wordmark from wearesane.co with its light blue dot.     |
| `wearesane-logo.png`                       | Earlier brush-eye WEARESANE artwork, kept for reference; no longer used on the site.          |

`optimized/` contains responsive, lossless WebP delivery copies. Intrinsic image
sizes and crop bounds are recorded in `optimized/manifest.json`. Cropping removes
only wholly transparent margins, retaining all nontransparent pixels and a small
safety margin; no essential lettering, colors, or shapes have been removed or altered.
The originals remain authoritative. No CSS filters, recoloring, masks, or blend
modes are applied to the logos. Logo slots use `object-fit: contain`.

Corporate colors remain blue `#0057B8`, green `#1E8E3E`, and background `#0B1018`.
AVENOR accents are `#FF6A00` / `#D6341F`; VEYRA accents are `#8A5CFF` / `#B983FF`
with the supplied electric blue in its artwork. WEARESANE uses black
with the light blue `#89CFF0`. Venture accents are scoped to their sections/cards.

`src/config.ts` selects the artwork and venture metadata. `CorporateLogo.astro`
uses the supplied transparent standalone emblem at every breakpoint, so neither
header nor footer has an opaque white lockup background. `VentureLogo.astro` keeps full
venture artwork in consistently sized, responsive slots. Screen-reader alternative
text identifies each brand. Header artwork loads eagerly; footer and venture logos
load lazily. Image dimensions and CSS reserve space before images decode.

To regenerate delivery assets after approved original artwork changes:

```sh
node scripts/optimize-brand.mjs
npm run build
```

The manual optimizer uses Sharp from Astro's existing optional toolchain; no new
dependency was added. Normal builds consume committed web assets and do not need
to regenerate them. It also generates actual-emblem PNG favicons and the social
preview from `src/assets/social-card-template.svg`. Review regenerated artwork
before launch. No replacement logo is generated.
