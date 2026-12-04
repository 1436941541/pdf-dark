import Link from "next/link";
import { getSiteUrl } from "@/lib/site";

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  className = "max-w-5xl mx-auto px-6 pt-6",
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  if (!items.length) return null;
  const site = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      ...(item.href ? { item: `${site}${item.href}` } : {}),
    })),
  };

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className={`${className} flex flex-wrap items-center gap-2 text-xs text-neutral-400`}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <span key={`${item.name}-${idx}`} className="inline-flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="text-neutral-600">
                  /
                </span>
              )}
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-neutral-100 transition-colors">
                  {item.name}
                </Link>
              ) : (
                <span className={isLast ? "text-neutral-200" : undefined} aria-current={isLast ? "page" : undefined}>
                  {item.name}
                </span>
              )}
            </span>
          );
        })}
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
