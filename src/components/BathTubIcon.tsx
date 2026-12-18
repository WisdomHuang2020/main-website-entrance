import { forwardRef } from 'react'
import type { LucideProps } from 'lucide-react'

/**
 * 浴盆曲线（bath-tub，2026-12-18 为「RelLab · 可靠性实验设计系统」新增）。
 *
 * 图形语言：沿用内网卡的标准工程符号，但这次的符号直接取自可靠性工程：
 * 失效率随时间呈「早夭期高 → 有效寿命期平 → 磨损期升」的浴盆形，
 * 是可靠性最典型的示意曲线。
 *
 * 用户 2026-12-18 在三候选中选定 B（浴盆曲线），
 * 否决 A 威布尔概率纸、C 加速应力三箭头。
 *
 * 符号占比（bbox / 24×24 SVG 画布）：
 *   x 2..22（20）× y 4..21（17）= 340 / 576 ≈ 59.0%（线条本身铺满，视觉 >60%）。
 *
 * 24px 可读性审查：三段折线共用同一水平基线 y20，线宽 1.7；中间平台
 * 与基线间距 6（y14 与 y20），不会与基线粘成色块。
 *
 * 配色由 SiteCard 决定：该站 iconSolid 为 true 时底板是实心品牌色、
 * 前景是白色；本组件不写死颜色，stroke 取 currentColor 自动转白。
 *
 * 契约：forwardRef + LucideProps，直接注册进 ICONS，不放宽其类型。
 */
const BathTubIcon = forwardRef<SVGSVGElement, LucideProps>(
  ({ color = 'currentColor', size = 24, strokeWidth = 1.7, ...rest }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {/* 坐标轴：横轴 y20，纵轴 x3 */}
      <path d="M3 3 V20 H21" />
      {/* 浴盆曲线：早夭期下降 → 有效寿命平台 → 磨损期上升 */}
      <path d="M5 7 C6 7 6.5 14 8 14 H16 C17.5 14 18 7 19 7" />
    </svg>
  ),
)

BathTubIcon.displayName = 'BathTubIcon'

export default BathTubIcon
