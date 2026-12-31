/**
 * 站群品牌标记（主入口）—— 2026-12-31 第四次修订：PK 神经网络三帧轮换。
 *
 * 造型：六向神经网络（知识网络 / AI 时代感）+ 中心 PK 字母芯（Power Knowledge）。
 * 几何与配色数据、轮换逻辑全部来自 ../lib/brand-rotate.ts（单一定时器驱动，
 * 与页脚（Footer.tsx）及标签页 favicon 三处永远同帧）。
 *
 * 本组件只负责渲染：三帧 SVG 叠放，当前帧 opacity 1，其余 0（0.35s 淡入过渡）。
 * prefers-reduced-motion / JS 失效时由 brand-rotate 不启动轮换，恒显帧1
 * （帧1 与 public/favicon.svg 同帧同色，静态兜底一致）。
 */
import { useSyncExternalStore } from 'react'
import {
  BRAND_FRAMES,
  NET_DOTS,
  NET_PATH,
  getBrandFrameIndex,
  subscribeBrandFrame,
} from '../lib/brand-rotate'

export default function BrandMark({ className = '' }: { className?: string }) {
  const idx = useSyncExternalStore(subscribeBrandFrame, getBrandFrameIndex, () => 0)

  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {BRAND_FRAMES.map((f, i) => (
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
