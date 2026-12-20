# 博客音乐目录（public/music）

把你自己的音频文件（推荐 `.mp3`、`.ogg`、`.m4a`，也支持 `.wav` / `.flac`）放进本目录，然后在 `src/data/music.js` 的 `MUSIC_TRACKS` 数组中添加曲目信息即可全站生效：

```js
export const MUSIC_TRACKS = [
  {
    id: 'my-song-1',
    title: '放学后的茶会',
    artist: '轻音部',
    src: 'tea-time.mp3', // 对应 public/music/tea-time.mp3，使用相对文件名以兼容子路径部署
    cover: '',           // 可选：填写 public/images 下的图片名（如 'post-1'），留空则自动跟随当前角色主题头像
  },
]
```

> 提示：
> 1. 请勿在 `src` 中写 `/music/xxx.mp3` 开头的绝对路径，直接写文件名（如 `'tea-time.mp3'`）或 `'./music/tea-time.mp3'`，以兼容 GitHub Pages 的 `/keion-notes/` 子路径部署。
> 2. 如果只想临时听自己电脑/手机里的歌，无需修改代码，直接在网页右侧播放器点击 **「导入音乐」**（或把音频文件拖入播放器面板）即可，导入的歌曲会自动保存在当前浏览器的 IndexedDB 中。
