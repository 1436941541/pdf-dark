import Image from "next/image";
import Link from "next/link";
import { Converter } from "@/components/converter";
import { BelowToolAd } from "@/components/below-tool-ad";
import { QuickSpecs, type QuickSpecRow } from "@/components/quick-specs";
import { Footer } from "@/components/footer";
import { ToolNavigation } from "@/components/tool-navigation";
import { IconLock, IconPalette, IconSmartphone } from "@/components/icons";
import { getSiteUrl } from "@/lib/site";
import { VARIANTS } from "@/lib/variants";

const FEATURED_BLOG_SLUGS = new Set([
  "pdf-dark-mode-chrome",
  "how-to-put-a-pdf-in-dark-mode",
  "scanned-pdf-dark-mode",
  "pdf-reader-dark-mode-comparison",
  "how-pdf-dark-mode-conversion-works",
]);

const FEATURED_VARIANTS = VARIANTS.filter((variant) =>
  FEATURED_BLOG_SLUGS.has(variant.slug),
);

const COMPARISON_ROWS: [string, string, string, string][] = [
  ["No install needed", "yes", "no", "yes"],
  ["Read in-browser before downloading", "yes", "no", "Varies"],
  ["Save as new PDF file", "yes", "no", "yes"],
  ["Photos keep original colors (not negatives)", "yes", "no", "no"],
  ["Text stays selectable & searchable", "yes", "no", "no"],
  ["Image control: Original / Auto / Invert", "yes", "no", "no"],
  ["Darkness & warmth sliders, saved into the file", "yes", "no", "no"],
  ["Works on iOS Safari", "yes", "no", "yes"],
  ["100% local (no upload)", "yes", "yes", "no"],
];

type FaqItem = {
  q: string;
  a: string;
  link?: { href: string; text: string };
};

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "How can I read a PDF in dark mode online without installing anything?",
    a: "Yes — free and without installing anything. Drop the PDF on this page to read it on a dark background right away, or invert its colors and download a copy with the dark theme written into the file.",
  },
  {
    q: "Is my PDF uploaded to your server?",
    a: "No. PDF Dark runs 100% in your browser. We literally don't have a server that receives your file.",
  },
  {
    q: "Can I read a large or long PDF in dark mode on my phone?",
    a: "The practical limit depends on your phone's available browser memory and the document's complexity, not just its file size or page count. Large scans and image-heavy PDFs can run out of memory. If loading is slow or fails, try a smaller or split copy, or use a computer.",
  },
  {
    q: "How can I read PDFs in dark mode on iPhone, iPad or Android?",
    a: "Open PDF Dark in Safari on iPhone or iPad, or in Chrome on Android. Choose a PDF from your device, select a dark theme and read it in the browser. No app installation or account is required, and your PDF is processed locally on your device.",
  },
  {
    q: "How is this different from a browser dark-mode extension?",
    a: "With PDF Dark, you open your PDF on this website and choose a reading theme, rather than installing a browser extension. The original file stays unchanged. If you want the dark colors to remain in other readers, use the separate converter to download a new copy.",
    link: { href: "/blog/pdf-dark-mode-chrome", text: "PDF Dark Mode in Chrome" },
  },
  {
    q: "Does PDF dark mode work with scanned documents?",
    a: "Yes. PDF Dark can darken scanned pages by processing the page image, without requiring OCR. This does not add searchable or selectable text to a scan that has no text layer. Photos within a full-page scan are recolored with the rest of the page, so check the preview. Original image mode leaves the whole scan unchanged.",
    link: {
      href: "/blog/scanned-pdf-dark-mode",
      text: "Scanned PDF Dark Mode",
    },
  },
  {
    q: "How do I read a PDF at night without eye strain?",
    a: "Open your PDF in PDF Dark and choose Midnight or OLED for a dark background with light text. Use the Darkness and Warmth sliders to adjust the page colors to your preference. You can read directly in the browser without downloading a converted copy.",
  },
  {
    q: "Can I read a PDF in dark mode without inverting its photos?",
    a: "Auto image mode aims to preserve photo colors while darkening text and page backgrounds; some bright images may be gently dimmed. If a photo looks wrong, choose Original to keep embedded images unchanged, or Invert to recolor them. A full-page scan is processed as one image, so photos inside that scan are recolored with the page unless you choose Original.",
    link: {
      href: "/invert-pdf-colors",
      text: "Invert PDF Colors",
    },
  },
  {
    q: "Can I change a PDF background to black?",
    a: "Yes. The OLED theme renders the background as pure black (#000) and text in light tones — near-white for regular body text — which is the most aggressive dark mode for PDFs. You can also download the PDF with that black background written in.",
  },
  {
    q: "Will reading in dark mode change my original PDF?",
    a: "No. Reading with PDF Dark does not overwrite or save changes to the file you selected. Themes, darkness, warmth and image settings change the view in your browser. If you want a PDF that stays dark in other readers, the separate Invert PDF Colors tool creates a new downloadable copy.",
    link: { href: "/invert-pdf-colors", text: "Download a dark copy" },
  },
];

function StructuredData() {
  const site = getSiteUrl();
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PDF Dark",
    alternateName: ["pdfdark", "pdfdark.org", "PDF Dark Mode Converter"],
    url: site,
    sameAs: [
      "https://github.com/1436941541/pdf-dark",
      "https://www.saashub.com/pdf-dark",
      "https://www.libhunt.com/r/pdf-dark",
      "https://devpost.com/software/pdf-dark",
      "https://www.producthunt.com/products/pdf-dark",
      "https://yunjie3.substack.com/p/stop-installing-pdf-dark-mode-extensions",
      "https://www.youtube.com/watch?v=ugLGDvqoSe0",
    ],
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any (browser-based)",
    screenshot: `${site}/compare/pdf-dark.png`,
    description:
      "Free, browser-side PDF dark mode and night mode converter. Read PDFs on a dark background right in your browser or download the themed file. Runs 100% locally — built for reading PDFs at night.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "100% browser-side conversion (no upload)",
      "Four themes: Midnight, Sepia, Solarized, OLED",
      "Photos keep their original colors — no film-negative images",
      "Per-image handling: Original, Auto (smart), or full Invert",
      "Output text stays selectable and searchable",
      "Read in the browser before downloading",
      "Download as new PDF",
      "Works on iOS Safari",
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}

function Mark({ v }: { v: "yes" | "no" | string }) {
  if (v === "yes") return <span className="text-amber-400 font-semibold">✓</span>;
  if (v === "no") return <span className="text-neutral-600">✗</span>;
  return <span>{v}</span>;
}

export default function Home() {
  return (
    <div className="flex flex-col flex-1 w-full">
      <StructuredData />
      <header className="w-full border-b border-neutral-800">
        <div className="max-w-5xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌙</span>
            <span className="text-lg font-semibold whitespace-nowrap">PDF Dark</span>
          </div>
          <ToolNavigation active="reader" />
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-6 pt-10 pb-14 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
            Read PDFs in Dark Mode
          </h1>
          <p className="mt-5 text-lg text-neutral-300 max-w-2xl mx-auto">
            Drop a PDF and read it on a dark background right here — pick a
            theme, tune darkness and warmth, and page through comfortably at
            night. The whole thing runs in your browser: no upload, no signup,
            no install.
          </p>

          {/* Trust badges — outline pill + stroke icon */}
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-800">
              <IconLock className="text-neutral-500" /> 100% Browser-side
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-800">
              <IconPalette className="text-neutral-500" /> 4 Themes
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-800">
              <IconSmartphone className="text-neutral-500" /> Works on Mobile
            </span>
          </div>

          {/* Reader — drop zone + full PDF viewer, reading only */}
          <div className="mt-8">
            <Converter />
          </div>

          <p className="mt-6 text-sm text-neutral-500">
            Want to keep the dark version?{" "}
            <Link href="/invert-pdf-colors" className="text-amber-400 hover:underline">
              Invert the colors and download the file
            </Link>
            .
          </p>
          <p className="mt-3 text-sm text-neutral-500">
            Need a grayscale or two-color copy instead?{" "}
            <Link href="/pdf-to-black-and-white" className="text-amber-400 hover:underline">Convert your PDF to black and white</Link>.
          </p>
          <p className="mt-3 text-sm text-neutral-500">
            Working with a gray or crooked scan?{" "}
            <Link href="/whiten-pdf-background" className="text-amber-400 hover:underline">Whiten the PDF background</Link>{" "}
            or{" "}
            <Link href="/straighten-pdf" className="text-amber-400 hover:underline">deskew PDF pages</Link>.
          </p>
          <BelowToolAd />
        </section>

        <QuickSpecs
          ariaLabel="PDF Dark Mode Reader quick specifications"
          rows={[
            {
              label: "Engine & Stack",
              value:
                "Runs 100% locally in your browser using Mozilla PDF.js, pdf-lib, OffscreenCanvas, and a background Web Worker. Open-source MIT code on GitHub.",
            },
            {
              label: "Privacy Verification",
              value:
                "Zero server uploads. Verify directly in DevTools (F12 → Network tab shows 0 file upload requests) or disconnect Wi-Fi after loading — conversion still runs offline.",
            },
            {
              label: "Themes & Photo Handling",
              value:
                "4 themes (Midnight, Sepia, Solarized, OLED #000000) with Darkness (50–100%) and Warmth (0–100%) sliders; Auto image mode preserves photographs in natural colors while darkening text and backgrounds.",
            },
            {
              label: "Reading & Export",
              value:
                "Read in-browser without altering your source file, or download a permanent dark-mode PDF via Invert PDF Colors (direct vector color-stream rewrite keeps sharp selectable text on compatible pages).",
            },
            {
              label: "Price & Limits",
              value:
                "100% free, no account, no watermark, no daily or page limit (bounded only by device browser memory).",
            },
          ] satisfies QuickSpecRow[]}
        />

        {/* Visual proof — original vs naive inversion vs PDF Dark */}
        <section
          id="compare"
          className="max-w-5xl mx-auto px-6 py-16 border-t border-neutral-900"
        >
          <h2 className="text-2xl font-bold mb-3 text-center">
            Dark mode shouldn&apos;t ruin your photos
          </h2>
          <p className="text-sm text-neutral-400 text-center mb-10 max-w-2xl mx-auto">
            The same page, three ways. A basic inverter flips every pixel, so
            photos come out as film negatives. PDF Dark darkens text and
            background but detects photos and keeps their colors.
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            <figure className="m-0">
              <div className="rounded-xl overflow-hidden border border-neutral-800">
                <Image
                  src="/compare/original.png"
                  alt="Original PDF page before dark mode conversion: black text on a bright white background with a full-color sunset photo"
                  width={720}
                  height={933}
                  sizes="(min-width: 640px) 33vw, 100vw"
                />
              </div>
              <figcaption className="mt-3 text-center">
                <div className="font-semibold text-neutral-100 text-sm">
                  Original PDF
                </div>
                <div className="mt-1 text-xs text-neutral-500">
                  A bright white page — fine by day, harsh at night.
                </div>
              </figcaption>
            </figure>
            <figure className="m-0">
              <div className="rounded-xl overflow-hidden border border-neutral-800">
                <Image
                  src="/compare/naive-invert.png"
                  alt="The same PDF page darkened by a naive pixel inverter: the background goes black but the sunset photo turns into a false-color film negative"
                  width={720}
                  height={933}
                  sizes="(min-width: 640px) 33vw, 100vw"
                />
              </div>
              <figcaption className="mt-3 text-center">
                <div className="font-semibold text-neutral-100 text-sm">
                  Basic inverter
                </div>
                <div className="mt-1 text-xs text-neutral-500">
                  Every pixel flipped — the sunset becomes a false-color
                  negative.
                </div>
              </figcaption>
            </figure>
            <figure className="m-0">
              <div className="rounded-xl overflow-hidden border border-amber-400/40">
                <Image
                  src="/compare/pdf-dark.png"
                  alt="The same PDF page converted to dark mode with PDF Dark: dark background, light text, and the sunset photo keeps its original colors"
                  width={720}
                  height={933}
                  sizes="(min-width: 640px) 33vw, 100vw"
                />
              </div>
              <figcaption className="mt-3 text-center">
                <div className="font-semibold text-amber-400 text-sm">
                  PDF Dark — Auto
                </div>
                <div className="mt-1 text-xs text-neutral-500">
                  Text and background go dark; the photo keeps its original
                  colors.
                </div>
              </figcaption>
            </figure>
          </div>
          <p className="mt-8 text-xs text-neutral-600 text-center max-w-2xl mx-auto">
            Left: the original page as rendered. Middle: the same page after
            a raw RGB pixel inversion — the method most basic tools use.
            Right: real output from this converter (Midnight theme, Auto
            image mode).
          </p>
          <p className="mt-4 text-sm text-center">
            <Link href="/invert-pdf-colors" className="text-amber-400 hover:underline">
              Invert your own PDF&apos;s colors →
            </Link>
          </p>
        </section>

        {/* Why us — separated by subtle background band */}
        <section
          id="why"
          className="w-full py-20 border-y border-neutral-900 bg-[#0e0e0e]"
        >
          <div className="max-w-4xl mx-auto px-6">
            <h2 className="text-2xl font-bold mb-3 text-center">
              PDF Dark vs Chrome extensions vs online tools
            </h2>
            <p className="text-sm text-neutral-400 text-center mb-10 max-w-xl mx-auto">
              There are a few ways to read PDFs in dark mode or night mode
              today—browser extensions, other online converters, native readers.
              Here&apos;s how each compares for everyday use.
            </p>

            {/* Desktop: full comparison table */}
            <div className="hidden sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800">
                    <th className="text-left py-3 px-4 font-medium text-neutral-500">
                      Feature
                    </th>
                    <th className="py-3 px-4 font-medium text-amber-400">PDF Dark</th>
                    <th className="py-3 px-4 font-medium text-neutral-500">
                      Chrome Extensions
                    </th>
                    <th className="py-3 px-4 font-medium text-neutral-500">
                      Other online tools
                    </th>
                  </tr>
                </thead>
                <tbody className="text-center">
                  {COMPARISON_ROWS.map(([feat, a, b, c]) => (
                    <tr key={feat} className="border-b border-neutral-900">
                      <td className="py-3 px-4 text-left text-neutral-200">{feat}</td>
                      <td className="py-3 px-4"><Mark v={a} /></td>
                      <td className="py-3 px-4"><Mark v={b} /></td>
                      <td className="py-3 px-4"><Mark v={c} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile: shared column headers + one card per feature */}
            <div className="sm:hidden" role="table" aria-label="PDF dark mode tool comparison">
              <div
                role="row"
                className="grid grid-cols-3 gap-2 px-4 mb-3 text-center text-xs"
              >
                <span role="columnheader" className="sr-only">
                  Feature
                </span>
                <span role="columnheader" className="font-medium text-amber-400">
                  PDF Dark
                </span>
                <span role="columnheader" className="font-medium text-neutral-500">
                  Chrome Ext.
                </span>
                <span role="columnheader" className="font-medium text-neutral-500">
                  Other tools
                </span>
              </div>
              <div role="rowgroup" className="space-y-3">
                {COMPARISON_ROWS.map(([feat, a, b, c]) => (
                  <div
                    key={feat}
                    role="row"
                    className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/40"
                  >
                    <p
                      role="rowheader"
                      className="font-medium text-base text-neutral-100 m-0 mb-3"
                    >
                      {feat}
                    </p>
                    <div role="presentation" className="grid grid-cols-3 gap-2 text-center text-base">
                      <span role="cell" aria-label={`PDF Dark: ${a}`}>
                        <Mark v={a} />
                      </span>
                      <span role="cell" aria-label={`Chrome extensions: ${b}`}>
                        <Mark v={b} />
                      </span>
                      <span role="cell" aria-label={`Other online tools: ${c}`}>
                        <Mark v={c} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* What & why — semantic primer for keyword variants */}
        <section
          id="what"
          className="max-w-3xl mx-auto px-6 py-16 border-t border-neutral-900"
        >
          <h2 className="text-2xl font-bold mb-8 text-center">
            What is PDF dark mode?
          </h2>

          <h3 className="text-lg font-semibold text-neutral-100 mt-2 mb-3">
            The short version
          </h3>
          <p className="text-neutral-300 leading-relaxed">
            It&apos;s a way to read PDF documents with a dark background and
            light text instead of the default white page. You may also see it
            called PDF night mode, a dark PDF reader, or an inverted PDF —
            different names for the same thing: a low-light theme baked into
            the file so it stays dark in every viewer, not just the one you
            opened it in.
          </p>

          <h3 className="text-lg font-semibold text-neutral-100 mt-8 mb-3">
            Why use a dark mode PDF
          </h3>
          <p className="text-neutral-300 leading-relaxed">
            People use a dark mode PDF to read at night and reduce eye
            strain, to extend battery life on OLED phones, to study
            late-night research papers, and to make code- or text-heavy
            documents less harsh under bright office lights. Browser extensions can fake a dark
            theme inside the viewer, but the underlying PDF file stays light.
            PDF Dark produces an actual dark-themed PDF you can save, share,
            and reopen anywhere — a real dark PDF, not a viewer trick.
          </p>

          <h3 className="text-lg font-semibold text-neutral-100 mt-8 mb-3">
            Conversion, not just a viewer hack
          </h3>
          <p className="text-neutral-300 leading-relaxed">
            A good dark mode reader for PDFs does more than paint the screen
            dark — it rewrites the file with inverted colors so the document
            stays dark wherever you open it. With PDF Dark you can read in
            Chrome, Firefox, Safari, or Edge, then carry the converted file to
            your phone or e-reader. It never leaves your device: the entire
            conversion runs in your browser via a Web Worker, so nothing is
            ever uploaded.
          </p>
        </section>

        {/* How it works */}
        <section
          id="how"
          className="max-w-4xl mx-auto px-6 py-20 border-t border-neutral-900"
        >
          <h2 className="text-2xl font-bold mb-3 text-center">
            How to read a PDF in dark mode
          </h2>
          <p className="text-sm text-neutral-400 text-center mb-10 max-w-xl mx-auto">
            Text and background are inverted into a low-light theme while
            images get smart per-image handling — photos keep their colors.
            You can start reading as soon as the first page renders.
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { n: "1", t: "Drop your PDF", d: "Drag & drop or click to browse. Never leaves your browser.", offset: "sm:translate-y-0" },
              { n: "2", t: "Pick a theme", d: "Midnight, Sepia, Solarized, or OLED pure black — plus darkness and warmth sliders.", offset: "sm:-translate-y-2" },
              { n: "3", t: "Read", d: "Page through with keyboard, touch, or the page controls. Need a file to keep? Use the converter.", offset: "sm:translate-y-0" },
            ].map((s) => (
              <div
                key={s.n}
                className={`p-6 rounded-xl border border-neutral-800 bg-neutral-900/30 transition-transform ${s.offset}`}
              >
                <div className="text-2xl font-bold text-amber-400">{s.n}</div>
                <h3 className="mt-2 font-semibold text-neutral-50">{s.t}</h3>
                <div className="mt-1 text-sm text-neutral-400">{s.d}</div>
              </div>
            ))}
          </div>
        </section>

        {/* More tools — cross-links to variant landing pages */}
        {FEATURED_VARIANTS.length > 0 && (
          <section
            id="tools"
            className="max-w-4xl mx-auto px-6 py-20 border-t border-neutral-900"
          >
            <h2 className="text-2xl font-bold mb-3 text-center">
              From the PDF Dark blog
            </h2>
            <p className="text-sm text-neutral-400 text-center mb-10 max-w-xl mx-auto">
              Guides on converting, inverting, and darkening PDFs —
              browser-specific tips, and producing a permanent dark-themed
              file. Each post has the converter inline if you&apos;d rather
              just drop in a PDF.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {FEATURED_VARIANTS.map((v) => (
                <Link
                  key={v.slug}
                  href={`/blog/${v.slug}`}
                  className="group p-5 rounded-xl border border-neutral-800 bg-neutral-900/30 hover:bg-neutral-900/60 hover:border-amber-400/40 transition-colors"
                >
                  <div className="text-neutral-50 group-hover:text-amber-400 transition-colors flex items-center justify-between">
                    <h3 className="text-base font-semibold m-0">{v.title}</h3>
                    <span
                      aria-hidden
                      className="text-neutral-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all"
                    >
                      →
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-neutral-400">
                    {v.blurb}
                  </div>
                </Link>
              ))}
            </div>
            <p className="mt-8 text-center text-sm">
              <Link href="/blog" className="text-amber-400 hover:underline">
                View all PDF dark mode guides →
              </Link>
            </p>
          </section>
        )}

        {/* FAQ */}
        <section
          id="faq"
          className="max-w-3xl mx-auto px-6 py-20"
        >
          <h2 className="text-2xl font-bold mb-10 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((f) => (
              <details
                key={f.q}
                className="group rounded-lg border border-neutral-800 bg-neutral-900/30 open:bg-neutral-900/60 transition-colors [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="cursor-pointer p-4 flex items-center justify-between list-none text-neutral-100">
                  <h3 className="font-medium text-base m-0">{f.q}</h3>
                  <span
                    aria-hidden
                    className="text-neutral-500 transition-transform group-open:rotate-180 group-hover:text-amber-400"
                  >
                    ⌄
                  </span>
                </summary>
                <p className="px-4 pb-4 -mt-1 text-sm text-neutral-400">
                  {f.a}
                  {f.link && (
                    <>
                      {" "}
                      <Link
                        href={f.link.href}
                        className="text-amber-400 hover:underline"
                      >
                        {f.link.text}
                      </Link>
                      .
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
