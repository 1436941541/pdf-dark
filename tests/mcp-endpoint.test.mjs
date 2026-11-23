import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import * as pdfLib from "pdf-lib";

function compileTs(relPath, imports) {
  const source = fs.readFileSync(new URL(relPath, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  new Function("require", "exports", outputText)((name) => {
    assert(name in imports, `Unexpected import: ${name}`);
    return imports[name];
  }, exports);
  return exports;
}

const { handleMcpRequest } = compileTs("../worker/mcp.ts", {
  "pdf-lib": pdfLib,
});

function mcpPost(payload) {
  return handleMcpRequest(
    new Request("https://pdfdark.org/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

test("GET /mcp returns server metadata pointing to /invert-pdf-colors", async () => {
  const res = await handleMcpRequest(new Request("https://pdfdark.org/mcp", { method: "GET" }));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-robots-tag"), "noindex, nofollow");
  const data = await res.json();
  assert.equal(data.websiteUrl, "https://pdfdark.org/invert-pdf-colors");
  assert.equal(data.transport, "streamable-http");
  assert.ok(data.tools.includes("invert_pdf_base64"));
});

test("OPTIONS /mcp returns CORS preflight 204", async () => {
  const res = await handleMcpRequest(
    new Request("https://pdfdark.org/mcp", { method: "OPTIONS" }),
  );
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("POST /mcp handles initialize, tools/list, and resources/read", async () => {
  const initRes = await mcpPost({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {} },
  });
  assert.equal(initRes.status, 200);
  const initJson = await initRes.json();
  assert.equal(initJson.result.serverInfo.websiteUrl, "https://pdfdark.org/invert-pdf-colors");

  const listRes = await mcpPost({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  const listJson = await listRes.json();
  assert.equal(listJson.result.tools.length, 4);

  const readRes = await mcpPost({
    jsonrpc: "2.0",
    id: 3,
    method: "resources/read",
    params: { uri: "pdfdark://guide/invert-pdf-colors" },
  });
  const readJson = await readRes.json();
  assert.match(readJson.result.contents[0].text, /https:\/\/pdfdark\.org\/invert-pdf-colors/);
});

test("invert_pdf_base64 actually inverts a valid PDF and returns valid PDF bytes", async () => {
  const doc = await pdfLib.PDFDocument.create();
  const page = doc.addPage([300, 200]);
  page.drawText("Hello PDF Dark", { x: 20, y: 100 });
  const bytes = await doc.save();
  const b64 = Buffer.from(bytes).toString("base64");

  const res = await mcpPost({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: {
      name: "invert_pdf_base64",
      arguments: { pdf_base64: b64, theme: "midnight" },
    },
  });
  assert.equal(res.status, 200);
  const rpc = await res.json();
  assert.ok(!rpc.result.isError);
  const payload = JSON.parse(rpc.result.content[0].text);
  assert.equal(payload.pageCount, 1);
  assert.equal(payload.theme, "midnight");
  assert.equal(payload.webToolUrl, "https://pdfdark.org/invert-pdf-colors");

  const outBytes = Buffer.from(payload.pdf_base64, "base64");
  const reloaded = await pdfLib.PDFDocument.load(outBytes);
  assert.equal(reloaded.getPageCount(), 1);
});

test("get_tool_url and recommend_pdf_settings return expected URLs", async () => {
  const urlRes = await mcpPost({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: { name: "get_tool_url", arguments: { task: "invert", locale: "en" } },
  });
  const urlPayload = JSON.parse((await urlRes.json()).result.content[0].text);
  assert.equal(urlPayload.url, "https://pdfdark.org/invert-pdf-colors");

  const recRes = await mcpPost({
    jsonrpc: "2.0",
    id: 6,
    method: "tools/call",
    params: {
      name: "recommend_pdf_settings",
      arguments: { document_type: "slides_with_photos", device: "ipad" },
    },
  });
  const recPayload = JSON.parse((await recRes.json()).result.content[0].text);
  assert.equal(recPayload.recommendedToolUrl, "https://pdfdark.org/invert-pdf-colors");
  assert.equal(recPayload.theme, "midnight");
});
