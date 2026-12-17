// 相对路径可兼容子目录部署；单文件导出版在此提供内嵌图片。
export function image(name) {
  return window.__BLOG_IMAGES__?.[name] ?? `./images/${name}.webp`
}
