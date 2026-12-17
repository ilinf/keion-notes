// 页头与浏览器标签页共用这张图，颜色由当前角色决定。
export function featherIcon({ primary, ink }) {
  const svg = `<svg width="46" height="46" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 46" fill="none">
  <defs><linearGradient id="sky" x1=".2" y1="1" x2=".8" y2="0"><stop stop-color="${ink}"/><stop offset=".48" stop-color="${primary}"/><stop offset="1" stop-color="${primary}" stop-opacity=".68"/></linearGradient></defs>
  <path fill="url(#sky)" d="M8.2 34.2C8 28 8.6 23 11.6 18l1 5.3c.3-4.3.8-7 3.3-9.4C23.3 6.3 35 4 43.8 3.3c-3 2.8-4.9 6.3-6.7 11.8-1 3.2-3.8 5-9 6.4l6.3-.1c-1.6 3.1-4.5 6.6-9.6 7.7l-6 1.2 5.8.8c-3.4 2.8-9 4.5-13.6 4.4 5.3-9.1 12.6-17.7 22-24.8-10.2 5.2-18.7 13.7-24.8 23.5Z"/>
  <path d="M4 42c7.5-14.4 15-22 26-30" stroke="${primary}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M7 3Q7.8 8.3 12.6 9Q7.7 9.5 7 15Q6 9.5 1.2 9Q6.3 8.2 7 3ZM33 30Q33.7 34.3 38 35Q33.5 35.6 33 40Q32.5 35.6 28 35Q32.4 34.3 33 30Z" fill="${primary}" opacity=".8"/>
</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
