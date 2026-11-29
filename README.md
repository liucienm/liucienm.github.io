# liucienm's blog

基于 [Astro](https://astro.build) + [Fuwari](https://github.com/saicaca/fuwari) 模板的静态博客，部署在 GitHub Pages。

> 模板上游文档（i18n / 自定义 / Markdown 扩展语法）：<https://github.com/saicaca/fuwari>

## 环境

- Node.js >= 20
- pnpm >= 9（`npm i -g pnpm`）

## 常用命令

```bash
pnpm install        # 安装依赖
pnpm dev            # 本地开发，http://localhost:4321
pnpm build          # 构建到 dist/（含 Pagefind 搜索索引）
pnpm preview        # 预览构建结果
pnpm new-post 我的新文章   # 新建文章：src/content/posts/我的新文章/index.md
```

## 目录速查

| 路径 | 作用 |
| --- | --- |
| `src/config.ts` | **站点配置**：标题、副标题、语言、导航、头像、社交链接、目录深度 |
| `src/projects.ts` | **项目列表**：`/projects/` 页面展示的项目（名称、简介、GitHub 链接、可选技术标签） |
| `src/content/posts/<slug>/index.md` | 文章正文，同目录可放文章配图 |
| `src/content/spec/about.md` | 关于页 |
| `astro.config.mjs` | 部署相关：`site` 与 `base`（子路径部署时改这里） |
| `.github/workflows/deploy.yml` | push 到 `main` 后自动构建并发布到 GitHub Pages |

## 页面结构

| 地址 | 内容 |
| --- | --- |
| `/` | 首页：背景图欢迎语 + 最新文章卡片 |
| `/blog/` | 独立文章列表（卡片式，分页，`PAGE_SIZE` 控制每页数量） |
| `/projects/` | 项目展示，数据来自 `src/projects.ts` |
| `/archive/` | 按年份归档，支持 `?tag=` / `?category=` 筛选 |
| `/about/` | 关于页 |

> 首页入口是**左上角的房子图标**（带 `title`/`aria-label`，随界面语言显示“主页 / Home”），
> 导航栏里不再单独放“主页”，避免重复。想恢复就把 `src/config.ts` 的 `navBarConfig.links`
> 里加回 `LinkPreset.Home`（`LinkPreset` 枚举保留着，无需改类型）。

## 中英文界面切换

- **界面语言和内容语言是分开的两件事**：
  - 界面默认英文：`DEFAULT_UI_LANGUAGE = "en"`（`src/i18n/translation.ts`），服务端渲染就是英文，不会闪中文。
  - 内容语言中文：`siteConfig.lang = "zh_CN"`（`src/config.ts`），决定 `<html lang>`、RSS `<language>`、
    JSON-LD 的 `inLanguage`——文章是中文，这些声明就该是中文，别跟着界面语言变。
  - 切换界面语言**不会**改动 `<html lang>`：界面变英文、正文仍是中文，语言声明保持 zh-CN。
- 右上角 `EN` / `中` 按钮切换**界面语言**，选择存在 `localStorage.language`，站内跳转和刷新都会保持。
  想改默认界面语言：只需改 `DEFAULT_UI_LANGUAGE`（`"en"` ↔ `"zh_CN"`）。
- 只翻译界面文案（导航、搜索、归档、项目页、页脚等），**文章标题/正文/标签/分类和项目简介保持原文**。
- 新增界面文案：在 `src/i18n/languages/zh_CN.ts` 与 `en.ts` 补齐 key；其它语言文件缺少新 key 时会回退到英文，不影响类型检查。
- 静态页面上需要翻译的元素加 `data-i18n="key"`（文本）、`data-i18n-aria="key"`（无障碍名称）
  或 `data-i18n-tooltip="key"`（`title` 悬停提示）即可自动跟随切换。
- 单篇文章可用 frontmatter 的 `lang: zh_CN` 覆盖该页的 `<html lang>` 与 JSON-LD 语言
  （写英文文章时用 `lang: en`，其余文章仍按站点默认）。

## 添加一个项目

编辑 `src/projects.ts` 的 `projects` 数组：

```ts
export const projects: Project[] = [
  {
    name: "my-project",
    description: "一句话介绍这个项目做什么。",
    githubUrl: "https://github.com/liucienm/my-project",
    tech: ["TypeScript", "Astro"], // 可选
  },
];
```

数组为空时，页面会显示带 GitHub 链接的空状态提示。

## 写一篇文章

```markdown
---
title: 标题
published: 2026-05-11T16:45:27+08:00
description: 列表页和 SEO 用的摘要
image: ./cover.jpg        # 可选，封面图放同目录
category: 随笔
tags: [Thought]
draft: false
---
```

- `published` 用 ISO 格式并带时区（`+08:00`），不要写成 `2026-5-11`。
- 正文中的小标题建议用 `##` / `###`，TOC 只收集 1–3 级标题。

## 部署

- 正式站点：<https://liucienm.github.io/>，仓库 `liucienm/liucienm.github.io`，`main` 分支是**源码**（不是构建产物）。
- `astro.config.mjs` 里 `site: "https://liucienm.github.io"`、`base: "/"`（部署到子路径时才需要改 `base`）。
- GitHub 仓库 Settings → Pages → Source 选 **GitHub Actions**；push 到 `main` 即由 `.github/workflows/deploy.yml` 构建并发布。
- 旧版本存档（只读，不再维护）：
  - `legacy-hexo`：迁移前的 Hexo 生成产物（12 次 "Site updated" 提交）
  - `legacy-hexo-source`：迁移前的 Hexo 源码（tag `hexo-final`）

## 背景图（banner）

- 图片：`src/assets/images/banner.jpg`，构建时自动转 WebP（480/768/1280/1920 四档 `srcset`）。
- 开关 / 对齐方式 / 署名：`src/config.ts` 的 `siteConfig.banner`。
- **所有页面：背景图固定在视口内，内容从其上方滑过**。
  主题默认 banner 是 `position: absolute`，会跟着文档滚走（下滑后只剩页面底色）；
  这里改成 `position: fixed` 铺满整个视口（`100dvh`），`object-fit: cover`，
  并叠一层自上而下的暗色渐变，保证滑到页脚时文字仍可读。
  相关规则集中在 `src/layouts/Layout.astro` 末尾的 `.banner-natural.enable-banner …`。
  注意：`cover` 会按视口比例裁切（16:9 屏幕几乎不裁；竖屏或超高窗口会裁掉两侧/上下更多）。
- `banner-natural` 由 `Layout` 按“是否开启 banner”加到 `<body>`，**首页与内页一致**；
  `lg:is-home` 只额外控制首页把内容下移到 65vh 的那段留白，欢迎语也只在首页渲染。
  想让内页回到主题默认的 35vh 背景带：把 `Layout.astro` 里 `"banner-natural": enableBanner`
  改回 `"banner-natural": isHomePage` 即可。
- 其它效果均为主题自带：下滑隐藏导航栏、页面切换动画（swup）。

## 性能与 SEO

- **字体**：只引 Roboto 的 latin 子集（`@fontsource/roboto/latin-{400,500,700}.css`），JetBrains Mono 去掉斜体变体。
  中文正文走系统字体栈（苹方/微软雅黑），不引中文 Web 字体——单字重就要 1MB+，不划算。
  KaTeX 的公式字体（约 1MB）仍在产物里，但只有页面真的渲染公式时浏览器才会下载。
- **favicon**：`public/favicon/` 下的 `favicon.ico` + `icon-{32,128,180,192}.png`，由 `siteConfig.favicon` 数组声明；
  `icon-180.png` 同时作为 iOS 的 apple-touch-icon。
- **社交分享图**：`public/og-default.jpg`，1200×630 横幅（banner 中心裁切 + 底部压暗 + 站名/副标题）。
  `og:image` / `twitter:image` / `itemprop="image"` 全部指它，所有平台共用。
  微信会把缩略图中心裁成方形并压缩，效果可接受；若哪天要单独优化微信，
  可另生成一张方图挂到 `link[rel=image_src]`（微信不公开读哪个字段，需实测）。
  需要按页面覆盖时，给 `Layout`（或 `MainGridLayout`）传 `ogImage` 属性。
- **canonical**：每页输出 `<link rel="canonical">`，取 `Astro.site + pathname`，自动去掉查询参数。
  404 页例外：输出 `<meta name="robots" content="noindex, follow">` 且不输出 canonical（该地址本身不存在）。
- **robots.txt**：只声明 `User-agent: *` 与 Sitemap，**不屏蔽 `/_astro/`**——CSS/JS/字体和文章图片都在这里，
  屏蔽会导致爬虫无法渲染页面、图片无法进入图片搜索。
- **RSS**：正文里的相对图片（`./cover.jpg`）会在构建时经 Astro `getImage` 解析成 `_astro/` 下的绝对地址，
  所有 `src`/`href` 也会转成绝对 URL，避免订阅器请求 404。
- **banner 首屏**：`ImageWrapper` 支持 `priority` / `widths` / `sizes`；首页 banner 用 `priority`（eager + 高优先级）
  并输出 480/768/1280/1920 四档 `srcset`，手机只下几十 KB 而不是整张 1920px 图。
- **语义化标题**：文章页、关于页、404 的主标题都是 `<h1>`；正文从 `<h2>` 起，层级连续。
- 站点地图 `/sitemap-index.xml` 与 `/rss.xml` 由构建生成，提交一次到 Google Search Console / Bing 即可。

## 备注

- 已修补模板 `src/styles/markdown.css` 里两处跨文件 `@apply`（`@apply link`、`@apply btn-regular-dark`），
  它们会导致构建随机失败；现已内联为等价工具类。
- **不要把本目录随手挪动**：pnpm 在 Windows 上用 junction（绝对路径）链接依赖，移动目录后 `node_modules` 会失效，
  需要删掉 `node_modules` 重新 `pnpm install`。
- 站内搜索由 Pagefind 在构建后生成，无需外部服务。
