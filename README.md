# 拾音与随笔录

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

## 动态标题页

- 在新标签页打开博客时，会从四位角色中随机抽取一位。点左下角头像可换人，立绘、背景、开场白和配色会一起切换。点「点击进入 START」后，值日卡和两侧会展示同一位角色的不同造型，页头羽叶和光标也会与她对应。
- 标题页刚打开时可按 `Enter`、空格或 `Esc` 进入。右上角可开关八音盒音乐和全屏（需浏览器支持）。音乐默认关闭，进站即停止。系统开启「减少动态效果」时会跳过运镜、视差和进站闪光。
- 同一标签页进入后，刷新会跳过开屏。想重看时，点页头深浅色按钮旁的场记板「返回标题页」。再次进入仍在原来的页面和阅读位置，不会清除已进入的记录。
- 进入状态和角色保存在本标签页的 `sessionStorage`（`blog_entered`、`keion:theme`）。另开新标签页会独立抽取，可能抽到同一位。角色自动切换开关和深浅色偏好仍保存在浏览器的 `localStorage`。如果浏览器禁止存储，本次仍可阅读，但刷新后可能需要重新进入。

## 阅读和切换角色

- 按 `/` 或 `Ctrl+K` 搜索标题、标签和正文。按回车打开第一条结果，按 `Esc` 关闭搜索。
- 在「角色主题」点头像选人，或点「换一位」随机选择。页头的四个胶囊按钮与页头、浏览器标签页的羽叶图标共用当前角色的配色。两侧立绘、Q 版光标和「关于我」中的贴纸与批注也会一起切换。窗口较窄时会隐藏两侧立绘。
- 戳一戳「关于我」中的 Q 版贴纸，或让贴纸按钮获得焦点后按回车或空格，就能切换专属台词。切换角色时会显示新角色的开场白。
- 默认在首页、文章归档、我的书架和关于我之间切换时自动换角色。打开文章或返回列表会保留当前角色。关闭「切换页面时自动换角色」即可锁定，锁定后仍可手动选择。
- 在首页或文章页点爱心，当前角色会捧着爱心在按钮上方出现约 1.1 秒。再点取消点赞。配置 Supabase 后，点赞数是全站共享的（见下文「评论与共享点赞」）；本机会记住你是否已赞，防止重复点。未配置 Supabase 时，退回到只保存在当前浏览器里的旧行为（`likes` 作为初始点赞数）。
- 右侧边栏的「拾音唱片机」可在站内所有页面持续播放音乐，切换页面或主题不会中断。点击「导入音乐」（或将音频文件拖入面板）即可选择本地音频试听并保存在当前浏览器中；当侧边栏播放器滚出屏幕可视区域时，右下角会自动浮现二次元音乐球，鼠标悬停（或触屏点击）即可展开切换上一首、暂停/播放和下一首。

## 改成自己的博客

以下路径都从 `package.json` 所在的文件夹开始。

| 想修改 | 编辑位置 |
| --- | --- |
| 文章、分类、标签和正文 | `content/posts/*.md`（推荐用 Pages CMS 网页后台编辑，见下文「用网页后台写文章」） |
| 书架、阅读状态和简评 | `content/shelf/*.md`（可在 Pages CMS 网页后台增删改，构建时由 `src/data/shelf.js` 自动读取） |
| 标题页开场白、音乐和动画 | `src/data/themes.js` 中每位角色的 `openingLine`；`src/components/StartScreen.jsx` 控制界面和八音盒，`src/index.css` 控制构图、动画和转场 |
| 标题页立绘、场景和头像 | 独立立绘 `public/images/title-角色ID.webp`；与值日卡、角色面板共用 `scene-角色ID.webp` 和 `avatar-角色ID.webp`。各角色的位置和尺寸在 `src/index.css` 的 `.title-portrait img` 规则中调整 |
| 角色、问候语、手账批注和配色 | `src/data/themes.js`（`aboutQuotes` 中第一句为开场白，后续台词按点击顺序循环，请为每个角色分别填写） |
| 站名、页面标题和描述 | `src/useBlog.js` 中的 `SITE_NAME`，以及 `index.html` |
| 「关于我」的文字、兴趣标签和手账排版 | `src/About.jsx` 和 `src/about.css` |
| 页头和浏览器标签页的动态羽叶 | `src/feather.js` 绘制图标，`src/Header.jsx` 更新显示 |
| 横幅和两侧立绘 | `public/images/` 中的图片，`src/Characters.jsx` 和 `src/banner.css` 中的布局 |
| Q 版光标 | `src/cursors/` 中的 8 张 PNG；`src/cursors.css` 设置普通和可点击状态 |
| 点赞和「关于我」的 Q 版贴纸 | `public/images/like-角色ID.webp`（捧心款）和 `public/images/note-角色ID.webp`（互动款） |
| 站内音乐歌单与播放器 | 音频放入 `public/music/`，在 `src/data/music.js` 配置曲目；界面和悬浮球在 `src/components/MusicPlayer.jsx`、`src/music.css` |
| 页面样式和文章排版 | `src/styles.css`、`src/journal.css` |

**新增文章示例（不用后台时）：** 在 `content/posts/` 新建一个 `.md` 文件：顶部用 `---` 包住 frontmatter（`title`、`excerpt`、`date`、`category`、`tags`、`cover` 等），空一行后写正文。正文使用 Markdown：段落之间空一行，`## 小标题` 表示小标题，用三个反引号包住代码块（可在开头写上语言，如 `jsx`）。可参考已有的 `content/posts/1.md`。封面图放入 `public/images/`，并在 `cover` 中填写 `/images/文件名.webp`。分类、归档和搜索会随文章自动更新。

**替换图片示例：** 保留文件名和格式即可。以雪乃为例，开屏立绘是 `title-yukino.webp`，值日卡人物、头像、背景分别是 `yukino.webp`、`avatar-yukino.webp`、`scene-yukino.webp`，两侧是 `left-yukino.webp` 和 `right-yukino.webp`，点赞贴纸是 `like-yukino.webp`，手账贴纸是 `note-yukino.webp`，光标是 `yukino-normal.png` 和 `yukino-link.png`。图片、字体和图标出处见 [素材清单](./CREDITS.md)。

## 部署到 GitHub Pages

本站已通过 GitHub Actions 自动构建并发布到 GitHub Pages，访问地址：<https://ilinf.github.io/keion-notes/>。

每次向 `main` 分支推送代码，`.github/workflows/deploy.yml` 会自动执行 `npm ci`、`npm run build`，并把 `dist/` 作为 Pages 制品发布；也可以在仓库的 **Actions** 页面手动触发 `workflow_dispatch`。

部署相关说明：

- `vite.config.js` 中的 `base: './'` 让构建产物使用相对路径，因此可以部署在 `/<仓库名>/` 子路径下；如果改绑自定义域名或根路径，可改成 `base: '/'`。
- 页面导航使用 `location.hash` 的 Hash 路由，因此刷新任意页面都不会 404，无需额外配置 404 回退。
- Tailwind CSS 通过 `@tailwindcss/vite` 插件在 `vite build` 中一并编译，不需要单独的 Tailwind 构建步骤，也没有单独的 `tailwind.config.js`。

## 评论与共享点赞

这两项是外部服务，站点在没配置时会自动降级，不会出现空白页或报错。

### 评论：Giscus（GitHub Discussions）

代码在 `src/components/GiscusComments.jsx`，仓库、分类和 ID 已经填好（`ilinf/keion-notes` / `Announcements`），Discussions 也已在仓库中开启。还差一步：

1. 打开 <https://github.com/apps/giscus/installations/new>，安装 **Giscus** GitHub App，只勾选仓库 `ilinf/keion-notes`。
2. 部署完成后打开任意文章，滑到文章底部即可看到评论区。读者用 GitHub 账号评论，评论会出现在仓库的 **Discussions → Announcements** 中，每篇文章对应一个以 `post:<编号>` 命名的讨论。
3. 评论区会跟随博客的浅色/深色模式切换（通过 Giscus `postMessage` 换肤），不刷新页面。

### 共享点赞：Supabase

代码按 `src/lib/supabase.js`（客户端）、`src/services/likesService.js`（数据读写）、`src/hooks/usePostLikes.js`（乐观更新与失败回滚）、`src/components/LikeButton.jsx`（按钮 UI）分层。点赞通过 Postgres RPC 原子加减，避免并发覆盖。

1. 打开 <https://supabase.com> 注册并新建一个免费项目。
2. 进入 **SQL Editor**，把 [`supabase/schema.sql`](./supabase/schema.sql) 的内容完整执行一次（建表、只读 RLS、`increment_post_like` 原子函数，并把现有 6 篇文章的初始点赞数写入表）。
3. 在 **Project Settings → API** 找到 **Project URL** 和 **anon public key**。
4. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 添加两个 Repository secrets（或 Variables）：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. 到仓库 **Actions** 页面手动触发一次 **Deploy to GitHub Pages**（或推一次代码）重新构建。环境变量是在构建时注入的，改完必须重新部署才生效。
6. 本地预览时，把 `.env.example` 复制为 `.env.local` 并填入同样的两个值；不填则使用本地点赞模式。

> anon public key 本来就是给浏览器端使用的公开密钥，配合 RLS（只允许读取、写入只能走受控 RPC）可以安全地暴露。千万不要把 `service_role` key 放进前端。新文章第一次被点赞时会自动在 `post_likes` 中新建一行。

## 用网页后台管理文章与书架（Pages CMS）

文章存放在 `content/posts/`，书架作品存放在 `content/shelf/`，仓库根目录的 `.pages.yml` 已同时配置好这两个栏目。不需要在本地安装任何东西，打开 <https://app.pagescms.org> 就能在线管理：

1. 用 GitHub 账号登录 `app.pagescms.org`。
2. 按页面提示安装 Pages CMS 的 GitHub App，并选择仓库 `ilinf/keion-notes`（只授权这一个仓库即可）。
3. 进入仓库后左侧有 **「文章」** 和 **「我的书架」** 两个栏目：
   - **文章**：填写标题、摘要、发布日期、分类、标签、封面图和 Markdown 正文；编号可留空。
   - **我的书架**：可随时新增、删除书目，或点开已有作品修改**阅读状态**（`在读` / `在追` / `重温中` / `想看` / `已读` / `看完`，前三种会自动出现在右侧「最近在看」）、作品类型、封面图、简评与官网链接。
4. 点击 **Save** 保存后，Pages CMS 会自动把修改提交到 `main` 分支，GitHub Actions 随即重新构建并发布，约 1 分钟后访问 <https://ilinf.github.io/keion-notes/> 即可看到新文章。

> 首次使用 Pages CMS 时，GitHub 会要求你授权 Pages CMS 的 GitHub App（权限仅限你选择的本仓库）。这是 GitHub 侧的账号授权，只能由你本人完成。

## 导出离线网页

安装依赖后，在项目文件夹中打开命令窗口，依次运行：

```bat
npm.cmd run build
node scripts/standalone.mjs
```

第一条命令生成 `dist/`，第二条在项目文件夹的上一级生成或覆盖 `拾音与随笔录.html`。要另存一份，可将第二条改成 `node scripts/standalone.mjs "../我的博客新版.html"`。

双击导出的 HTML 即可离线阅读，无需启动服务。书架中的「作品官网」链接需要联网。修改源码后，请重新执行两条导出命令来更新离线版。
