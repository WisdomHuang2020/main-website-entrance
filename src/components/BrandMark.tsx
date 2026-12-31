/**
 * 站群品牌标记（主入口）—— 2026-12-31 第四次修订：PK 神经网络三帧轮换。
 *
 * 造型：六向神经网络（知识网络 / AI 时代感）+ 中心 PK 字母芯（Power Knowledge）。
 * 与 public/favicon.svg 共享同一套几何数据（占空：半径 10.5 / 线宽 2.2 / 节点 2.1 / PK 13px）。
 *
 * 三帧轮换（10 秒/帧），芯色按各帧最大对比度选取：
 *   帧1 深靛青网 · 白PK（默认帧，与 favicon.svg 同帧，JS 失效 / reduced-motion 时停在此帧）
 *   帧2 靛蓝青网 · 白PK
 *   帧3 靛蓝白网 · amberPK（白网占走白色，芯换 amber 才不与网混淆）
 *
 * 行为约定：
 *  - 页头（Header.tsx）与页脚（Footer.tsx）共用本组件，轮换天然同步；
 *  - prefers-reduced-motion: reduce 时不启动轮换，恒显帧1；
 *  - SSR / JS 失效时恒显帧1（服务端与客户端初始 idx 均为 0，无 hydration 抖动）；
 *  - 标签页 favicon 是独立 SVG 文档，恒为帧1（浏览器图标不支持过渡，由 stamp-favicon 打缓存戳）。
 */
import { useEffect, useState } from 'react'

const FRAME_MS = 10_000

type Frame = { base: string; net: string; pk: string; name: string }

const FRAMES: Frame[] = [
  { base: '#1e1b4b', net: '#22d3ee', pk: '#ffffff', name: '深靛青网 · 白PK' },
  { base: '#4338ca', net: '#22d3ee', pk: '#ffffff', name: '靛蓝青网 · 白PK' },
  { base: '#4338ca', net: '#ffffff', pk: '#f59e0b', name: '靛蓝白网 · amberPK' },
]

/** 六向神经网络几何：中心 (16,15)，半径 10.5，六节点 + 连线（帧间只有配色不同） */
const NET_PATH =
  'M16 15 L26.5 15 M16 15 L21.25 24.09 M16 15 L10.75 24.09 M16 15 L5.5 15 M16 15 L10.75 5.91 M16 15 L21.25 5.91'
const NET_DOTS: [number, number][] = [
  [26.5, 15],
  [21.25, 24.09],
  [10.75, 24.09],
  [5.5, 15],
  [10.75, 5.91],
  [21.25, 5.91],
]

export default function BrandMark({ className = '' }: { className?: string }) {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    // 尊重系统「减少动态效果」：不轮换，恒显帧1
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setIdx((i) => (i + 1) % FRAMES.length), FRAME_MS)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {FRAMES.map((f, i) => (
        <g
          key={f.name}
          style={{ opacity: i === idx ? 1 : 0, transition: 'opacity 0.35s ease' }}
        >
          <rect width="32" height="32" rx="7" fill={f.base} />
          <path d={NET_PATH} fill="none" stroke={f.net} strokeWidth={2.2} />
          {NET_DOTS.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.1} fill={f.net} />
          ))}
          <text
            x="16"
            y="20"
            textAnchor="middle"
            fontFamily="Impact, Haettenschweiler, sans-serif"
            fontSize={13}
            fill={f.pk}
            textLength="13.5"
            lengthAdjust="spacingAndGlyphs"
          >
            PK
          </text>
        </g>
      ))}
    </svg>
  )
}
