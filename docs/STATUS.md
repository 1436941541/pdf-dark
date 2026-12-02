# pdfdark.org（pdf-dark）当前状态与优化备忘

> 更新日期：2026-12-02 ｜ 线上域名：`https://pdfdark.org/` ｜ 部署：Cloudflare Workers 静态导出（`npm run deploy`）｜ 统计：PVUV（`site_id: eAW676yt`）

## 当前基线（2026-11-30）
- **GSC（近 28 天 10-31～11-27）**：2,164 点击 / 29,633 曝光（主力页 `/` 1,749 点击、CTR 8.11%、均排 4.22；`/es` 203 点击、均排 4.55；`/invert-pdf-colors` 149 点击 / 3,144 曝光、均排 9.61）。
- **Bing（截至 11-28）**：近 10 天稳定 70–119 曝光/天、3–8 点击/天，0 断崖。
- **PVUV（11-27 接入，近 4 天干净流量）**：1,216 PV / 567 UV，有效跳出率 23.6%，全站 `LCP 1.66s` / `CLS 0.021` / `TTFB 699ms`（均 Good），仅全站 **`INP p75 = 248ms`（Needs Improvement）**。

## 关键发现与后续待办（2026-11-30 调研核验）
1. **3 个扫描清理工具页收录实验（进行中）**：
   - `/pdf-to-black-and-white`、`/deskew-pdf`、`/whiten-pdf-background` 在 11-16 升级后满 14 天仍为 `URL is unknown to Google`。
   - 本次按「只加不改」原则，在 `/` 首页正文与 `/invert-pdf-colors` 扫描场景卡片中补齐正文语境内链，上线后观察 +7 天抓取/收录变化；至 `12-14` 满 28 天仍未收录则决定合并或下线。
   - 注：`/es/invert-pdf-colors` 已收录（`Submitted and indexed`，已出首条曝光），Notion 对应单已于 11-30 结案为「有效」。
2. **全站 `INP 248ms` 优化（2026-12-02 已上线第一步，commit `0f7b863`）**：
   - 归因：PVUV 分页面看首页阅读器 INP 240ms、`/es` 224ms，`/invert-pdf-colors` 184ms 已达标；本地 LoAF 定位到切主题/缩放时整列页面同步重渲染。
   - 改法：页面列表拆成 `React.memo` + `useDeferredValue`（仅改 `components/pdf-viewer.tsx`）。本地 4x CPU A/B：切主题中位 116→72ms、缩放 104→60ms，其余持平，CLS 0，功能回归全过。
   - 剩余：打开设置抽屉、点上传框的耗时主要在绘制（遮罩/动画），未动；约 2 周后看 PVUV INP 是否回到 200ms 以下再决定是否继续。
3. **印度 vs 欧美 T1 词群机会（待后续评估）**：
   - **`/invert-pdf-colors` 主战场在印度**（IN 月搜 `invert pdf` 14,800、`pdf inverter` 3,600、`invert pdf online` 1,900、`invert pdf colors` 1,600，整族约 2.2 万/月；当前印度均排 16.45）。因南亚 AdSense RPM 低于欧美，**不买外链**，后续可评估在保留 `Invert PDF Colors` 词组前提下微调 Title/H1 覆盖 `Invert PDF` / `Online`。
   - **欧美 T1 机会词**：`pdf night mode`（US 720/月，KD 19.2）、`dark mode pdf reader`（US 700/月，KD 23.4）、`change pdf background color`（US 140/月，顶部出价 $3.02，可由 `/whiten-pdf-background` 承接）。

## 近期 Notion 待观察节点
- ~~`2026-12-02`：AdSense 第 1 轮实验（开 Vignette + 关低可见度页内横幅）~~ 已结案：有效，保留配置
- `2026-12-13`：下线 9 篇未收录平台类 blog 复查
- `2026-12-14`：3 个扫描清理工具页收录与去留复查
- `2026-12-16`：AdSense 第 2 轮实验（8 个工具页下方固定手动展示位 `9330193438`，commit `4f08275`，跑 14 天前后对比）
