<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# SEO 开发规约（2026-08-09 起，本仓库是 SEO 站）

1. **改完同步页面规划**：本次改动若涉及 **URL、目标关键词或页面定位的变化**（新增/合并/下线页面、换主打词/近义词、页面改版导致定位/意图变了），完成后必须同步更新 `docs/PAGES.md`（本站「URL ↔ 目标词」的唯一记录；本仓库公开，该文件已在 `.gitignore` 里忽略，只存在本机）。纯内容优化（文案打磨/加截图/修 bug/改交互）不改变映射，不用动 `PAGES.md`——git 和站点 `/changelog` 已记录。忘了这步 = 改动没做完。

## 常用命令与部署
- 技术栈：Next.js 16 静态导出（`out/`）+ Cloudflare Worker（`worker/index.ts`），线上域名 **`https://pdfdark.org`**。
- 开发：`npm run dev`
- 检查：`npm run lint`、`npm run build`（`postbuild` 自动运行 `node scripts/prepare-crawler-routes.mjs` 生成 `.wrangler/crawler-routes.json`）
- 生产部署：`npm run deploy`（等价于 `npm run build && wrangler deploy --config .wrangler/crawler-routes.json`，部署 Worker `pdf-dark`，绑定 `pdfdark.org` / `www.pdfdark.org`）
- 统计：PVUV（`PVUV_SITE: eAW676yt`，已接前端统计 + Worker 服务器端爬虫上报；`PVUV_INGEST_TOKEN` 存 Worker Secret，不进仓库）。

