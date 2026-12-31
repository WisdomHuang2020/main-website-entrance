/**
 * 站群品牌标记三帧轮换的共享状态源（2026-12-31 随 PK 神经网络图标改版新增）。
 *
 * 单一定时器同时驱动三处展示，保证永远同帧：
 *   ① 页头 BrandMark（Header.tsx）
 *   ② 页脚 BrandMark（Footer.tsx）
 *   ③ 标签页 favicon —— data URI 方式切换 <link rel="icon">，零网络请求
 *
 * 行为约定：
 *  - 周期 10 秒/帧，硬切（favicon 与页头 respectively：favicon 瞬时替换是浏览器机制，
 *    页头由组件侧做 0.35s 淡入）；
 *  - 只在前台可见时轮换：document.hidden 时暂停 interval，回到前台恢复计时
 *    （不立即跳帧，避免每次切回标签页都突变）；Chrome 对后台页面的定时器密集节流
 *    由此也不再影响——暂停后根本不依赖后台计时；
 *  - prefers-reduced-motion: reduce 时不启动任何轮换（favicon 恒为静态文件）；
 *  - 帧1 时 favicon 恢复初始静态引用（走缓存），帧2/3 才写 data URI；
 *    JS 失效时 <link> 保持静态 favicon.svg 不变，stamp-favicon 缓存戳机制不受影响；
 *  - React 订阅走 useSyncExternalStore 协议（subscribe / getSnapshot）。
 */

export const FRAME_MS = 10_000

export type BrandFrame = { base: string; net: string; pk: string; name: string }

/** 三帧配置；芯色按各帧最大对比度选取：帧1/2 深底青网 → 白PK，帧3 白网 → amberPK */
export const BRAND_FRAMES: BrandFrame[] = [
  { base: '#1e1b4b', net: '#22d3ee', pk: '#ffffff', name: '深靛青网 · 白PK' },
  { base: '#4338ca', net: '#22d3ee', pk: '#ffffff', name: '靛蓝青网 · 白PK' },
  { base: '#4338ca', net: '#ffffff', pk: '#f59e0b', name: '靛蓝白网 · amberPK' },
]

/** 六向神经网络几何（与 public/favicon.svg 同源）：中心 (16,15)，半径 10.5 */
export const NET_PATH =
  'M16 15 L26.5 15 M16 15 L21.25 24.09 M16 15 L10.75 24.09 M16 15 L5.5 15 M16 15 L10.75 5.91 M16 15 L21.25 5.91'
export const NET_DOTS: ReadonlyArray<readonly [number, number]> = [
  [26.5, 15],
  [21.25, 24.09],
  [10.75, 24.09],
  [5.5, 15],
  [10.75, 5.91],
  [21.25, 5.91],
]

/** 把第 i 帧渲染成独立 SVG 字符串（供 favicon data URI 使用） */
export function frameSvgMarkup(i: number): string {
  const f = BRAND_FRAMES[i]
  const dots = NET_DOTS.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.1"/>`).join('')
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<rect width="32" height="32" rx="7" fill="${f.base}"/>` +
    `<path stroke="${f.net}" stroke-width="2.2" fill="none" d="${NET_PATH}"/>` +
    `<g fill="${f.net}">${dots}</g>` +
    `<text x="16" y="20" text-anchor="middle" font-family="Impact, Haettenschweiler, sans-serif" ` +
    `font-size="13" fill="${f.pk}" textLength="13.5" lengthAdjust="spacingAndGlyphs">PK</text>` +
    `</svg>`
  )
}

/* ---------- 共享轮换状态（模块级单例） ---------- */

let frameIndex = 0
let timer: number | undefined
let started = false
let initialFaviconHref: string | null = null

const listeners = new Set<() => void>()

function notify() {
  for (const fn of listeners) fn()
}

function applyFavicon() {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) return
  if (initialFaviconHref === null) initialFaviconHref = link.getAttribute('href')
  // 帧1 恢复静态文件引用（走缓存 + 缓存戳），帧2/3 才写 data URI
  link.href =
    frameIndex === 0 && initialFaviconHref !== null
      ? initialFaviconHref
      : 'data:image/svg+xml,' + encodeURIComponent(frameSvgMarkup(frameIndex))
}

function tick() {
  frameIndex = (frameIndex + 1) % BRAND_FRAMES.length
  applyFavicon()
  notify()
}

function stopTimer() {
  if (timer !== undefined) {
    window.clearInterval(timer)
    timer = undefined
  }
}

function startTimer() {
  if (document.hidden) return // 后台不计时，回前台由 visibilitychange 恢复
  stopTimer()
  timer = window.setInterval(tick, FRAME_MS)
}

function onVisibilityChange() {
  if (document.hidden) {
    stopTimer()
  } else {
    startTimer()
  }
}

function ensureStarted() {
  if (started) return
  started = true
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return // 恒显帧1
  initialFaviconHref = document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.getAttribute('href') ?? null
  window.addEventListener('visibilitychange', onVisibilityChange)
  startTimer()
}

/** React useSyncExternalStore 订阅协议 */
export function subscribeBrandFrame(onChange: () => void): () => void {
  listeners.add(onChange)
  ensureStarted()
  return () => {
    listeners.delete(onChange)
    // 不停定时器：页头/页脚两个订阅者，仅剩一个时仍需继续轮换驱动 favicon
  }
}

export function getBrandFrameIndex(): number {
  return frameIndex
}
