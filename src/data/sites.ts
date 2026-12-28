import {
  Activity,
  BookOpen,
  Calculator,
  FileText,
  LayoutGrid,
  Lightbulb,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import LedBinIcon from '../components/LedBinIcon'
import SquareWaveIcon from '../components/SquareWaveIcon'
import DipSwitchIcon from '../components/DipSwitchIcon'
import RotarySwitchIcon from '../components/RotarySwitchIcon'
import ProjectLedgerIcon from '../components/ProjectLedgerIcon'
import WorkHoursIcon from '../components/WorkHoursIcon'
import ConnectBusIcon from '../components/ConnectBusIcon'
import OrgChartIcon from '../components/OrgChartIcon'
import ComponentIcon from '../components/ComponentIcon'
import BathTubIcon from '../components/BathTubIcon'
import raw from './sites.json'

/**
 * 站点清单数据层。
 *
 * 数据本体放在 sites.json —— 目的有二：
 *   ① 让 scripts/check-versions.mjs 能用 fs 直接读，不必解析 TypeScript；
 *   ② 「要新增一个子站，只改这一个文件」这条约定可被脚本强制检查。
 *
 * version 的填写口径（重要）：
 *   写**不带 v 前缀**的纯语义化版本号，渲染时统一补 `v`。
 *   原因：optical 站的线上哨兵带 `v` 前缀（其余各站为纯数字）。
 *   ⚠️ 必须三段式 x.y.z：useLiveVersions 的取值正则只认 `^v?(\d+\.\d+\.\d+)$`，
 *   子站哨兵若写成两段式（如 v1.0），端点明明取到了值也会被丢弃，
 *   卡片静默退回静态旧值 —— 且没有任何报错。web-training 首版就是这样，
 *   已在 2026-10-31 改为三段式，并在其 deploy.sh 里加了格式门禁。
 *   若把带 v 的字面量写进源码，scripts/verify-version.mjs 的
 *   「禁止硬编码 vX.Y.Z」断言会把它误判成本站版本号。
 *   巡检脚本 scripts/check-versions.mjs 会自行剥离两侧的 v 再比对。
 *
 * version 的权威来源：服务器上各站 web 根的 `.deployed-version` 哨兵
 * （由各站自己的 CI 写入），不是各站仓库 package.json —— 后者可能领先于线上。
 */

export type SiteIconKey =
  | 'activity'
  | 'waves'
  | 'zap'
  | 'lightbulb'
  | 'calculator'
  | 'book'
  | 'filetext'
  | 'layout'
  /** 以下四个是自定义 SVG，不是 lucide 图标；全部是标准工程/电路图的线框符号，
   *  与用户 2026-11-12 选定的「smartbin H1 风格」成套。见 components/ 下各文件。 */
  /** LED 二极管电路符号 + 双发光箭头（smartbin），见 components/LedBinIcon.tsx */
  | 'led-bin'
  /** 示波方波（validation-test），见 components/SquareWaveIcon.tsx */
  | 'square-wave'
  /** DIP 拨码开关（psu-model），见 components/DipSwitchIcon.tsx */
  | 'dip-switch'
  /** 多路旋转开关（io），见 components/RotarySwitchIcon.tsx */
  | 'rotary-switch'
  /** 项目主数据图标（pm / 项目主数据管理系统）。组件名沿用 project-ledger，
   *  但当前图形是附件 A「数据库层叠」，见 components/ProjectLedgerIcon.tsx */
  | 'project-ledger'
  /** 秒表（wh / 研发工时统计分析），见 components/WorkHoursIcon.tsx */
  | 'work-hours'
  /** 1-Wire 单总线：总线 + 上拉电阻 + 双器件（connect），见 components/ConnectBusIcon.tsx */
  | 'connect-bus'
  /** 组织架构树：根节点 + 横梁 + 两个下级（hr），见 components/OrgChartIcon.tsx */
  | 'org-chart'
  /** 集成电路（component / 电子元件知识库，公开卡），见 components/ComponentIcon.tsx */
  | 'component'
  /** 浴盆曲线（reliability / RelLab 可靠性实验设计系统，内网卡），见 components/BathTubIcon.tsx */
  | 'bath-tub'

export interface Site {
  /** 同时用作服务器 web 根目录名：/var/www/<id>（巡检脚本依赖此约定） */
  id: string
  name: string
  subtitle: string
  /**
   * 卡片上**显示**的域名，统一写成不带 `www.` 的裸名，保证站群观感一致。
   * ⚠️ 它不必等于 `url` 的主机名：control-mode / motor-lighting / io 三站的
   * **主域名是 www 变体**（裸域 301 跳到 www），所以 `url` 保留 www 以免多一跳，
   * 只把 `domain` 的显示去掉 www。别为了"统一"去改 `url` —— 那会让每次点击
   * 都多一次 301，而卡片上的字本来就是给人看的，不是给浏览器解析的。
   */
  domain: string
  /** 实际跳转地址，遵循各站的 www 规范化方向（不一定是裸域）。 */
  url: string
  desc: string
  tags: string[]
  /** 该子站自己的主色，用于卡片点缀，取自各站 src/index.css 的 --color-primary */
  accent: string
  icon: SiteIconKey
  /** 图标底板改用实心品牌色 + 白色符号（不设 / false 时是 accent 12% 半透明底 + accent 色符号）。
   *  2026-11-12 用户要求四张内网卡统一「smartbin 风格」，2026-11-18 新增第 5 张、
   *  2026-11-19 新增第 6 张（wh）、2026-11-21 新增第 7 张（connect）与第 8 张（hr）时沿用，
   *  现为八张全部开启；各自仍用自己的 accent 作底色
   *  （按数组顺序：pm #4338ca / psu-model #0f766e / smartbin #2563eb /
   *    validation-test #0070c0 / wh #b45309 / connect #0d9488 / hr #004b96 / io #0e7490），
   *  并未统一换成 smartbin 蓝 —— accent 同时被 .site-card 的 hover 点缀消费，
   *  改它会牵动卡片其它颜色。首页 9 张公开卡仍保持半透明底，这是用户明确接受的取舍。
   *  ⚠️ pm 站的 #4338ca 不是从子站读来的主色：其原始主色 #0070c0 与 04 评鉴测试卡
   *  完全相同，用户 2026-11-18 先选邻近蓝 #0369a1，同日又改选靛蓝 #4338ca
   *  （六卡中唯一偏紫、最醒目），以便与 04 一眼可分。
   *  ⚠️ wh 站的 #b45309 同理：其主色 #0f766e 与 02 完全相同，取自己的次色
   *  #f59e0b 压深一档成琥珀，六卡中唯一暖色。
   *  只影响 SiteCard 的图标底板，不改 accent 本身。 */
  iconSolid?: boolean
  version: string
  /** 是否为内网系统（需账号登录、不对公众开放）。
   *  2026-11-07 新增：validation-test 与 psu-model 两个团队内部系统接入门户。
   *  · 首页「工具与学习站」只列公开站（SITES），内网站在 `/internal` 这一层单独列（INTERNAL_SITES）；
   *  · 这样首屏的「使用门槛 0 项」等表述仍然成立 —— 内网系统另有登录门禁，不混在公开工具里算。
   *  · id 对公开站必须等于服务器 web 根目录名（/var/www/<id>），巡检脚本依赖此约定；
   *    内网站豁免这条 —— check-versions.mjs 直接跳过 internal，不会去 Lighthouse 上找 /var/www/<id>。
   *  2026-11-09 追加：io（服务域 www.io.wx-seastar.cn，团队内部站群总入口）接入，当时是第 3 个内网系统。
   *    2026-11-10 按用户要求，卡片 domain 显示改为裸名 io.wx-seastar.cn（去掉截图里的 www.）；
   *    实测裸域 301 跳 www，故 url 仍保留 www，避免每次点击多一跳（与 control-mode / motor-lighting 同构）。
   *    按用户要求，它排在内网清单**最后一位**（渲染顺序 = sites.json 数组顺序，无排序覆盖），
   *    别因为「总入口应该在最前」把它挪回首位。
   *    ⚠️ 2026-11-11 用户再次确认：新增第 4 个内网站时**仍保留 io 压轴**，
   *    所以 smartbin 插在 io **之前**，而不是按「新站追加末尾」排到 io 之后。
   *    这是 README 那条通用排序约定的显式例外，别按上线时间把它复原回末尾。
   *    2026-11-18 新增第 5 站（pm / 项目主数据管理系统）时用户再次选「保留 io 压轴」：
   *    pm 插在 io 之前成为第 04 张，io 顺延为第 05 张并继续压轴。
   *    ⚠️ 两次都是显式插队，不要按上线时间把 pm 挪到 io 之后。
   *    它跑在阿里云 47.82.x 那台，与本站群不同机、无 `.deployed-version` 哨兵，
   *    version 只能人工维护（当前 1.0.1），改版时需手动同步这个数字。
   *  2026-11-11 追加：smartbin（smartbin.power-knowledge.tech，LED 光色电平衡配比系统）。
   *    Node 应用反代、需账号登录；服务器 /var/www/smartbin/.deployed-version 接入时实测 0.2.2，
   *    当日 16:47 又发到 0.3.0，sites.json 静态值已同步（Pages 兜底通道靠它）。
   *    门户 nginx 已配 /api/version/smartbin 实时端点（CI 只发 dist，nginx 须手工同步）。
   *    ⚠️ 1.8.10 起 InternalPage 才真正消费 liveVersions；此前内网页只读静态值，
   *    端点配了也不生效（2026-11-11 线上实测确认）。
   *    裸域是主域（www 301 → 裸域），故 domain 与 url 都写裸名，不要反过来加 www。
   *  2026-11-18 追加：pm（项目主数据管理系统，Next.js 站）。
   *    当日用户要求域名由 www.pm.wx-seastar.cn 换成 www.pm.power-knowledge.tech。
   *    实测 `/` 307 → `/login` 有登录门禁；**裸域 pm.power-knowledge.tech 只在 80 端口
   *    301 到 www，443 没有该名字的证书（SNI 报 unrecognized name）**，https 直连裸域
   *    会握手失败。用户 2026-11-18 仍明确要求卡片显示去掉 www，故按
   *    「domain 是显示文字、url 是实际跳转」的既有约定：domain 写裸名、
   *    url 保留 www。代价是用户把显示文字复制到浏览器（默认 https）会打不开 ——
   *    点击卡片不受影响。要彻底消除这个代价，须给服务器补裸域证书。
   *    /api/health 实测 0.4.4（2026-11-18 20:17；同日旧域名也同步升级），
   *    静态值随线上同步，仅作 Pages 兜底与端点故障时的回退。
   *    2026-11-18 20:2x 已补门户实时端点：entrance nginx 的
   *    `= /api/version/pm` → `127.0.0.1:3300/api/health`（pm.service 的 PORT=3300），
   *    与 smartbin 同构，前端 useLiveVersions 零改动。**不要写成 3000** ——
   *    那是同机另一个应用，health 报 1.0.0，接错会把假版本送上卡片。
   *    ⚠️ 早期注释写的「pm 跑在香港机」已过时：新域名解析到 43.142.148.37，
   *    该机有 /var/www/pm 与 pm.service。
   *  2026-11-19 追加：wh（研发工时统计分析，`www.wh.power-knowledge.tech`）。
   *    用户指定「位置 05」，故插在 pm 之后、io 之前；io 顺延为第 06 张并继续压轴。
   *    id 取域名前缀 `wh`，**不等于**服务器目录名 /var/www/work-hours
   *    （systemd 服务也叫 work-hours，监听 127.0.0.1:3400）—— 内网站豁免
   *    /var/www/<id> 约定，巡检脚本不会去找 /var/www/wh。
   *    裸域 wh.power-knowledge.tech 只在 80 端口 301 到 www，443 没有该名字的证书
   *    （与 pm 同构），故 domain 写裸名、url 保留 www，卡片点击不多跳。
   *    版本 0.1.0 取 package.json / CHANGELOG（2026-11-19 首版）。该站没有
   *    `.deployed-version` 哨兵，运行时 /api/health 的 version 当前返回 "dev"
   *    （构建时未注入 NEXT_PUBLIC_APP_VERSION）—— 因此**不配** /api/version/wh
   *    端点：`dev` 过不了 useLiveVersions 的三段式正则，配了也只会静默退回静态值。
   *    发新版须手工同步这里的 version（与 io 同一缺口）。
   *    accent #b45309（琥珀）是门户侧取值：该站主色 #0f766e 与 psu-model 完全相同，
   *    取它自己的 --color-accent #f59e0b 压深一档，是六张里唯一暖色，
   *    与其余五张冷色一眼可分。别按「accent 必须等于子站主色」改回去。
   *  2026-11-20 追加：用户要求「01 和 04 网站排版位置对调」。
   *    pm 由第 04 张改为第 01 张，validation-test 由第 01 张改为第 04 张；
   *    其余序号（02 psu-model / 03 smartbin / 05 wh / 06 io）保持不变。
   *    这是显式指定的既成顺序，别按「validation 最早接入该在首位」或
   *    「pm 11-18 才接入该在后面」复原。
   *  2026-11-21 追加：connect（照明通信与控制技术，`www.connect.power-knowledge.tech`）。
   *    ⚠️ 卡片定位是**照明灯具行业的通信与控制技术总纲**，不是单一 1-Wire 模块：
   *    站内覆盖 1-Wire / DALI / DMX512-RDM / Modbus / PMBus / CAN 等有线总线，
   *    WiFi / BLE / Matter 等无线协议，以及 IIR/FIR 滤波、PID 控制等算法。
   *    2026-11-21 用户明确要求按此总纲口径改写名称与描述（此前写作「1-Wire 单总线」）。
   *    站点对外登录页标题仍是「登录 · 1-wire 单总线」（当前默认模块），
   *    robots.txt 自述「本站为内部技术知识库，全部页面需登录」——1-wire 只是首个模块，
   *    别按登录页标题把卡片改回「1-Wire 单总线」。
   *    实测 `/` 302 → `/__wd/login`（WorkDo 登录墙），裸域 301 → www，故
   *    domain 写裸名；用户本次明确要求 **url 也不带 www**，故 url 同样用裸域，
   *    代价是每次点击多一次 301（与 pm / wh 的「url 保留 www」不同，这是用户显式要求）。
   *    站点在 47.250.38.16（从机），门户主机上没有它的 nginx 配置与 web 根。
   *    版本来源：公网 `/version.json` 返回顶层 version 与 sites 子对象，
   *    形如 { version: "1.0.3", sites: { "1wire": { version: "1wire-1.1.7" },
   *    "portal": { version: "portal-1.0.3" } } }（原值带 v 前缀，这里按门禁要求略去）。
   *    门户取**顶层** version（1.0.3）；`sites.1wire.version` 是子模块内容版本，
   *    useLiveVersions 只认顶层字段，故不显示 1.1.7。用户 2026-11-21 选定该口径。
   *    已配跨机端点 `= /api/version/connect` → `https://www.connect.power-knowledge.tech/version.json`
   *    （带 SNI，proxy_ssl_server_name）；该文件公开可读，不需登录。
   *    ⚠️ 不确定 1wire 子模块单独发版时顶层号是否同步变化 —— 无历史数据，属已知盲区。
   *    位置：用户指定第 06 位，恰好等于「插在 io 之前」，io 顺延至第 08 继续压轴。
   *    accent #0d9488 是门户侧取值（青绿，八卡中与其余均不撞色）。
   *  2026-11-21 追加：hr（组织架构图工作台，`www.hr.power-knowledge.tech`）。
   *    站点标题「组织架构图工作台 · SEA STAR 实益达」，描述为「无锡益明光电有限公司
   *    组织架构与汇报关系维护（登录访问）」。首页 302 到 `/?next=` 登录页，有门禁。
   *    裸域 hr.power-knowledge.tech 301 到 www ⇒ domain 写裸名、url 保留 www
   *    （与 pm / wh 同构，点击不多跳）。
   *    版本源：`/api/health` 返回 { ok, service: "hr-orgchart", version, docVersion, uptime }，
   *    实测 2.2.0；服务 hr-orgchart.service 挂在 127.0.0.1:3500，门户已配
   *    `= /api/version/hr` → `127.0.0.1:3500/api/health`，实时跟随。
   *    位置：用户 2026-11-21 选定「插在 io 之前」，hr 为第 07 张，io 顺延第 08 继续压轴。
   *    accent #004b96 取自站点品牌深蓝（与 04 的 #0070c0 同色系但更深，用户确认可接受）。
   *    图标 A 纵向组织树，七卡同族语言。 */
  internal?: boolean
}

export const ICONS: Record<SiteIconKey, LucideIcon> = {
  activity: Activity,
  waves: Waves,
  zap: Zap,
  lightbulb: Lightbulb,
  calculator: Calculator,
  book: BookOpen,
  filetext: FileText,
  layout: LayoutGrid,
  'led-bin': LedBinIcon,
  'square-wave': SquareWaveIcon,
  'dip-switch': DipSwitchIcon,
  'rotary-switch': RotarySwitchIcon,
  'project-ledger': ProjectLedgerIcon,
  'work-hours': WorkHoursIcon,
  'connect-bus': ConnectBusIcon,
  'org-chart': OrgChartIcon,
  component: ComponentIcon,
  'bath-tub': BathTubIcon,
}

/**
 * ── 清单排序约定（用户 2026-11-10 明确要求，长期生效）────────────────
 * **没有特别注明时，新增站点按上线时间排序**：新站追加到对应清单的末尾。
 * 渲染顺序 = sites.json 的数组顺序，中间没有任何排序覆盖；
 * 公开站卡片序号 = 该站在 SITES 中的下标 + 1。
 * ⇒ 「按上线时间」= 数组末尾 = 拿到当前最大的卡片序号。
 * 要插队（置顶、指定第 N 位）必须由用户明确注明，没注明就一律追加末尾。
 *
 * 2026-11-10 接入 english（english.power-knowledge.tech，外贸英语学习站）。
 * 它是当时最新上线的公开站，按上述约定排在**公开清单第 9 位（末位，卡片序号 09）**。
 * 同日曾一度放在首位，用户随后要求改回末位 —— 别再挪回前面。
 * 内网清单同理：io 于 2026-11-09 接入，排内网最后一位（见上方 internal 注释）。
 * ⚠️ 显式指定的例外（用户 2026-11-10 两次特别注明，均以当时清单序号为准）：
 *    第一次 05 / 08 对调；第二次 03 / 07、05 / 08 各对调一次（用户已确认按字面执行，
 *    因此 05 / 08 换回原位）。当前：03 = control-mode、05 = widget、07 = ahb、
 *    08 = motor-lighting、09 = english。这些是既成事实，**不要**按上线时间复原；
 *    今后只有用户再次明确注明位置时才改顺序。
 *
 * 该站与其余公开站有三处不同，改动前必须知道：
 *  ① 它是纯静态 HTML 站，`deploy/update.sh` 不写 `.deployed-version`；
 *     2026-11-10 服务器实测 `/var/www/english/` 下确无该哨兵文件。
 *     ⇒ useLiveVersions 取不到实时值会静默退回 sites.json 的静态 1.0.0；
 *       scripts/check-versions.mjs 会把它列成「读不到哨兵」（非 --strict 不影响退出码）。
 *       该站发新版后须**手工**改 sites.json 的 version，没有自动同步。
 *  ② `deploy/nginx-entrance.conf` 已按惯例加了 `/api/version/english` 精确端点，
 *     但 alias 指向的哨兵尚未由子站 CI 生成，当前请求会得 404 并被前端静默降级；
 *     日后子站补上哨兵即可直接生效，不必再改门户。**CI 只发 dist，nginx 改动须手工同步。**
 *  ③ 裸名 301 跳到 `www.english.power-knowledge.tech`（2026-11-10 实测）。
 *     卡片沿用裸名（29 字符，不会被 truncate），与 web-training 同构，点击多一跳。
 *
 * 2026-12-01 接入 component（电子元件知识库，component.power-knowledge.tech）。
 * 无登录墙（首页 200），故进**公开清单第 10 位（末位，卡片序号 10）**，追加在 english 之后。
 * 该站与其余公开站的不同点：
 *  ① 零构建静态站，源码在 Gitee，线上在阿里云马来机 47.250.38.16（ap-southeast-3
 *     吉隆坡；2026-12-28 元数据实测，此前误标「新加坡」）的
 *     /var/www/aliyun-wisdom/releases/<时间戳>，current 软链切换。站本身没有
 *     .deployed-version 哨兵、没有健康接口：五个常见端点实测全部 404，
 *     （原香港机 47.82.96.119 已废弃，2026-12-14 实测确认）
 *     隐藏哨兵被子站 nginx 的 deny 规则回 403。SSH 须用 ~/.ssh/pm_hk
 *     （wx-hk 在 ssh 配置里默认的 pfc_ci 已被拒）。
 *  ② 首页页脚标记与 app-version 元素写的是两段式 0.26（2026-12-01 实测）。
 *     用户 2026-12-01 指定门户口径为 0.0.26（major.0.minor）。wx-hk 上 cron
 *     从 current 的 index.html 提取两段式，改写成三段式后写到 releases 之外的
 *     /var/www/aliyun-wisdom/version.json，由子站 nginx alias 暴露 /version.json；
 *     门户跨机代理读取，**子站发版无需改门户**，前端零改动。
 *  ③ `check-versions.mjs` 仍会把它列为「读不到哨兵」（与 english 同类，非 --strict 不影响
 *     退出码）—— 该脚本只认 .deployed-version，不读 version.json，属已知缺口。
 *  ④ 裸名 301 跳到 www（实测），故 domain 写裸名、url 保留 www。
 *  ⑤ accent #0f766e 取自站点 `--color-brand`（theme-vars.css 实测），
 *     与 llc/control-mode/web-training/motor-lighting/english 同色 —— 公开卡本就用站群统一青绿，
 *     这不构成撞色问题，别为「每卡一色」去改。
 *  ⑥ 图标 C 集成电路：用户 2026-12-01 在 MOSFET / 肖特基 / 集成电路三候选中选定，
 *     理由是站点是「元件库」而非单一器件专题。公开卡不加 iconSolid。
 */
/**
 * 2026-12-18 追加：reliability（RelLab · 可靠性实验设计系统，reliability.power-knowledge.tech）。
 *  用户指定「放第 8 个，原第 8 位调整到第 9 位」⇒ 07 hr / 08 reliability / 09 io，
 *  io 顺延 09 仍压轴（内网共 9 条，正好 3 列 × 3 行）。
 *  ① 首页 200、有登录墙；裸域 301 → www，故 domain 写裸名、url 保留 www。
 *  ② 版本源：/api/health 返回 { ok, service: "relab-api", version, kernel, time }，
 *     实测 0.10.0；relab-api.service 监听 127.0.0.1:3310（PORT=3310），门户已配
 *     `= /api/version/reliability` → 同名回环代理，实时跟随。
 *  ③ accent #6d28d9：站点品牌色 #0070c0 与 04 validation-test 撞色、其深色 #004b96 与 hr 撞色，
 *     用户 2026-12-18 选定取未占用色 #6d28d9（紫），与相邻卡片一眼可分。
 *  ④ 图标浴盆曲线（BathTubIcon）：用户 2026-12-18 在威布尔纸 / 浴盆曲线 / 加速应力三候选中选定 B。
 *  ⑤ /internal 改为 lg 断点 3 列（用户要求「一排 3 个」）。
 */
/**
 * 2026-12-20 调整：用户要求把 reliability 放到 /internal 第 04 位，其余卡片依次后移。
 *  当前顺序：01 pm / 02 psu-model / 03 smartbin / 04 reliability /
 *            05 validation-test / 06 wh / 07 connect / 08 hr / 09 io（继续压轴）。
 *  同日静态快照对齐 RelLab 线上版本 0.35.0，描述同步为 9 大专业域 + 通用方法共 107 类模型。
 *  仅调整数组顺序与卡片静态快照，不改图标、accent 与实时版本端点。
 */
/**
 * 2026-12-16 静态快照对齐：widget / component / pm / psu-model / smartbin / connect / hr
 * 七站的 version 已同步到当日端点实测值。上面各段注释里出现的旧数字是**接入当时的历史实测**，
 * 用来说明口径来源，不是当前值 —— 别拿它们回改 sites.json，也别当作漂移证据。
 */
/**
 * 2026-12-21 全量对齐：widget 2.4.27 / english 1.15.3 / smartbin 2.1.52 /
 * reliability 0.65.0 / wh 1.0.2。同日补上 wh 与 io 的版本端点：
 * wh 由 cron 从 package.json 生成 version.json，io 由 cron 从 sites.config.js
 * 的 meta.version 生成 version.json；19 张卡全部有实时端点。
 * 静态快照改由每小时 workflow 自动开 PR 回填，不再人工追号。
 * 上面各段注释里的旧数字仍为历史实测。
 */
/** 全量清单（含内网）。sites.json 保持扁平数组 —— scripts/check-versions.mjs 直接按数组读。 */
export const ALL_SITES = raw as unknown as Site[]

/** 公开站：首页卡片墙与首屏统计口径都只认这一份 */
export const SITES = ALL_SITES.filter((s) => !s.internal)

/** 内网站：只在 /internal 这一层展示 */
export const INTERNAL_SITES = ALL_SITES.filter((s) => s.internal)
