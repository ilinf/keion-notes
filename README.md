# 轻音与随笔录

这是一个用 React 和 Tailwind CSS 制作的个人博客。**在 Windows 上预览，解压后双击 `启动博客.cmd` 即可。** 源码包不含独立的离线网页，需要时可按文末步骤导出。

## 启动和预览

1. 安装 Node.js（建议 24.x，含 npm），把整个源码包解压到本地。
2. 双击 `启动博客.cmd`。首次启动会联网安装依赖，然后自动打开浏览器。如果浏览器没有打开，请复制命令窗口中 `Local` 后的网址访问。
3. 保持命令窗口打开，修改源码并保存，浏览器会自动更新。要停止预览，在命令窗口按 `Ctrl+C`。

也可以在包含 `package.json` 的文件夹中，点击资源管理器地址栏，输入 `cmd` 并按回车，逐行运行：

```bat
npm.cmd ci
npm.cmd run dev -- --open
```

首次安装或更新依赖时才需要 `npm.cmd ci`。使用 `npm.cmd` 可以避开 PowerShell 对 `npm.ps1` 的限制，无需修改执行策略。

## 阅读和切换角色

- 按 `/` 或 `Ctrl+K` 搜索标题、标签和正文。按回车打开第一条结果，按 `Esc` 关闭搜索。
- 在「角色主题」点头像选人，或点「换一位」随机选择。页头的四个胶囊按钮与页头、浏览器标签页的羽叶图标共用当前角色的配色。两侧立绘、Q 版光标和「关于我」中的贴纸与批注也会一起切换。窗口较窄时会隐藏两侧立绘。
- 戳一戳「关于我」中的 Q 版贴纸，或让贴纸按钮获得焦点后按回车或空格，就能切换专属台词。切换角色时会显示新角色的开场白。
- 默认在首页、文章归档、我的书架和关于我之间切换时自动换角色。打开文章或返回列表会保留当前角色。关闭「切换页面时自动换角色」即可锁定，锁定后仍可手动选择。
- 点爱心点赞，再点取消。点赞、角色、锁定状态和深浅色偏好保存在当前浏览器中，离线版与本地预览版不互通。`likes` 是每篇文章的初始点赞数，不会汇总其他访客的操作。

## 改成自己的博客

以下路径都从 `package.json` 所在的文件夹开始。

| 想修改 | 编辑位置 |
| --- | --- |
| 文章、分类、标签和正文 | `content/posts/*.md`（推荐用 Pages CMS 网页后台编辑，见下文「用网页后台写文章」） |
| 书架、阅读状态和简评 | `src/data/shelf.js` |
| 角色、问候语、手账批注和配色 | `src/data/themes.js`（`aboutQuotes` 中第一句为开场白，后续台词按点击顺序循环，请为每个角色分别填写） |
| 站名、页面标题和描述 | `src/useBlog.js` 中的 `SITE_NAME`，以及 `index.html` |
| 「关于我」的文字、兴趣标签和手账排版 | `src/About.jsx` 和 `src/about.css` |
| 页头和浏览器标签页的动态羽叶 | `src/feather.js` 绘制图标，`src/Header.jsx` 更新显示 |
| 横幅和两侧立绘 | `public/images/` 中的图片，`src/Characters.jsx` 和 `src/banner.css` 中的布局 |
| Q 版光标 | `src/cursors/` 中的 8 张 PNG；`src/cursors.css` 设置普通和可点击状态 |
| 页面样式和文章排版 | `src/styles.css`、`src/journal.css` |

**新增文章示例（不用后台时）：** 在 `content/posts/` 新建一个 `.md` 文件：顶部用 `---` 包住 frontmatter（`title`、`excerpt`、`date`、`category`、`tags`、`cover` 等），空一行后写正文。正文使用 Markdown：段落之间空一行，`## 小标题` 表示小标题，用三个反引号包住代码块（可在开头写上语言，如 `jsx`）。可参考已有的 `content/posts/1.md`。封面图放入 `public/images/`，并在 `cover` 中填写 `/images/文件名.webp`。分类、归档和搜索会随文章自动更新。

**替换图片示例：** 保留文件名和格式即可。以雪乃为例，横幅人物、头像、背景分别是 `yukino.webp`、`avatar-yukino.webp`、`scene-yukino.webp`，两侧是 `left-yukino.webp` 和 `right-yukino.webp`，手账贴纸是 `note-yukino.webp`，光标是 `yukino-normal.png` 和 `yukino-link.png`。图片、字体和图标出处见 [素材清单](./CREDITS.md)。

## 部署到 GitHub Pages

本站已通过 GitHub Actions 自动构建并发布到 GitHub Pages，访问地址：<https://ilinf.github.io/keion-notes/>。

每次向 `main` 分支推送代码，`.github/workflows/deploy.yml` 会自动执行 `npm ci`、`npm run build`，并把 `dist/` 作为 Pages 制品发布；也可以在仓库的 **Actions** 页面手动触发 `workflow_dispatch`。

部署相关说明：

- `vite.config.js` 中的 `base: './'` 让构建产物使用相对路径，因此可以部署在 `/<仓库名>/` 子路径下；如果改绑自定义域名或根路径，可改成 `base: '/'`。
- 页面导航使用 `location.hash` 的 Hash 路由，因此刷新任意页面都不会 404，无需额外配置 404 回退。
- Tailwind CSS 通过 `@tailwindcss/vite` 插件在 `vite build` 中一并编译，不需要单独的 Tailwind 构建步骤，也没有单独的 `tailwind.config.js`。

## 用网页后台写文章（Pages CMS）

文章现在是 `content/posts/` 下的 Markdown 文件，仓库根目录的 `.pages.yml` 告诉 Pages CMS 如何编辑它们。不需要在本地安装任何东西，打开 <https://app.pagescms.org> 就能写文章：

1. 用 GitHub 账号登录 `app.pagescms.org`。
2. 按页面提示安装 Pages CMS 的 GitHub App，并选择仓库 `ilinf/keion-notes`（只授权这一个仓库即可）。
3. 进入仓库后打开「文章」，可以编辑已有文章，或点击新建：
   - **标题、摘要、发布日期、分类、标签** 直接填写；分类为固定四项，标签可随时增减。
   - **封面图**：上传后自动保存到 `public/images/`，并写入文章。
   - **正文**：使用富文本 / Markdown 编辑器，支持小标题（`##`）、加粗、列表、链接和代码块。
   - **编号**：可留空（会按文件名生成链接）；想保留短链接时，填一个未使用的数字（例如 `7`）。
4. 点击 **Save** 保存后，Pages CMS 会自动把修改提交到 `main` 分支，GitHub Actions 随即重新构建并发布，约 1 分钟后访问 <https://ilinf.github.io/keion-notes/> 即可看到新文章。

> 首次使用 Pages CMS 时，GitHub 会要求你授权 Pages CMS 的 GitHub App（权限仅限你选择的本仓库）。这是 GitHub 侧的账号授权，只能由你本人完成。

## 导出离线网页

安装依赖后，在项目文件夹中打开命令窗口，依次运行：

```bat
npm.cmd run build
node scripts/standalone.mjs
```

第一条命令生成 `dist/`，第二条在项目文件夹的上一级生成或覆盖 `轻音与随笔录.html`。要另存一份，可将第二条改成 `node scripts/standalone.mjs "../我的博客新版.html"`。

双击导出的 HTML 即可离线阅读，无需启动服务。书架中的「作品官网」链接需要联网。修改源码后，请重新执行两条导出命令来更新离线版。
