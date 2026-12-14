# WEARESANE Production & Media portfolio

The portfolio renders on `/production/` when `src/content/production-portfolio.json` contains approved work. The current empty array deliberately hides the section. Only add work NTS has permission to publish. Confirm consent, licensing, client approval, and any usage or location restrictions before adding it.

1. Put original or authorized photography in `src/assets/portfolio/`. Use flat filenames with letters, numbers, hyphens, or underscores. Accepted formats are `.jpg`, `.jpeg`, `.png`, `.webp`, and `.avif`. Use web-ready masters, preferably at most 2400 pixels on the long edge, and strip location metadata before adding them.
2. Put short web-ready `.mp4` (H.264/AAC) or `.webm` videos in `public/media/portfolio/`. Use the same filename rules. Keep individual files below the Pages asset size limit. Put optional `.jpg`, `.jpeg`, `.png`, `.webp`, or `.avif` posters and WebVTT caption files (`.vtt`) in that directory. Supply captions for meaningful speech or audio, and include a description or transcript when the content requires it.
3. Add an object per item to the JSON array. Choose one of Property, Commercial, Portrait, Automotive, Events, Music, or Cinematic. Array order determines display order. These examples describe the schema. Add entries only once the corresponding authorized files are present.

```json
[
  {
    "type": "image",
    "file": "approved-interior.jpg",
    "category": "Property",
    "title": "Apartment interior",
    "alt": "Living area and kitchen seen from the entry",
    "description": "Optional project context."
  },
  {
    "type": "video",
    "file": "approved-recap.mp4",
    "category": "Events",
    "title": "Event recap",
    "width": 1920,
    "height": 1080,
    "poster": "approved-recap.webp",
    "captions": "approved-recap.vtt"
  }
]
```

Images require category, filename, type, and meaningful alt text. Videos also require a title and intrinsic width and height. Title and description are optional for images. Descriptions are optional for both. The build rejects missing media references and invalid metadata. Astro generates WebP variants; thumbnails load lazily. Photo links support keyboard-accessible enlargement and return focus after closing. Video controls are visible, and clips never autoplay.

Run `npm run check`, `npm run build`, and `npm run preview`. Open `/production/`, check image framing and alt text, keyboard focus and Escape, and video captions and playback. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
