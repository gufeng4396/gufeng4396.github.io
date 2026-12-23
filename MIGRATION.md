# Mizu's ink — Astro / Fuwari 迁移版

## 本地预览（Windows/macOS/Linux）

安装 Node.js 22 LTS 和 pnpm 9.14.4。解压后在包含 package.json 的目录打开终端：

```bash
npm install -g pnpm@9.14.4
pnpm install --frozen-lockfile
pnpm dev
```

浏览器打开终端显示的地址（通常 http://localhost:4321）。完整构建与预览：

```bash
pnpm build
pnpm preview
```

## 已迁移
- 原始 11 篇 Markdown 文章，标题、发布日期、最后修改日期、标签、分类、正文、图片。
- 11 个旧文章地址保持原样，不依赖重定向。旧文章文件名使用原 URL 的 hash（src/legacy-paths.json 记录映射）。以后新文章仍用 Fuwari 的 /posts/<slug>/ 路径。
- Git 历史中另外 5 个早期文章路径保留为跳转，指向同一篇文章的当前路径。旧站 `/img/` 文件继续通过原路径提供。
- 原站名、标语、作者、头像、顶部图片，保留基本 About 内容和归档。
- 保留 Fuwari 内置 RSS、站点地图、Pagefind、数学公式和代码高亮。
- 不迁移旧说说、书单、友链、评论系统和旧服务密钥；无原站点的 .git、node_modules 或旧部署配置。
- Hexo 专用 note 语法转为 Markdown 提示框，tabs 转为有明确标签的顺序内容，label 转为加粗。旧文章中的外部图片和链接依然指向原第三方地址，无法保证仍可访问。
- 为保持原访问路径，站点配置默认 https://gufeng4396.github.io/，不设置旧自定义域名的 CNAME。

## GitHub Pages 部署

- `legacy-hexo` 分支保存迁移前的 Hexo 静态站点。
- 提交到以 `main` 为目标的 Pull Request 后，Actions 安装锁定依赖、构建并检查旧文章路径。
- 仓库 Settings → Pages → Build and deployment → Source 设为 GitHub Actions。PR 审核合并后，`main` 的工作流发布 `dist/`，也可在 Actions 中针对 `main` 手动重跑。
- 部署完成后检查主页、归档及旧文章链接。可在本地构建后运行 `node scripts/check-legacy-posts.mjs` 检查旧路径。

## 新文章
```bash
pnpm new-post new-article
```
编辑 src/content/posts/new-article.md。主题配置在 src/config.ts。

主题来自 https://github.com/saicaca/fuwari ，上游提交 6d39b0dec41282e7852e23e032998a5789abee28。原主题 MIT 许可证保留；不额外将你的文章设为 CC 许可证。
