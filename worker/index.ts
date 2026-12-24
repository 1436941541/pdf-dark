import { observeCrawlerRequest } from "./crawler-observations";
import { handleMcpRequest } from "./mcp";
import redirects from "./redirects.json";

type Env = {
  [key: string]: unknown;
  ASSETS: { fetch(request: Request): Promise<Response> };
};
type Context = { waitUntil(promise: Promise<unknown>): void };

declare class HTMLRewriter {
  on(selector: string, handlers: { element?(element: { setAttribute(name: string, value: string): void }): void }): HTMLRewriter;
  transform(response: Response): Response;
}

const REDIRECTS: Record<string, string> = redirects;
const LOCALE_SEGMENTS = new Set(["es", "pt", "de"]);
const PVUV_CRAWLERS =
  /chatgpt-user|oai-searchbot|gptbot|perplexity-user|perplexitybot|claude-user|claude-searchbot|claudebot|bingbot|googlebot|applebot|duckduckbot|duckassistbot|yandexbot|meta-externalagent|bytespider/i;
const PVUV_ASSET = /\.(?!(?:html?|txt|xml|md)$)[a-z0-9]{1,8}$/i;

function reportPvuvCrawler(
  request: Request,
  response: Response,
  ctx: Context,
  env: Record<string, string | undefined>,
): void {
  if (request.method !== "GET" && request.method !== "HEAD") return;
  if (!env.PVUV_SITE || !env.PVUV_INGEST_TOKEN) return;
  const ua = request.headers.get("user-agent") ?? "";
  if (!PVUV_CRAWLERS.test(ua)) return;
  const path = new URL(request.url).pathname;
  if (path.startsWith("/api/") || path.startsWith("/_") || PVUV_ASSET.test(path)) return;
  ctx.waitUntil(
    fetch(`https://api.pvuv.ai/v1/sites/${env.PVUV_SITE}/crawler_hits`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.PVUV_INGEST_TOKEN}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        hits: [
          {
            ua,
            path,
            ip: request.headers.get("cf-connecting-ip"),
            status: response.status,
            ts: Date.now(),
          },
        ],
      }),
      signal: AbortSignal.timeout(3000),
    }).catch(() => {}),
  );
}

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

function redirectTarget(pathname: string): string | null {
  const normalized = normalizePath(pathname);
  return REDIRECTS[normalized] ?? REDIRECTS[pathname] ?? null;
}

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  if (!headers.has("Content-Security-Policy")) {
    headers.set("Content-Security-Policy", "frame-ancestors 'self'");
  }
  if (!headers.has("X-Frame-Options")) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const worker = {
  async fetch(request: Request & { cf?: unknown }, env: Env, ctx: Context): Promise<Response> {
    const url = new URL(request.url);

    // Canonicalize www.pdfdark.org -> pdfdark.org with a single 301.
    if (url.hostname === "www.pdfdark.org") {
      url.hostname = "pdfdark.org";
      return Response.redirect(url.toString(), 301);
    }

    // Streamable HTTP MCP endpoint for official MCP Registry & AI agents.
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      return handleMcpRequest(request);
    }

    const target = redirectTarget(url.pathname);
    if (target) {
      const dest = new URL(target, url.origin);
      dest.search = url.search;
      return Response.redirect(dest.toString(), 301);
    }

    let response = normalizePath(url.pathname) === "/deskew-pdf"
      ? new Response(request.method === "HEAD" ? null : "Gone", {
          status: 410,
          headers: { "Cache-Control": "public, max-age=300" },
        })
      : await env.ASSETS.fetch(request);
    const contentType = response.headers.get("content-type") ?? "";

    // Rewrite <html lang="en"> on localized static HTML routes.
    const firstSegment = url.pathname.split("/")[1];
    if (
      LOCALE_SEGMENTS.has(firstSegment) &&
      /^text\/html(?:;|$)/i.test(contentType)
    ) {
      response = new HTMLRewriter()
        .on("html", {
          element(el) {
            el.setAttribute("lang", firstSegment);
          },
        })
        .transform(response);
    }

    response = withSecurityHeaders(response);
    reportPvuvCrawler(
      request,
      response,
      ctx,
      env as Record<string, string | undefined>,
    );
    observeCrawlerRequest(
      request,
      response,
      ctx,
      env as Record<string, string | undefined>,
    );
    return response;
  },
};

export default worker;
