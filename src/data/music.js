// 站内固定歌单配置：将音频文件放入 public/music/ 后，在下方数组登记即可全站播放。
// 注意：src 请填文件名（如 'song.mp3'）或相对路径（'./music/song.mp3'），不要写 '/music/...' 绝对路径，以兼容 /keion-notes/ 子目录部署。
export const MUSIC_TRACKS = [
  // 示例（把音频放入 public/music/ 后取消注释即可）：
  // {
  //   id: 'track-1',
  //   title: '轻音随笔 BGM',
  //   artist: 'My Playlist',
  //   src: 'bgm.mp3',
  //   cover: '', // 可选：public/images 下的图片名（如 'post-1'），留空则展示当前值日角色唱片封面
  // },
]

// 当还未向 MUSIC_TRACKS 添加曲目时，是否提供内置八音盒轻音示例曲（也可在播放器列表里随时点 × 移除）
export const ENABLE_DEMO_TRACKS = true

export function audioSrc(src) {
  if (!src) return ''
  if (/^(https?:|blob:|data:)/i.test(src) || src.startsWith('//')) return src
  const clean = String(src).replace(/^\.?\//, '')
  if (clean.includes('/')) return `./${clean}`
  return `./music/${clean}`
}

// 使用 Web PCM 在本地内存生成两首轻柔的八音盒示例曲，零外部请求、无版权负担，支持真实进度拖拽与切歌。
let cachedDemoUrls = null

function createMusicBoxWav(notes, tempoSeconds = 0.42, totalBeats = 32) {
  const sampleRate = 22050
  const durationSec = Math.ceil(totalBeats * tempoSeconds + 1.8)
  const numSamples = sampleRate * durationSec
  const samples = new Float32Array(numSamples)

  for (const [beat, midiList, gain = 1] of notes) {
    const chord = Array.isArray(midiList) ? midiList : [midiList]
    const startSample = Math.floor(beat * tempoSeconds * sampleRate)
    const noteLen = Math.floor(sampleRate * 2.1)
    chord.forEach((midi, idx) => {
      if (!midi) return
      const arpOffset = idx * Math.floor(sampleRate * 0.035)
      const freq = 440 * 2 ** ((midi - 69) / 12)
      for (let i = 0; i < noteLen; i++) {
        const pos = startSample + arpOffset + i
        if (pos >= numSamples) break
        const t = i / sampleRate
        const env = Math.min(1, t * 85) * Math.exp(-2.85 * t) * 0.085 * gain
        const wave = Math.sin(2 * Math.PI * freq * t)
          + 0.24 * Math.sin(4 * Math.PI * freq * t)
          + 0.07 * Math.sin(6 * Math.PI * freq * t)
        samples[pos] += wave * env
      }
    })
  }

  // 轻柔尾音回响与淡出，让循环衔接自然柔和
  const delaySamples = Math.floor(sampleRate * 0.21)
  for (let i = delaySamples; i < numSamples; i++) {
    samples[i] += samples[i - delaySamples] * 0.22
  }
  const fadeLen = Math.floor(sampleRate * 0.8)
  for (let i = 0; i < fadeLen; i++) {
    samples[numSamples - 1 - i] *= i / fadeLen
  }

  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, numSamples * 2, true)

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.98, Math.min(0.98, samples[i]))
    view.setInt16(44 + i * 2, clamped * 0x7fff, true)
  }

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
}

export function getDemoTracks() {
  if (!ENABLE_DEMO_TRACKS) return []
  if (!cachedDemoUrls) {
    const teaTimeUrl = createMusicBoxWav([
      [0, [55, 62, 67, 71]], [1, 74], [2, 76], [3, 74],
      [4, [57, 64, 69, 72]], [5.5, 76], [6, 79], [7, 76],
      [8, [53, 60, 65, 69]], [9, 72], [10, 76], [11, 74],
      [12, [55, 62, 67, 71]], [13.5, 74], [14.5, 71],
      [16, [52, 59, 64, 67]], [17, 71], [18, 74], [19, 76],
      [20, [57, 64, 69, 72]], [21, 76], [22, 79], [23, 81],
      [24, [50, 57, 62, 66]], [25, 74], [26, 72], [27, 69],
      [28, [55, 62, 67, 71]], [29.5, 74], [30.5, 79, 0.85],
    ], 0.44, 32)

    const twilightUrl = createMusicBoxWav([
      [0, [53, 60, 64, 69]], [1.5, 72], [2.5, 76], [3.5, 74],
      [4, [55, 62, 67, 71]], [5.5, 74], [6.5, 79], [7.5, 76],
      [8, [52, 59, 64, 67]], [9.5, 71], [10.5, 74], [11.5, 72],
      [12, [57, 64, 69, 72]], [13.5, 76], [14.5, 72],
      [16, [53, 60, 65, 69]], [17, 72], [18, 76], [19, 79],
      [20, [55, 62, 67, 71]], [21, 79], [22, 76], [23, 74],
      [24, [57, 64, 69, 72]], [25.5, 74], [26.5, 76],
      [28, [60, 67, 72, 76], 0.95], [30, 79, 0.75],
    ], 0.46, 32)

    cachedDemoUrls = [
      {
        id: 'demo-teatime',
        title: '放学后的红茶 (八音盒)',
        artist: '内置示例 · 可导入自己的音乐',
        src: teaTimeUrl,
        isDemo: true,
      },
      {
        id: 'demo-twilight',
        title: '暮色窗边随笔 (八音盒)',
        artist: '内置示例 · 可导入自己的音乐',
        src: twilightUrl,
        isDemo: true,
      },
    ]
  }
  return cachedDemoUrls
}
