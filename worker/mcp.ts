import { BlendMode, PDFDocument, rgb } from "pdf-lib";

const PROTOCOL_VERSION = "2025-03-26";
const SUPPORTED_VERSIONS = new Set(["2025-03-26", "2024-11-05"]);
const MAX_PDF_BYTES = 2 * 1024 * 1024; // 2 MB cap for edge Worker memory safety
const INVERT_URL = "https://pdfdark.org/invert-pdf-colors";

const SERVER_INFO = {
  name: "pdf-dark",
  title: "PDF Dark — Invert PDF Colors & Dark Mode",
  version: "1.0.0",
  websiteUrl: INVERT_URL,
};

type ThemeKey = "midnight" | "sepia" | "solarized" | "oled" | "pure_invert";

const THEME_PRESETS: Record<
  ThemeKey,
  {
    id: ThemeKey;
    label: string;
    backgroundRgb: [number, number, number];
    swatch: string;
    bestFor: string;
  }
> = {
  midnight: {
    id: "midnight",
    label: "Midnight",
    backgroundRgb: [25, 30, 45],
    swatch: "rgb(25, 30, 45)",
    bestFor: "Default dark reading on laptops and tablets with low glare.",
  },
  sepia: {
    id: "sepia",
    label: "Sepia",
    backgroundRgb: [40, 35, 25],
    swatch: "rgb(40, 35, 25)",
    bestFor: "Warm paper-like night reading to reduce blue-light eye strain.",
  },
  solarized: {
    id: "solarized",
    label: "Solarized",
    backgroundRgb: [0, 43, 54],
    swatch: "rgb(0, 43, 54)",
    bestFor: "Technical papers, code listings, and long study sessions.",
  },
  oled: {
    id: "oled",
    label: "OLED",
    backgroundRgb: [0, 0, 0],
    swatch: "rgb(0, 0, 0)",
    bestFor: "Pure black background for OLED phones/tablets and maximum contrast.",
  },
  pure_invert: {
    id: "pure_invert",
    label: "Pure Invert",
    backgroundRgb: [0, 0, 0],
    swatch: "rgb(0, 0, 0)",
    bestFor: "Direct mathematical color inversion (white <-> black, RGB -> 255 - RGB).",
  },
};

const TOOL_URLS: Record<string, Record<string, string>> = {
  invert: {
    en: "https://pdfdark.org/invert-pdf-colors",
    es: "https://pdfdark.org/es/invert-pdf-colors",
    pt: "https://pdfdark.org/pt/invert-pdf-colors",
    de: "https://pdfdark.org/de/invert-pdf-colors",
  },
  dark_mode: {
    en: "https://pdfdark.org/",
    es: "https://pdfdark.org/es",
    pt: "https://pdfdark.org/pt",
    de: "https://pdfdark.org/de",
  },
  black_and_white: {
    en: "https://pdfdark.org/pdf-to-black-and-white",
    es: "https://pdfdark.org/es/pdf-to-black-and-white",
    pt: "https://pdfdark.org/pt/pdf-to-black-and-white",
    de: "https://pdfdark.org/de/pdf-to-black-and-white",
  },
  whiten_background: {
    en: "https://pdfdark.org/whiten-pdf-background",
    es: "https://pdfdark.org/es/whiten-pdf-background",
    pt: "https://pdfdark.org/pt/whiten-pdf-background",
    de: "https://pdfdark.org/de/whiten-pdf-background",
  },
  deskew: {
    en: "https://pdfdark.org/deskew-pdf",
    es: "https://pdfdark.org/es/deskew-pdf",
    pt: "https://pdfdark.org/pt/deskew-pdf",
    de: "https://pdfdark.org/de/deskew-pdf",
  },
};

const TOOLS = [
  {
    name: "invert_pdf_base64",
    description:
      "Invert colors of a base64-encoded PDF (up to 2 MB) directly into a downloadable dark-mode PDF. For larger files or photo-preserving conversion (keeping photos in original colors), use https://pdfdark.org/invert-pdf-colors.",
    inputSchema: {
      type: "object",
      properties: {
        pdf_base64: {
          type: "string",
          description: "Base64-encoded input PDF bytes (max 2 MB decoded).",
        },
        theme: {
          type: "string",
          enum: ["pure_invert", "oled", "midnight", "sepia", "solarized"],
          description:
            "Dark background tint applied after inversion. Defaults to 'pure_invert'.",
        },
      },
      required: ["pdf_base64"],
    },
  },
  {
    name: "get_dark_mode_presets",
    description:
      "List all PDF Dark theme presets (Midnight, Sepia, Solarized, OLED, Pure Invert) with RGB swatches and image handling modes.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "recommend_pdf_settings",
    description:
      "Recommend the optimal PDF Dark tool page, theme preset, and image-handling mode based on document type and reading device.",
    inputSchema: {
      type: "object",
      properties: {
        document_type: {
          type: "string",
          enum: [
            "scanned_textbook",
            "academic_paper",
            "slides_with_photos",
            "print_handout",
            "general_reading",
          ],
          description: "Type of PDF document.",
        },
        device: {
          type: "string",
          enum: ["laptop", "ipad", "kindle", "oled_phone", "printer"],
          description: "Target reading or output device.",
        },
      },
      required: ["document_type"],
    },
  },
  {
    name: "get_tool_url",
    description:
      "Get the direct zero-upload browser tool URL on pdfdark.org for a specific PDF task and language.",
    inputSchema: {
      type: "object",
      properties: {
        task: {
          type: "string",
          enum: [
            "invert",
            "dark_mode",
            "black_and_white",
            "whiten_background",
            "deskew",
          ],
          description: "PDF conversion task. Defaults to 'invert'.",
        },
        locale: {
          type: "string",
          enum: ["en", "es", "pt", "de"],
          description: "UI language code. Defaults to 'en'.",
        },
      },
    },
  },
];

const RESOURCES = [
  {
    uri: "pdfdark://guide/invert-pdf-colors",
    name: "Invert PDF Colors Guide",
    description:
      "Overview of client-side PDF color inversion, photo preservation modes, and dark-mode presets on pdfdark.org.",
    mimeType: "text/markdown",
  },
];

function corsHeaders(extra: Record<string, string> = {}): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
    "X-Robots-Tag": "noindex, nofollow",
    ...extra,
  };
}

function jsonRpcResult(id: unknown, result: unknown, status = 200): Response {
  return new Response(
    JSON.stringify({ jsonrpc: "2.0", id: id ?? null, result }),
    {
      status,
      headers: corsHeaders({ "Content-Type": "application/json; charset=utf-8" }),
    },
  );
}

function jsonRpcError(
  id: unknown,
  code: number,
  message: string,
  status = 200,
): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code, message },
    }),
    {
      status,
      headers: corsHeaders({ "Content-Type": "application/json; charset=utf-8" }),
    },
  );
}

function decodeBase64(b64: string): Uint8Array {
  const cleaned = b64.replace(/^data:application\/pdf;base64,/i, "").replace(/\s+/g, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function invertPdfBase64(pdfBase64: string, theme: ThemeKey = "pure_invert") {
  let inputBytes: Uint8Array;
  try {
    inputBytes = decodeBase64(pdfBase64);
  } catch {
    throw new Error("Invalid base64 input.");
  }

  if (inputBytes.byteLength === 0) {
    throw new Error("Empty PDF input.");
  }
  if (inputBytes.byteLength > MAX_PDF_BYTES) {
    throw new Error(
      `PDF exceeds the 2 MB edge MCP limit (${inputBytes.byteLength} bytes). For unlimited file sizes and photo-preserving dark mode, convert locally in your browser at ${INVERT_URL}`,
    );
  }

  const pdfDoc = await PDFDocument.load(inputBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const preset = THEME_PRESETS[theme] ?? THEME_PRESETS.pure_invert;

  for (const page of pages) {
    const { width, height } = page.getSize();
    // Difference blend against pure white inverts all underlying colors.
    page.drawRectangle({
      x: 0,
      y: 0,
      width,
      height,
      color: rgb(1, 1, 1),
      blendMode: BlendMode.Difference,
    });
    // Optional subtle dark tint for Midnight / Sepia / Solarized presets.
    if (theme !== "pure_invert" && theme !== "oled") {
      const [r, g, b] = preset.backgroundRgb;
      page.drawRectangle({
        x: 0,
        y: 0,
        width,
        height,
        color: rgb(r / 255, g / 255, b / 255),
        blendMode: BlendMode.Lighten,
      });
    }
  }

  const outputBytes = await pdfDoc.save();
  return {
    pageCount: pages.length,
    theme: preset.id,
    inputBytes: inputBytes.byteLength,
    outputBytes: outputBytes.byteLength,
    pdf_base64: encodeBase64(outputBytes),
    webToolUrl: INVERT_URL,
    note: "Edge inversion applies vector Difference blending. For photo-preserving inversion (leaving photos in original colors) or large PDFs, use the client-side converter at https://pdfdark.org/invert-pdf-colors.",
  };
}

function recommendSettings(documentType: string, device?: string) {
  if (documentType === "print_handout" || device === "printer") {
    return {
      recommendedToolUrl: "https://pdfdark.org/pdf-to-black-and-white",
      secondaryToolUrl: "https://pdfdark.org/whiten-pdf-background",
      theme: "none (grayscale/black-and-white print optimization)",
      imageMode: "high-contrast text threshold",
      reason:
        "Printing dark-inverted PDFs wastes toner. Convert to crisp black-and-white or whiten gray scan backgrounds first.",
    };
  }
  if (documentType === "slides_with_photos") {
    return {
      recommendedToolUrl: INVERT_URL,
      theme: device === "oled_phone" ? "oled" : "midnight",
      imageMode: "original (preserve photos)",
      reason:
        "Keep photos in their original colors so embedded images do not turn into negatives while slide text and backgrounds invert cleanly.",
    };
  }
  if (documentType === "academic_paper") {
    return {
      recommendedToolUrl: INVERT_URL,
      theme: device === "oled_phone" ? "oled" : "solarized",
      imageMode: "auto-detect",
      reason:
        "Solarized or Midnight lowers glare for dense equations and text while Auto image mode preserves color-coded plots and figures.",
    };
  }
  if (documentType === "scanned_textbook") {
    return {
      recommendedToolUrl: INVERT_URL,
      theme: device === "kindle" ? "oled" : "sepia",
      imageMode: "auto-detect",
      reason:
        "PDF Dark rewrites the PDF file itself client-side so scanned pages stay dark even on Kindle, iPad, or Acrobat.",
    };
  }
  return {
    recommendedToolUrl: INVERT_URL,
    theme: device === "oled_phone" ? "oled" : "midnight",
    imageMode: "auto-detect",
    reason:
      "Midnight with Auto image handling gives balanced night-reading contrast while keeping charts and photos readable.",
  };
}

async function handleToolCall(name: string, args: Record<string, unknown> = {}) {
  switch (name) {
    case "get_dark_mode_presets": {
      const payload = {
        websiteUrl: INVERT_URL,
        presets: Object.values(THEME_PRESETS),
        imageModes: [
          {
            id: "original",
            description: "Keep embedded photographs in their original colors.",
          },
          {
            id: "auto",
            description:
              "Automatically detect photos vs. diagrams using saturation heuristics.",
          },
          {
            id: "invert",
            description: "Invert every pixel on the page including images.",
          },
        ],
      };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      };
    }

    case "recommend_pdf_settings": {
      const documentType = String(args.document_type ?? "general_reading");
      const device = args.device ? String(args.device) : undefined;
      const rec = recommendSettings(documentType, device);
      return {
        content: [{ type: "text", text: JSON.stringify(rec, null, 2) }],
      };
    }

    case "get_tool_url": {
      const task = String(args.task ?? "invert");
      const locale = String(args.locale ?? "en");
      const map = TOOL_URLS[task] ?? TOOL_URLS.invert;
      const url = map[locale] ?? map.en;
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                task,
                locale,
                url,
                privacy: "100% client-side in your browser — files are never uploaded.",
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    case "invert_pdf_base64": {
      const pdfBase64 = typeof args.pdf_base64 === "string" ? args.pdf_base64 : "";
      if (!pdfBase64) {
        return {
          isError: true,
          content: [{ type: "text", text: "Missing required parameter: pdf_base64" }],
        };
      }
      const themeRaw = typeof args.theme === "string" ? args.theme : "pure_invert";
      const theme = (themeRaw in THEME_PRESETS ? themeRaw : "pure_invert") as ThemeKey;
      try {
        const result = await invertPdfBase64(pdfBase64, theme);
        return {
          content: [{ type: "text", text: JSON.stringify(result) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: err instanceof Error ? err.message : String(err),
            },
          ],
        };
      }
    }

    default:
      return null;
  }
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method === "GET") {
    return new Response(
      JSON.stringify(
        {
          name: SERVER_INFO.name,
          title: SERVER_INFO.title,
          version: SERVER_INFO.version,
          protocolVersion: PROTOCOL_VERSION,
          transport: "streamable-http",
          websiteUrl: INVERT_URL,
          tools: TOOLS.map((t) => t.name),
        },
        null,
        2,
      ),
      {
        status: 200,
        headers: corsHeaders({ "Content-Type": "application/json; charset=utf-8" }),
      },
    );
  }

  if (request.method === "DELETE") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders({ Allow: "GET, POST, DELETE, OPTIONS" }),
    });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON", 400);
  }

  const id = body.id;
  const method = typeof body.method === "string" ? body.method : "";
  const params =
    body.params && typeof body.params === "object"
      ? (body.params as Record<string, unknown>)
      : {};

  // Notifications have no id and expect 202 Accepted with empty body.
  if (method.startsWith("notifications/") && id === undefined) {
    return new Response(null, { status: 202, headers: corsHeaders() });
  }

  switch (method) {
    case "initialize": {
      const requestedVersion =
        typeof params.protocolVersion === "string" ? params.protocolVersion : PROTOCOL_VERSION;
      const protocolVersion = SUPPORTED_VERSIONS.has(requestedVersion)
        ? requestedVersion
        : PROTOCOL_VERSION;
      return jsonRpcResult(id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Use PDF Dark MCP to invert PDF colors (base64 up to 2 MB), fetch dark-mode theme presets, or get recommendations and direct browser-tool URLs at https://pdfdark.org/invert-pdf-colors.",
      });
    }

    case "ping":
      return jsonRpcResult(id, {});

    case "tools/list":
      return jsonRpcResult(id, { tools: TOOLS });

    case "tools/call": {
      const toolName = typeof params.name === "string" ? params.name : "";
      const toolArgs =
        params.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};
      const result = await handleToolCall(toolName, toolArgs);
      if (!result) {
        return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
      }
      return jsonRpcResult(id, result);
    }

    case "resources/list":
      return jsonRpcResult(id, { resources: RESOURCES });

    case "resources/read": {
      const uri = typeof params.uri === "string" ? params.uri : "";
      if (uri !== "pdfdark://guide/invert-pdf-colors") {
        return jsonRpcError(id, -32002, `Resource not found: ${uri}`);
      }
      return jsonRpcResult(id, {
        contents: [
          {
            uri,
            mimeType: "text/markdown",
            text: [
              "# PDF Dark — Invert PDF Colors",
              "",
              `Web Tool: ${INVERT_URL}`,
              "",
              "PDF Dark converts any PDF into a real dark-mode or color-inverted PDF file entirely in your browser — no upload, no signup, MIT open source.",
              "",
              "## Presets",
              "- **Midnight** (`rgb(25, 30, 45)`): Balanced low-glare dark mode",
              "- **Sepia** (`rgb(40, 35, 25)`): Warm night reading",
              "- **Solarized** (`rgb(0, 43, 54)`): Technical documents and code",
              "- **OLED** (`rgb(0, 0, 0)`): True black high contrast",
              "",
              "## Image Handling",
              "- **Original**: Keeps photos in their true colors",
              "- **Auto**: Saturation-based detection preserves photos and charts",
              "- **Invert**: Full page inversion",
            ].join("\n"),
          },
        ],
      });
    }

    default:
      return jsonRpcError(id, -32601, `Method not found: ${method}`);
  }
}
