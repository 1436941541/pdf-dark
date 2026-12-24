// Only aggregate, explicitly selected metadata belongs in analytics. Never pass
// File objects, names, PDF text, error messages, URLs or performance entries.
export type PdfTool = "reader" | "invert" | "monochrome" | "deskew" | "whiten";
export type PdfStage = "prepare" | "read" | "preview" | "export" | "sample";
export type PdfInput = "file" | "sample";
export type PdfEvent = "pdf_start" | "pdf_success" | "pdf_error" | "pdf_cancel" | "pdf_download" | "pdf_abandon" | "pdf_interrupted";
export type PdfEventData = {
  tool: PdfTool;
  stage: PdfStage;
  page?: string;
  input?: PdfInput;
  size_bucket?: string;
  output_size_bucket?: string;
  pages?: number;
  duration_ms?: number;
  reason?: "invalid" | "password" | "processing";
  // Lifecycle reports for operations that never settled (pdf_abandon / pdf_interrupted).
  step?: string;
  at_page?: number;
  hidden?: 0 | 1;
  hidden_ms?: number;
  background?: 0 | 1;
  persisted?: 0 | 1;
};
type Data = Record<string, string | number>;
type Event = { name: string; data: Data };
declare global {
  interface Window {
    pvuv?: ((command: string, ...args: unknown[]) => unknown) & { q?: unknown[] };
    umami?: { track: (name: string, data: Data) => unknown };
  }
}
const queue: Event[] = [];
const MAX_PENDING = 50;

export function telemetryPage(path: string): string {
  const pathname = path.split(/[?#]/, 1)[0];
  if (/^\/(?:((es|pt|de)\/?)?|(es\/|pt\/|de\/)?invert-pdf-colors|pdf-to-black-and-white|straighten-pdf|whiten-pdf-background|whiten-pdf|about|privacy|terms|changelog)$/.test(pathname)) return pathname;
  return pathname.startsWith("/blog") ? "/blog" : "/other";
}

function hasTracker(): boolean {
  return typeof window !== "undefined" && (typeof window.pvuv === "function" || typeof window.umami?.track === "function");
}

function send(event: Event) {
  // Analytics must never block a PDF operation or create unhandled rejections.
  try {
    if (typeof window.pvuv === "function") {
      void Promise.resolve(window.pvuv("event", event.name, event.data)).catch(() => {});
    }
    if (typeof window.umami?.track === "function") {
      void Promise.resolve(window.umami.track(event.name, event.data)).catch(() => {});
    }
  } catch {}
}
export function flushAnalyticsEvents() {
  if (!hasTracker()) return;
  for (const event of queue.splice(0)) send(event);
}
function track(name: string, data: Data) {
  if (typeof window === "undefined") return;
  if (hasTracker()) {
    flushAnalyticsEvents();
    send({ name, data });
  } else {
    if (queue.length >= MAX_PENDING) queue.shift();
    queue.push({ name, data });
  }
}
export function sizeBucket(bytes: number): string {
  if (bytes < 1024 * 1024) return "under-1mb";
  if (bytes < 10 * 1024 * 1024) return "1-10mb";
  if (bytes < 50 * 1024 * 1024) return "10-50mb";
  return "50mb-plus";
}
export function trackPdfEvent(name: PdfEvent, data: PdfEventData) {
  if (typeof window === "undefined") return;
  const safe: Data = { tool: data.tool, stage: data.stage, page: telemetryPage(data.page ?? window.location.pathname) };
  if (data.input) safe.input = data.input;
  if (data.size_bucket) safe.size_bucket = data.size_bucket;
  if (data.output_size_bucket) safe.output_size_bucket = data.output_size_bucket;
  if (data.pages !== undefined && Number.isFinite(data.pages)) safe.pages = Math.max(0, Math.round(data.pages));
  if (data.duration_ms !== undefined && Number.isFinite(data.duration_ms)) safe.duration_ms = Math.max(0, Math.round(data.duration_ms));
  if (data.reason) safe.reason = data.reason;
  if (data.step && /^[a-z][a-z0-9_]{0,39}$/.test(data.step)) safe.step = data.step;
  for (const key of ["at_page", "hidden", "hidden_ms", "background", "persisted"] as const) {
    const value = data[key];
    if (value !== undefined && Number.isFinite(value)) safe[key] = Math.max(0, Math.round(value));
  }
  track(name, safe);
}
