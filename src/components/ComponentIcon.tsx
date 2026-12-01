import { forwardRef } from 'react'
import type { LucideProps } from 'lucide-react'

/**
 * 集成电路（component，2026-12-01 为「电子元件知识库」新增）。
 *
 * 图形语言：沿用站群自绘工程符号的思路。该站是按器件系列建设的知识总站，
 * 首期覆盖 SiC MOSFET 与 SiC SBD；三个候选（A MOSFET 符号 / B 肖特基二极管 /
 * C 集成电路）由用户 2026-12-01 选定 C —— 理由是 A、B 都只代表单一器件，
 * 而站点定位是「元件库」，IC 更能表达「一类元件」而不是某颗管子。
 *
 * 与内网卡的区别：这是**公开卡**，不设 iconSolid，
 * 由 SiteCard 渲染成 accent 12% 半透明底 + accent 色符号（不是实心底 + 白符号）。
 *
 * 符号占比（bbox / 24×24 SVG 画布）：
 *   x 1.5..22.5（21）× y 3.5..20.5（17）= 357 / 576 ≈ 62.0%。
 *
 * 24px 可读性审查：
 *   · 引脚在 y 8 / 12 / 16 三条，间距 4 单位，大于描边 1.7，
 *     不与本体边线粘连；
 *   · 本体 13×17、圆角 1.2，描边后仍留空心；
 *   · 顶端一条短横表示器件方向，不与引脚同 x。
 *
 * 契约：forwardRef + LucideProps，直接注册进 ICONS，不放宽其类型。
 */
const ComponentIcon = forwardRef<SVGSVGElement, LucideProps>(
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
      {/* 本体 */}
      <rect x="5.5" y="3.5" width="13" height="17" rx="1.2" />
      {/* 左侧三个引脚 */}
      <path d="M1.5 8 H5.5 M1.5 12 H5.5 M1.5 16 H5.5" />
      {/* 右侧三个引脚 */}
      <path d="M18.5 8 H22.5 M18.5 12 H22.5 M18.5 16 H22.5" />
      {/* 顶端方向标记 */}
      <path d="M9.5 7.5 H14.5" />
    </svg>
  ),
)

ComponentIcon.displayName = 'ComponentIcon'

export default ComponentIcon
