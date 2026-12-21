# Covenant Learn App | 圣约学堂应用

A responsive learning app (web + installable PWA) built on top of the Project Covenant library. It offers four learning paths: Curious, Seeking, New believer and Going deeper.<br>
在 Project Covenant 资料库之上做的响应式学习应用（网页＋可安装的 PWA），分为四条学习路径：对圣经好奇、认真思考信仰、刚开始信、扎根成长。

<a id="product-blueprint"></a>
## Product & UI/UX Blueprint | 产品结构与 UI/UX 全景设计图

The multi-artboard blueprint below summarizes the seven core screens, prototype interaction flows, Editorial Scriptorium design tokens, three-mode bilingual engine (`中文` / `中英` / `EN`), and local-first cross-path recommendation architecture.<br>
下方的多画板设计图汇总了七个核心界面画板、原型交互连线、「温润书卷」设计规范、三态双语切换机制（`中文` / `中英` / `EN`），以及纯本地跨路径推荐与双层内容架构。

![Covenant Learn Figma Product Blueprint | 圣约学堂产品结构与 UI/UX 全景设计图](./covenant-learn-figma-blueprint.svg)

<a id="quick-start"></a>
## Quick Start | 快速开始

```bash
cd app
npm install
npm run dev        # http://localhost:4321  本地预览，改内容即时刷新
npm run build      # 输出到 app/dist/，并生成离线用的 sw.js
npm run preview    # 预览构建结果
npm run check      # 类型检查
```

To build for a sub-path (for example GitHub Pages under the library), set `BASE_PATH`:<br>
如果要部署在子路径下（例如放在资料库网站的 `/learn/` 下面），设置 `BASE_PATH`：

```bash
BASE_PATH=/Project-Covenant/learn/ npm run build
```

<a id="editing-content"></a>
## Editing Content | 修改内容

See [CONTENT_GUIDE.md](./CONTENT_GUIDE.md). In short, each lesson is one Markdown file in `src/content/lessons/<track>/`, and each track is one YAML file in `src/content/tracks/`.<br>
详见 [CONTENT_GUIDE.md](./CONTENT_GUIDE.md)。简单说：一课一个 Markdown 文件，放在 `src/content/lessons/<路径>/`；一条路径一个 YAML，放在 `src/content/tracks/`。

Which lessons a person should review first, and how to record a review: [REVIEW_PLAN.md](./REVIEW_PLAN.md).<br>
先请人审哪些课、审完怎样记录，见 [REVIEW_PLAN.md](./REVIEW_PLAN.md)。

How the daily review decides when a card comes back: [REVIEW_RULES.md](./REVIEW_RULES.md).<br>
“今日复习”怎样决定一张卡什么时候再出现，见 [REVIEW_RULES.md](./REVIEW_RULES.md)。

The iOS and Android apps, their store text and how to build them: [STORE_LISTING.md](./STORE_LISTING.md).<br>
iOS 和 Android app、商店文字和构建方法，见 [STORE_LISTING.md](./STORE_LISTING.md)。

<a id="structure"></a>
## Project Structure | 项目结构

```text
app/
  astro.config.mjs          构建配置（BASE_PATH、Markdown 双语插件、PWA）
  src/config.ts             应用名、资料库网址、经文阅读链接、路径顺序
  src/content.config.ts     内容字段定义与校验
  src/content/              ← 日常只需要改这里
  src/data/library.ts       “资料库”页的快捷链接
  src/lib/                  内容加载、双语标注、PWA 生成
  src/layouts/AppLayout.astro  外壳：手机底部标签栏 / 桌面侧边栏
  src/pages/                首页、路径、课程、资料库、我的
  src/scripts/              进度存储与页面交互（仅存本机）
  src/styles/global.css     全部样式（浅色 / 深色 / 字号）
  public/                   图标与 manifest
  scripts/sync-assets.mjs   构建前从 ../assets 复制插画和地图
```

<a id="design"></a>
## Design Choices | 设计取舍

- **Responsive:** phones get a top bar and bottom tabs; at 1024px and wider there is a sidebar. Reading columns are capped for comfort, and safe areas are respected for notched phones and standalone mode.<br>
  **响应式：**手机用顶部栏＋底部标签栏，1024px 以上切换为侧边栏；正文限制行宽，并适配刘海屏和安装后的全屏模式。
- **Visual language:** warm paper, large serif statements, soft cards with big corners, pill buttons and chips, and thin rules instead of boxes. Learning paths are shown as numbered book spines in their own colours. Dark mode uses a warm charcoal, and each path's colour is lightened there so links and buttons stay readable.<br>
  **视觉语言：**暖纸底色、大号衬线标题、大圆角的柔和卡片、胶囊形按钮和标签，用细线代替方框。学习路径做成带编号的书脊，各用自己的颜色。深色模式用暖炭色，并把每条路径的颜色调亮，保证链接和按钮看得清。
- **Small reading aids:** the first questions scroll sideways on phones, and a thin line at the top of a lesson shows how far you have read. The line is CSS only and appears where the browser supports scroll timelines.<br>
  **阅读小辅助：**手机上“先读一个问题”的卡片可以横向滑动；课程页顶部有一条细线显示读到哪里。这条线只用 CSS 实现，在支持滚动时间线的浏览器里才显示。
- **Bite-sized lessons** (5–10 minutes) on a visible path, with scripture, a private notes box, a quick check, and links into the full library.<br>
  **短课程**（5–10 分钟），排在清楚可见的路径上，每课有经文、私人笔记框、小测验和延伸阅读。
- **Gentle progress:** a weekly day count instead of streak pressure. Missing a day costs nothing.<br>
  **温和的进度：**只显示“本周学习天数”，不搞连续打卡压力，漏一天不扣任何东西。
- **Private by default:** progress is stored only in the browser's localStorage. There are no accounts, analytics or remote fonts, and backups are exported and imported as files.<br>
  **默认私密：**进度只存在浏览器 localStorage；没有账号、统计或远程字体；可以导出/导入备份文件。
- **Offline:** the service worker precaches only the app shell (styles, script, icons, the course index, the home page). Lessons are cached as the reader opens them, so a first visit downloads well under 1 MB. The course map lives in `data/course.json`, not inside each page.<br>
  **离线：**service worker 只预缓存外壳（样式、脚本、图标、课程索引、首页）；课程读到哪一课缓存到哪一课，首次访问的下载量在 1 MB 以内。课程表放在 `data/course.json`，不再内嵌进每个页面。
- **Store-ready later:** the static output can be wrapped with Capacitor. Before submitting to the app stores, add native features such as reading reminders and widgets so it passes App Store guideline 4.2.<br>
  **以后可上架：**静态产物可以用 Capacitor 打包；提交商店前要先加原生功能（读经提醒、小组件等），才能通过 App Store 4.2 审核。

<a id="relation-to-library"></a>
## Relation to the Library | 与资料库的关系

The app is separate from the publication pipeline in `scripts/`. It does not change the reading site, its allowlist or its single-script policy. Lessons link out to library pages via `LIBRARY_BASE_URL` in `src/config.ts`; check that URL once the site is live.<br>
应用独立于 `scripts/` 里的发布流程，不改动阅读网站、白名单或“只有一个脚本”的规定。课程通过 `src/config.ts` 里的 `LIBRARY_BASE_URL` 链接到资料库页面；网站上线后请确认这个网址。

[Content guide | 内容编辑指南](./CONTENT_GUIDE.md)
