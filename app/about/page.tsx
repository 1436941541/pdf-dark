import type { Metadata } from "next";
import Link from "next/link";
import { LegalFrame } from "@/components/legal-frame";

export const metadata: Metadata = {
  title: "About — PDF Dark",
  description:
    "Why PDF Dark exists, how it's built, and who runs it. Indie tool, browser-side by default.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalFrame breadcrumbs={[{ name: "Home", href: "/" }, { name: "About", href: "/about" }]}>
      <article className="max-w-2xl mx-auto px-6 py-16 text-neutral-300 leading-relaxed">
        <h1 className="text-3xl font-bold text-neutral-50 mb-8">
          About PDF Dark
        </h1>

        <p className="text-lg mb-8">
          PDF Dark is a free, browser-side tool for reading PDFs in dark mode.
        </p>

        <p className="mb-5">
          It started as personal frustration — reading long PDFs at night meant
          either staring at a white page or uploading the file to a service
          whose privacy I didn&apos;t fully trust. Neither was great. The
          &ldquo;invert colors&rdquo; options on existing tools also mangled
          photos and charts, turning graphs into noise and faces into X-rays.
        </p>

        <p className="mb-5">
          So PDF Dark was built around two non-negotiable defaults:
        </p>
        <ul className="list-disc pl-6 space-y-2 mb-6">
          <li>
            <strong className="text-neutral-100">
              Nothing leaves your browser.
            </strong>{" "}
            The file never touches a server — you can confirm it yourself in
            DevTools → Network.
          </li>
          <li>
            <strong className="text-neutral-100">
              One consistent rule, the whole page.
            </strong>{" "}
            Every pixel — text, background, photos — is brightness-mapped into
            your theme. No edge halos on colored text, no &ldquo;half darkened&rdquo;
            artifacts; the page reads as one calm dark surface.
          </li>
        </ul>
        <p>
          Everything else — the four themes, the downloadable dark PDF, the iOS
          Safari support — grew out of those two defaults.
        </p>

        <h2
          id="contact"
          className="text-xl font-semibold text-neutral-50 mt-12 mb-4 scroll-mt-24"
        >
          Who runs this
        </h2>
        <p>
          PDF Dark is built and maintained by an independent developer, not a
          company. There&apos;s no team, no investor, no upsell. If you spot a
          bug, need a new feature, or just want to say hi, email{" "}
          <a
            href="mailto:hello@pdfdark.org"
            className="text-amber-400 hover:underline"
          >
            hello@pdfdark.org
          </a>
          .
        </p>

        <h2 className="text-xl font-semibold text-neutral-50 mt-12 mb-4">
          How it works under the hood
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className="text-neutral-100">PDF rendering:</strong>{" "}
            Mozilla&apos;s PDF.js — the same open-source library Firefox uses
          </li>
          <li>
            <strong className="text-neutral-100">Dark-mode algorithm:</strong>{" "}
            per-pixel brightness mapping into the chosen theme color, runs in
            a Web Worker so the UI never blocks
          </li>
          <li>
            <strong className="text-neutral-100">PDF assembly:</strong>{" "}
            pdf-lib, to stitch themed pages back into a downloadable file
          </li>
          <li>
            <strong className="text-neutral-100">Hosting:</strong> Vercel
          </li>
          <li>
            <strong className="text-neutral-100">Error monitoring:</strong>{" "}
            Sentry, activated only when something actually breaks — with all
            content masked so the replay never captures your PDF
          </li>
        </ul>

        <h2 className="text-xl font-semibold text-neutral-50 mt-12 mb-4">
          Open source
        </h2>
        <p>
          PDF Dark is open source under the MIT license. The full codebase —
          including the brightness-mapping algorithm, Web Worker logic, and the
          Sentry masking config — lives at{" "}
          <a
            href="https://github.com/1436941541/pdf-dark"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:underline"
          >
            github.com/1436941541/pdf-dark
          </a>
          . The &ldquo;your file never leaves your browser&rdquo; promise is
          something you can verify line by line, not just take on trust.
        </p>

        <h2 className="text-xl font-semibold text-neutral-50 mt-12 mb-4">
          Why it&apos;s free
        </h2>
        <p>
          PDF Dark currently offers free conversion. Display ads through Google
          AdSense help cover paid hosting and other running costs. Ads appear
          on the website, not in the PDF files you download. See our{" "}
          <Link href="/privacy" className="text-amber-400 hover:underline">
            privacy policy
          </Link>{" "}
          for details about advertising and website data handling.
        </p>
      </article>
    </LegalFrame>
  );
}
