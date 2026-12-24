# 🌙 PDF Dark

> Convert any PDF to dark mode — entirely in your browser. No upload, no signup, free.

**Live:** [pdfdark.org](https://pdfdark.org)

PDF Dark is a free, open-source suite of 100% browser-side PDF tools powered by **Mozilla PDF.js**, **pdf-lib**, **OffscreenCanvas**, and a local **Web Worker** — your files never leave your device and work offline after page load (verify in DevTools → `F12` → Network: 0 upload requests).

## Tools on pdfdark.org

| Tool | URL | Key Specs |
|---|---|---|
| **PDF Dark Mode Reader** | [pdfdark.org](https://pdfdark.org/) | 4 themes (Midnight, Sepia, Solarized, OLED `#000000`), Darkness/Warmth sliders, Auto photo preservation, no upload |
| **Invert PDF Colors** | [pdfdark.org/invert-pdf-colors](https://pdfdark.org/invert-pdf-colors) | Light → Dark & Dark → Light (Print `#FFFFFF`), direct vector color-stream rewrite keeps selectable text, no watermark |
| **PDF to Black and White** | [pdfdark.org/pdf-to-black-and-white](https://pdfdark.org/pdf-to-black-and-white) | Pure 2-color B&W (`#000000`/`#FFFFFF`) with live 1–254 threshold preview + Grayscale, up to 2x (16 MP) |
| **Deskew PDF** | [pdfdark.org/straighten-pdf](https://pdfdark.org/straighten-pdf) | Auto per-page text-line tilt detection (±0.2° to ±6.8°) + ±10.0° (0.1° step) manual slider, corner-safe margins, no hourly cap |
| **Whiten PDF Background** | [pdfdark.org/whiten-pdf-background](https://pdfdark.org/whiten-pdf-background) | 0–100% scan whitening slider, colored stamps & highlights protection (>18% saturation) ON by default, 144/72 DPI |

Also available in Spanish ([/es](https://pdfdark.org/es), [/es/invert-pdf-colors](https://pdfdark.org/es/invert-pdf-colors)), Portuguese ([/pt](https://pdfdark.org/pt), [/pt/invert-pdf-colors](https://pdfdark.org/pt/invert-pdf-colors)), and German ([/de](https://pdfdark.org/de), [/de/invert-pdf-colors](https://pdfdark.org/de/invert-pdf-colors)).

## Why this exists

Reading long PDFs at night meant either staring at a bright white page or uploading sensitive documents (research papers, contracts, medical records) to "PDF dark mode" services I didn't fully trust. The "invert colors" toggles in existing tools also wreck photos and charts — turning portraits into negatives and graphs into noise.

So PDF Dark was built around two non-negotiable defaults:

1. **Nothing leaves your browser.** Verify it yourself in DevTools → Network.
2. **Images keep their original colors.** Only text and UI elements get themed.

## Features

- **100% browser-side** — file processed via File API + Web Worker + OffscreenCanvas
- **Image preservation** — saturation classifier keeps photos and charts in original colors
- **Real PDF output** — image-based PDF, opens dark in any reader (Kindle, iPad, Acrobat, Preview)
- **4 dark themes** — pick your preferred contrast
- **No signup, no tracking** — Sentry runs only on errors, with full content masking
- **Mobile support** — works on iOS Safari and Android Chrome
- **Free** — and intends to stay that way

## How it works

```
Drop PDF
  → PDF.js parses each page to canvas
  → Web Worker classifies pixels by saturation
       ├─ saturated pixels (images, charts)  → preserved
       └─ low-saturation pixels (text, UI)   → inverted / themed
  → pdf-lib stitches a new PDF
  → User downloads
```

The saturation classifier runs on `OffscreenCanvas` inside a Web Worker, so the UI thread never blocks even on large PDFs.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- [PDF.js](https://github.com/mozilla/pdf.js) — Mozilla's open-source PDF parser
- [pdf-lib](https://github.com/Hopding/pdf-lib) — for assembling the dark output
- [Tailwind CSS 4](https://tailwindcss.com)
- [Sentry](https://sentry.io) — errors only, with `maskAllText` / `maskAllInputs` / `blockAllMedia`
- Hosted on [Cloudflare Workers](https://workers.cloudflare.com) (static export)

## Privacy

Your PDF never leaves your browser. The conversion uses only:

- File API (local file read)
- Web Worker (off-main-thread processing)
- OffscreenCanvas (per-pixel manipulation)
- Blob + `URL.createObjectURL()` (download trigger)

Verify yourself: open DevTools → Network → drop a PDF. **No upload requests appear.**

Error monitoring via Sentry runs only when something breaks. Session replays mask all text, inputs, and media — so error reports show structure but never content.

See [Privacy](https://pdfdark.org/privacy) for the full policy.

## Local development

```bash
git clone https://github.com/1436941541/pdf-dark.git
cd pdf-dark
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To enable Sentry locally, copy `.env.local.example` to `.env.local` and add your DSN.

## Project structure

```
app/
  page.tsx                       Tool: in-browser dark mode reader
  invert-pdf-colors/             Tool: invert colors & download the new PDF
                                 (was /converter until Aug 2026 — merged)
  blog/                          Guides, one dir per post (see lib/variants.ts)
  about/, privacy/, terms/       Legal / about
  changelog/                     Release history
  sitemap.ts, robots.ts          SEO infrastructure
components/
  drop-zone.tsx                  File input + drag-and-drop
  converter.tsx                  Reader orchestrator (drop zone + viewer)
  downloader.tsx                 Convert & download flow; theme/image defaults
                                 are props so tool pages can start differently
  pdf-viewer.tsx                 Render + dark pass + in-browser reading
lib/
  dark-color.ts                  Color mapping + per-image classifier
  build-dark-pdf.ts              Rebuilds the output PDF
  themes.ts                      Theme background definitions
  variants.ts                    Blog post registry (drives sitemap + cross-links)
  site.ts                        Canonical URL helper
```

## Contributing

Issues and PRs welcome — especially:

- Edge cases that break the algorithm (weird embedded fonts, scanned PDFs)
- New theme presets
- Performance improvements for large PDFs (>50 MB)

For substantial features, please open an issue first to discuss the approach.

## License

[MIT](LICENSE)

## Contact

hello@pdfdark.org
