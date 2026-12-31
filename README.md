# Know-How·Tools·Skills·Systems · 站群入口门户

`power-knowledge.tech` 的入口页 —— 把站群内的在线计算工具、实训课程与语言学习站收在一处，作为统一门面。

- **正式地址**：https://power-knowledge.tech/ （别名 https://www.power-knowledge.tech/）
- **兜底通道**：https://wisdomhuang2020.github.io/main-website-entrance/

## 收录的站点

| 序号 | 站点 | 域名 | 主色 |
|---|---|---|---|
| 01 | LLC 谐振变换器设计工具 | `llc.power-knowledge.tech` | `#115e59` |
| 02 | 交错并联 Boost PFC 设计工具 | `interleavedpfc.power-knowledge.tech` | `#0f766e` |
| 03 | 开关变换器 · 建模与控制 | `www.control-mode.power-knowledge.tech` | `#0f766e` |
| 04 | 光学概念和光学设计 | `optical.power-knowledge.tech` | `#14b8a6` |
| 05 | 电源与照明工程计算器 | `widget.power-knowledge.tech` | `#2dd4bf` |
| 06 | 网站建设实训课（课程，非计算工具） | `web-training.power-knowledge.tech` | `#0f766e` |
| 07 | AHB 不对称半桥反激设计工具 | `ahb.power-knowledge.tech` | `#0d9488` |
| 08 | 二轮车照明配光技术站 | `www.motor-lighting.power-knowledge.tech` | `#0f766e` |
| 09 | 外贸英语 · 邮件英语学习站 | `english.power-knowledge.tech` | `#0f766e` |
| 10 | 电子元件知识库（SiC 器件选型） | `component.power-knowledge.tech` | `#0f766e` |
| 11 | 磁集成 LLC 变压器设计工具 | `mag-integ.power-knowledge.tech` | `#0f766e` |

主色列取各站自己的品牌主色（`--color-brand` 或 `--color-primary`），即 `src/data/sites.json` 的 `accent`。
**本节曾在 2026-10-31 校正过一次**：此前表格里 interleavedpfc / ahb / widget 三行写的是
`#2563eb` / `#0f766e` / `#0e7490`，与实际 `accent` 不一致（属文档漂移，改新行时一并修正）。

**2026-11-10 再校正一次**：表格此前只列 6 行，而 `sites.json` 实有 8 个公开站
（control-mode 与 motor-lighting 于 11-02 / 11-09 接入后没回填表格）；本次接入 english 后一并对齐为 9 行。
**2026-12-01 接入 component（电子元件知识库）后补为 10 行**，按排序约定追加在末位（序号 10）。
**2026-12-31 接入 mag-integ（磁集成 LLC 变压器设计工具）后补为 11 行**，按排序约定追加在末位（序号 11）。
现在表格带**序号列**：序号 = 卡片右上角幽灵数字 = 该站在 `SITES` 中的下标 + 1
（渲染顺序就是数组顺序，中间无排序覆盖）。用序号讨论站点时以本表为准，
避免「english 挪位后其余卡片整体前移一位」造成的口径歧义。

⚠️ **排序约定（用户 2026-11-10 明确要求，长期生效）**：没有特别注明时**按上线时间排序**，
新站追加到清单末尾。english 是当日最新上线的公开站，故排 09。
同日用户两次**特别注明**对调（均以当时的清单序号为准，用户已确认第二次按字面执行）：
· 第一次：05 ↔ 08，即 `widget` ↔ `motor-lighting`；
· 第二次：03 ↔ 07 与 05 ↔ 08 各对调一次，故 03 = 开关变换器 · 建模与控制、
  07 = AHB 不对称半桥反激设计工具；05 / 08 同时换回 05 = 电源与照明工程计算器、
  08 = 二轮车照明配光技术站。
这些都是显式指定的既成事实，**不要**按上线时间擅自「纠正」回去；用序号讨论前先确认按哪份清单。

`web-training` 的对外写法与其余八行一致（`web-training.power-knowledge.tech`），
但它的**实际服务域带 `www.` 前缀**（`www.web-training.power-knowledge.tech`），证书因此单独签发。
裸名访问会 **301 跳到带 `www.` 的地址**（2026-11-02 实测：301 → www，跟随 1 跳后 200）。

2026-11-02 起卡片也改为显示裸名，`sites.json` 的 `domain` / `url` 同步为裸名。
此前显示带 `www.` 的版本共 38 字符，在 1440px 下会被 `truncate` 截尾；改裸名后 34 字符完整显示，
且与其余八行的写法统一。点击后仍会跟随一次 301（与 llc / interleavedpfc / ahb 三站同构）。

各站点的内容、计算口径与免责声明以对应站内的说明为准；本站只做导航。

### 内网系统（第二入口 `/internal`）

| 系统 | 域名 | 主色 | 版本 | 版本的核实依据 |
|---|---|---|---|---|
| 项目主数据管理系统 | `pm.power-knowledge.tech` | `#4338ca` | **1.1.5** | 子站运行时 `/api/health`（pm.service，PORT=3300），门户 `/api/version/pm` 同源代理后实时读取（2026-11-18 20:17 补） |
| 电源型号编码生成器 | `psu-model.power-knowledge.tech` | `#0f766e` | **2.6.0** | 服务器 `.deployed-version`，门户 `/api/version/psu-model` 实时读取（2026-11-11 实测） |
| LED光色电平衡配比系统 | `smartbin.power-knowledge.tech` | `#2563eb` | **2.1.52** | 子站运行时 `/api/health`，门户 `/api/version/smartbin` 同源代理后实时读取（2026-11-11 19:10 接入）；2026-12-21 静态快照同步为 2.1.52 供 Pages 兜底 |
| RelLab · 可靠性实验设计系统 | `reliability.power-knowledge.tech` | `#6d28d9` | **0.65.0** | 子站运行时 `/api/health`（relab-api.service，PORT=3310），门户 `/api/version/reliability` 同源代理后实时读取（2026-12-18 接入；2026-12-20 调整至第 04 位；2026-12-21 静态快照同步 0.65.0） |
| 评鉴测试报告系统 | `validation.power-knowledge.tech` | `#0070c0` | **1.23.1** | 服务器 `.deployed-version`，门户 `/api/version/validation-test` 实时读取（2026-11-11 实测） |
| 研发工时统计分析 | `wh.power-knowledge.tech` | `#b45309` | **1.0.2** | 服务器 cron 从 `/var/www/work-hours/app/package.json` 生成 `version.json`，门户 `/api/version/wh` 同源读取（2026-12-21 接入；旧值 0.8.22 是 11-25 快照） |
| 照明通信与控制技术 | `connect.power-knowledge.tech` | `#0d9488` | **1.0.8** | 子站 `/version.json`（公开可读），门户跨机代理 `/api/version/connect` 实时读取顶层 `version`（2026-11-21 接入） |
| 组织架构图工作台 | `hr.power-knowledge.tech` | `#004b96` | **2.34.1** | 子站运行时 `/api/health`（hr-orgchart.service，PORT=3500），门户 `/api/version/hr` 同源代理后实时读取（2026-11-21 接入） |
| IO · 团队内部站点入口 | `io.wx-seastar.cn` | `#0e7490` | **1.0.1** | 子站 `sites.config.js` 的 `meta.version` 由 cron 写成 `version.json`，门户 `/api/version/io` 跨机代理读取（2026-12-21 接入） |

> **2026-12-20 调整 reliability 至第 04 位**：用户要求「将 RelLab 放到第 04 位置，原来的依次排后面」；
> 当前顺序为 01 pm / 02 psu-model / 03 smartbin / 04 reliability / 05 validation-test / 06 wh /
> 07 connect / 08 hr / 09 io，io 继续压轴；2026-12-21 静态版本快照同步 0.65.0。
> **2026-12-18 新增 reliability（第 08 位）**：用户指定插在 hr 之后、io 之前，io 顺延 09 继续压轴；
> 内网共 9 条，`/internal` 用户要求「一排 3 个」→ `lg:grid-cols-3` 3 列 × 3 行正好排满。
> 图标浴盆曲线（用户三候选中选定 B）；端点 `/api/version/reliability` → `127.0.0.1:3310/api/health`。
> **2026-12-16 静态快照对齐**：widget / component / pm / psu-model / smartbin / connect / hr 七站的
> `sites.json` 静态值已同步到当日端点实测值；正式站始终显示实时值，静态值只在端点故障与 Pages 兜底时生效。
> 表格此前只列 2 行，2026-11-10 补齐为 3 行；2026-11-11 接入 smartbin 补第 4 行，
> 2026-11-18 接入 pm 补第 5 行，2026-11-19 接入 wh 补第 6 行，2026-11-21 接入
> connect 补第 7 行、接入 hr 补第 8 行。
> 排序沿革：2026-11-20 曾把 01/04 对调（当时 04 = 评鉴测试报告系统）；
> 2026-11-21 connect 指定第 06 位、hr 插在 io 之前；2026-12-18 接入 reliability；
> 2026-12-20 用户要求 reliability 放第 04 位，现行顺序以本节开头 2026-12-20 记录为准，
> **io 继续压轴第 09 位**（2026-11-11 / 11-18 / 11-19 / 11-21 / 12-20 多次确认）。

> ⚠️ **hr 的口径差异（2026-11-25 实测）**：服务器 `/var/www/hr/package.json` 写的是 `2.34.1`
> （11-23 08:51 修改），但 `hr-orgchart.service` 自 **11-21 21:38** 起未重启，运行中进程上报的
> 仍是 `2.34.0`。卡片显示的是**运行中的应用**版本，故 `sites.json` 记 `2.34.0`。
> 服务已重启、端点实测 `2.34.1`，静态值于 2026-12-16 跟上——
> 不要拿磁盘上的 `package.json` 覆盖运行值，卡片会显示一个实际没在跑的版本。
> wh 按用户指定保留在 io 之前（2026-12-20 当前第 06 位），别因为上线时间把它挪到 io 之后。
> 版本列的旧值（1.16.1 / 1.2.1）是 11-11 之前的静态快照，现已改走实时端点，一并校正。
> `smartbin` 是 Next.js 站，没有自定义 `--color-primary`；登录页主色为 slate-900 `#0f172a`，
> 实测在门户深色主题下卡片图标几乎不可辨（2026-11-11 截图确认），故 `accent` 取门户内网蓝
> `#2563eb` —— 属门户侧取值，不是从子站读来的主色，别按「accent 必须等于子站主色」改回去。
> 2026-11-12 起内网卡统一 `iconSolid: true`：底板为**实心品牌色**、符号为**白色工程线框符号**，
> 2026-11-18 的 pm 卡、11-19 的 wh 卡、11-21 的 connect 与 hr 卡沿用；
> 八张卡各自取自己的 accent
> （`#4338ca` / `#0f766e` / `#2563eb` / `#0070c0` / `#b45309` / `#0d9488` / `#004b96` / `#0e7490`），
> 不统一换成 smartbin 蓝 —— accent 同时被 `.site-card` 的 hover 点缀消费，改它会牵动卡片其它颜色。
> ⚠️ pm 站的原始主色就是 `#0070c0`，与 04 评鉴测试卡完全相同；
> 用户 2026-11-18 先选邻近蓝 `#0369a1`，同日又改选靛蓝 `#4338ca`（六卡中唯一偏紫、最醒目），
> 与 04 一眼可分。均是门户侧取值，别按「accent 必须等于子站主色」改回去。
> ⚠️ wh 站的主色 `#0f766e` 与 02 电源型号编码卡完全相同，故 accent 取它自己的次色
> `--color-accent: #f59e0b`（琥珀）压深一档为 `#b45309`：六卡中唯一暖色，与其余五张冷色
> 一眼可分；白描边在 `#b45309` 上的对比度约 5.3:1，过 WCAG AA。
> smartbin 是 LED 二极管电路符号（H1，bbox 占 24×24 画布约 75%）；
> 同日用户又为其余三站选定 N2 方案：validation-test 示波方波、psu-model DIP 拨码开关、
> io 多路旋转开关，三者 bbox 占比分别约 69% / 69% / 66%，均为自绘 SVG；
> pm 是 2026-11-18 新增的项目主数据图标，首版为台账表格（bbox 约 72.9%），
> 同日用户改选附件候选方案 A「数据库层叠」：顶椭圆 + 两侧壁 + 两条分层弧，
> 语义是「主数据分层归档」，按 24×24 契约重绘后 bbox 约 62.5%，同为自绘 SVG；
> wh 是 2026-11-19 新增的秒表（表冠 + 表身 + 指针），bbox 约 62.7%，同为自绘 SVG；
> connect 是 2026-11-21 新增的 1-Wire 单总线图标（水平总线 + 上拉电阻 + 两个挂载器件），
> bbox 约 66.3%，同为自绘 SVG（三候选 A/B/C 中用户选 A）；
> ⚠️ 该卡的**定位是照明通信与控制技术总纲**（有线总线 / 无线协议 / 滤波与 PID 算法），
> 1-Wire 只是站内首个模块，图标因此仍是单总线符号 —— 语义偏窄，是否换图另议；
> 别按「图标是 1-Wire 就把卡片名写回 1-Wire 单总线」。
> hr 是 2026-11-21 新增的组织架构树（根节点 + 横梁 + 两个下级），bbox 约 66.0%，
> 同为自绘 SVG（三候选中用户选 A 纵向树）；
> 八张同属「标准工程图纸符号」语言，不再是 lucide 通用 UI 图标。
> 首页 9 张公开卡仍是半透明 accent 底 + accent 色图标 —— 这是用户明确接受的取舍，
> 别按「全站统一」把公开卡也改成实心底。

这八个系统**需要账号与密码登录、不对公众开放**（未登录访问任一系统都会被拦到 `/login`），因此：

- 首页「工具与学习站」只列上面 10 个公开站（`SITES`），内网站只在 `/internal` 这一层列（`INTERNAL_SITES`）；
- 首屏四条统计的口径限定为**公开站** —— 否则「使用门槛 0 项」会与内网系统的登录门禁自相矛盾；
- `validation-test` / `psu-model` 走 `.deployed-version` 哨兵，`smartbin` / `pm` / `hr` / `reliability`
  走运行时健康接口，`connect` / `component` / `io` 走公网 `/version.json` 的跨机代理，
  `english` 走哨兵，`wh` 走本机 cron 生成的 `version.json`；
  19 张卡全部有门户 `/api/version/<id>` 端点，卡片运行时读实时值，静态值只在端点故障与 Pages 兜底时生效。
  ⚠️ `hr` 的端点（2026-11-21）代理到 `127.0.0.1:3500/api/health`，
  服务为 `hr-orgchart.service`。端口来自实测（`ss -ltnp` + `systemctl cat`），
  不要按序号猜 —— 同机 3000 是另一个应用，接错会把假版本送上卡片。
  ⚠️ `connect` 的端点（2026-11-21）代理到
  `https://www.connect.power-knowledge.tech/version.json`，**跨机**且必须带
  `proxy_ssl_server_name on`（该站与本站群共用泛域名证书，无 SNI 会握手失败）。
  该文件同时含 `sites.1wire.version`（1.1.7），但前端只认**顶层** `version`（1.0.3）；
  用户 2026-11-21 选定顶层口径，别再按「1wire 内容版本更准」擅自改 hook。
  盲区：1wire 子站单独发版时顶层号是否同步变化，无历史数据可证。
  ⚠️ `component` 的端点（2026-12-01）代理到
  `https://www.component.power-knowledge.tech/version.json`，同样是**跨机** HTTPS，
  必须带 SNI 与 Host。该文件不是子站自己生成的：子站是零构建静态站、无哨兵，
  由香港机 cron 从 `current/index.html` 的两段式 `app-version` 提取后写成三段式，
  按用户指定口径 `0.26 → 0.0.26`（major.0.minor），文件放在 releases 之外跨发版持久。
  2026-12-14 旧香港机停用后 cron 已在新机重建，当前站点 v0.29 ⇒ 端点 0.0.29。
  `check-versions.mjs` 不认 version.json，仍报「读不到哨兵」，属已知告警。
  ⚠️ `wh` 的 `/api/health` 仍返回 `dev`（`NEXT_PUBLIC_APP_VERSION` 没在构建时注入），
  但它**不再因此没有端点**：2026-12-21 起 cron 从服务器 `package.json` 生成
  `/var/www/work-hours/version.json`，门户 `= /api/version/wh` 同源 alias 该文件。
  不要改回代理 `/api/health` —— 那个值仍会被前端正则丢弃。
  `wh` 的 id 取域名前缀，**不等于**服务器目录名 `/var/www/work-hours`
  （systemd 服务 `work-hours`、PORT=3400）—— 内网站豁免 `/var/www/<id>` 约定。
  ⚠️ `pm` 的端点（2026-11-18 20:17 补）代理到 `127.0.0.1:3300/api/health`，
  与 `smartbin` 同构。**不要写成 3000**：同机 3000 是另一个应用，health 报
  `1.0.0`，接错会把假版本送上卡片。补端点前线上已到 0.4.4 而卡片停在 0.4.1，
  是用户实测指出「版本没有跟随」后修掉的。
  ⚠️ **smartbin 是端点契约的例外**（2026-11-11 19:10 起）：它的 `deploy/push.sh`
    不写哨兵、`deploy/audit-version-sync.py` 也不检查哨兵，当日 19:02 发到 0.5.0 后
    哨兵仍停在 17:06 手工写的 0.3.1，门户便一直显示旧号。改为 nginx `proxy_pass`
    到 `127.0.0.1:3311/api/health`，`useLiveVersions` 兼容 `{ version }` JSON 响应，
    数据源是运行中的应用本身，子站发版后门户自动跟上；服务重启瞬间端点可能 502，
    前端静默回退静态值。其余各站仍是哨兵纯文本，别把这条改回 `alias` 哨兵。
  ⚠️ **v1.8.10 才真正接通内网页**：此前 `useLiveVersions` 只在首页公开站卡片墙被消费，
     `/internal` 的 `InternalPage` 直接传 `site.version`，端点形同虚设。2026-11-11
     smartbin 16:47 发版 0.3.0、线上 `/internal` 仍显示 0.2.2，实测暴露后改由 App
     把 `liveVersions` 传入 InternalPage。别再把这行改回静态值。
  `scripts/check-versions.mjs` 仍显式跳过**全部** internal 站点，不与公开站混在同一套漂移巡检里
  （跳过是为了不制造「未找到哨兵」的假告警，见该脚本注释）。
  ✅ 2026-12-21 起 19 张卡全部有实时端点，静态值由每小时的
  `.github/workflows/sync-versions.yml` 自动比对并开 PR 回填 `sites.json` 与 `deploy/sites.yml`，
  不再需要人工追号；只有 PR 未合并时静态兜底会短暂落后。
  ⚠️ 门户 nginx 的端点定义在本仓库 `deploy/nginx-entrance.conf`，但 **CI 只发 `dist`**，
     新增/修改端点必须手工同步到服务器，否则线上仍是 200 + HTML、前端静默降级到静态值。
- 前三站的 `id` 等于服务器 web 根目录名（`/var/www/validation-test`、`/var/www/psu-model`、
  `/var/www/smartbin`），与公开站同一约定；`io`、`pm`、`wh`、`connect` 是挂独立域名的
  团队系统，不走站群 web 根（其中 `connect` 在 47.250.38.16 从机，门户跨机取版本）。
  ⚠️ pm 已不在香港机：2026-11-18 新域名 `www.pm.power-knowledge.tech` 解析到
  43.142.148.37，该机有 `/var/www/pm` 与 `pm.service`（Next.js，`PORT=3300`，
  勿与同机 3000 端口的另一应用混淆）。门户已接 `/api/version/pm` 实时端点。
  ⚠️ pm 的裸域 `pm.power-knowledge.tech` **没有 443 证书**（SNI `unrecognized name`，
  仅 80 端口 301 到 www）。2026-11-18 用户仍要求卡片显示去掉 www，故按
  「`domain` 是显示文字、`url` 是实际跳转」的既有约定：`domain` 写裸名、
  `url` 保留 `https://www.pm.power-knowledge.tech/`。
  代价：把显示文字复制进浏览器（默认 https）会握手失败；点击卡片不受影响。
  要消除这个代价，须给服务器补裸域证书 —— 补好前别把 `url` 也改成裸域。
- 2026-11-07 接入时，validation-test 尚未写哨兵；2026-11-11 起三站已全部接入实时端点
  （其中 smartbin 走运行时健康接口，不依赖哨兵文件）。

## 外贸英语学习站（2026-11-10 接入，第一入口第 9 张卡片 · 序号 09）

`english.power-knowledge.tech` 是站群里第一个语言学习站。**2026-11-10 接入当时**它没有版本哨兵，
是当时唯一走静态值的公开站；**2026-12-21 复查哨兵已存在**（`/var/www/english/.deployed-version` = `1.15.3`），
门户 `/api/version/english` 返回实时值，`sites.json` 静态快照同日对齐为 1.15.3。
component 仍无子站哨兵，但由 cron 生成 version.json 接入实时端点（见下）。

2026-11-10 接入实测（历史记录，不是当前值）：

| 项 | 实测值 | 依据 |
|---|---|---|
| 跳转 | 裸名 301 → `www.english.power-knowledge.tech` | `curl -I https://english.power-knowledge.tech/` |
| 版本 | `1.0.0`（三段式、不带 `v`） | 站内页脚 `<span class="app-version">v1.0.0</span>` |
| 主色 | `#0f766e` | 站内 `assets/css/theme-vars.css` 的 `--color-brand` / `--color-primary` |
| web 根 | `/var/www/english` ⇒ `id = english` | 服务器只读实测 |
| 版本哨兵 | **当时不存在** | 服务器 `/var/www/english/.deployed-version` 当时无；`deploy/update.sh` 当时不写哨兵 |

2026-12-21 复查：

| 项 | 当前值 | 依据 |
|---|---|---|
| 版本哨兵 | `1.15.3` | 服务器 `/var/www/english/.deployed-version` 实读 |
| 门户端点 | `1.15.3` | `https://power-knowledge.tech/api/version/english` |
| 静态快照 | `1.15.3` | `sites.json` 同日对齐，端点故障时才兜底 |

接入初期的三条后果（卡片走静态值、巡检报「读不到哨兵」、发版须手工同步）在哨兵补齐后已失效，
仅作历史记录。排查时若再见到 english 显示旧号，先查哨兵与端点，不要沿用「该站没有哨兵」的旧结论。
实时版本体系现已生效，无需再改 CI / nginx；只有端点 404 时才回查哨兵是否丢失。

## 2026-11-10 内容口径审阅（english 接入后的连带更新）

english 是站群第一个语言学习站。接入后入口页有一批「只讲电源/光学、默认全是工程计算工具」的
旧文案会把新站排除在外，本次一并校正。**不改 URL、不改卡片顺序、不改站点清单**：

| 位置 | 旧口径 | 新口径 |
|---|---|---|
| 首屏眉标药丸 | 电源 · 光学 · 信息技术 | 电源 · 光学 · 信息技术 · **商务英语** |
| 首屏主标题 | 直达全部工程工具与课程 | 直达全部工具与学习站 |
| 首屏描述 | 电源与光学工具 + 信息技术实训课 | 补上建模与控制培训页、外贸邮件英语学习站 |
| 区块标题 / 导航 label | 工具与课程 | 工具与学习站（深链 `/tools` 与 DOM id `tools` 均未变） |
| 「共同的工程口径」 | 默认九站都有计算与公式 | 前两条限定「计算类工具」，内容站按站内说明标注出处与筹备进度 |
| 页脚免责声明 | 默认全部工具都有计算结果 | 计算工具 与 课程/语言学习资料 分开表述 |
| `index.html` SEO | 只列电源/光学工具与实训课 | 补全至 9 站范围，含外贸英语学习站 |

眉标之所以写「商务英语」而非泛称「英语」：该站范围是外贸询盘／报价／订单／索赔邮件，
不是通用英语教学；与「信息技术」同为四字，药丸读起来也齐整。

同时把 `sites.json` 与 `deploy/sites.yml` 的**静态版本快照**校准到 2026-11-10 服务器实测值：
`llc 3.3.1 / interleavedpfc 1.3.0 / ahb 2.3.1 / optical 4.6.0 / motor-lighting 3.0.4 /
web-training 2.4.2 / control-mode 1.4.3 / widget 2.3.1`；english 无哨兵，仍为 `1.0.0`。
这些值只是兜底：线上卡片版本由 `/api/version/<id>` 读服务器哨兵覆盖，端点失败时才用静态值，
所以同步它们不会改变线上显示。`deploy/sites.yml` 的「最后核对」日期与内网表格的
第 3 个系统 `io`（11-09 接入）、「其余五行」等旧计数也一并对齐。

## 电子元件知识库（2026-12-01 接入，第一入口第 10 张卡片 · 序号 10）

`component.power-knowledge.tech` 是零构建多文件静态站，源码在
[Gitee](https://gitee.com/leojiang--2020/electronic-component)，线上由香港机 web-deploy
按 `/var/www/aliyun-wisdom/releases/<时间戳>` 发版、`current` 软链切换（2026-12-01 实测）。
接入时门户卡上是占位值 0.1.0，实测站点已是两段式 0.26（首页 11 处页脚标记与
`app-version` 元素一致，日期 2026-12-01）。

| 项 | 实测值 | 依据 |
|---|---|---|
| 域名方向 | 裸名 301 → `www.component.power-knowledge.tech` | `curl -I` 与 verify-site.mjs |
| 版本端点 | 子站**没有**：`/version.json`、`/api/health`、`/health`、`/api/version`、`/version.txt`、`/changelog` 全 404；`/.deployed-version` 403（子站 deny 规则） | 2026-12-01 curl 实测 |
| 主机 / SSH | `47.250.38.16`（aliyun-sse，原 47.82.96.119 已废弃）；`D:/AI-Using/Web/aliyun-key/SSE.pem` 可登录 | 2026-12-14 实测 |
| 版本口径 | 用户指定 `0.26 → 0.0.26`（major.0.minor） | 2026-12-01 用户确认 |

实时链路：香港机 cron 读 `current/index.html` 的 `app-version`，改写成三段式写到
`/var/www/aliyun-wisdom/version.json`（**releases 之外**，换版不丢），子站 nginx 用
`location = /version.json { alias ...; }` 暴露；门户 nginx 跨机代理到
`/api/version/component`（带 SNI 与 Host），前端 `useLiveVersions` 零改动。
子站发版后无需改门户；`sites.json` 的 0.0.29 只是端点故障时的兜底。
`check-versions.mjs` 不认 version.json，仍会报「读不到哨兵」，属已知告警。

## 2026-12-21 全量版本对齐

门户 19 张卡逐一比对实时端点与 `sites.json` 静态快照，14 张一致、5 张漂移，本轮已对齐：

| 站点 | 静态旧值 | 实测新值 | 版本源 |
|---|---|---|---|
| widget | 2.4.23 | **2.4.27** | `/var/www/widget/.deployed-version` |
| english | 1.1.20 | **1.15.3** | `/var/www/english/.deployed-version`（哨兵已生成） |
| smartbin | 2.1.48 | **2.1.52** | `127.0.0.1:3311/api/health` |
| reliability | 0.35.0 | **0.65.0** | `127.0.0.1:3310/api/health`（kernel 0.25.0） |
| wh | 0.8.22 | **1.0.2** | cron 从 `package.json` 生成 `version.json` |

同步文件：`src/data/sites.json`、`deploy/sites.yml`（公开站 8 处过期值一并校准）、
`README.md` 内网表格、`src/data/sites.ts` 变更注释。

## 2026-12-21 消除漂移：全端点 + 自动回填

漂移的根因是静态快照没有回写通道。本轮补齐最后两个端点并加上自动回填：

- `wh`：cron 从 `/var/www/work-hours/app/package.json` 生成 `/var/www/work-hours/version.json`，
  门户 `= /api/version/wh` 同源 alias；不再依赖返回 `dev` 的 `/api/health`。
- `io`：在 `sites.config.js` 的 `meta` 增加 `version` 字段，cron 生成 `/var/www/io/version.json`，
  门户 `/api/version/io` 跨机代理（同 connect / component）。
- 19 张卡现在全部有实时端点；静态快照由每小时 workflow
  `.github/workflows/sync-versions.yml` 比对并开 PR 回填 `sites.json` 与 `deploy/sites.yml`。

静态值现在只用于端点故障与 GitHub Pages 兜底；PR 未合并前最多落后一个小时。

## 新增一个子站

> **排序约定（2026-11-10 起，长期生效）**：没有特别注明时，**按上线时间排序** ——
> 新站追加到 `sites.json` 对应清单的末尾，不要插到前面。
> 渲染顺序 = 数组顺序，卡片序号 = 下标 + 1，所以新站自然拿到当前最大序号。
> 需要置顶、指定第 N 位或两站对调时，用户会明确注明；没注明就一律追加末尾。
> 对调过的站点属于「已特别注明」的既成事实，不要按上线时间擅自复原。

1. 改 **`src/data/sites.json`** —— 这是站点清单的单一数据源，卡片、数量统计、版本徽标都读它。
2. 字段约定：
   - `id` 必须等于该站在服务器上的 web 根目录名（巡检脚本按 `/var/www/<id>/.deployed-version` 取版本）。
   - `version` 写**不带 `v`** 的纯语义化版本号，渲染时统一补 `v`（见 `src/data/sites.ts` 的注释）。
     必须**三段式 `x.y.z`**：`useLiveVersions` 的取值正则只认 `^v?(\d+\.\d+\.\d+)$`，
     子站哨兵若写成两段式（如 `v1.0`）会被静默丢弃、卡片退回静态值，而且不报任何错。
   - `accent` 取该站自己的 `--color-primary`，让卡片点缀色与子站一致。
3. 若新子域要用 `www.` 别名，**必须先重签证书**：当前通配符 `*.power-knowledge.tech` 只覆盖一级子域，
   且各 `www.` 名称是逐个手工附加进 SAN 的，不是通配符带来的。

## 本地开发

```bash
npm install
npm run dev            # 开发预览
npm run build          # tsc --noEmit && vite build
npm run preview        # 预览构建产物

npm run verify:version # 版本号单一来源门禁（CI 硬门禁）
npm run check:versions -- --host 43.142.148.37 --key ~/.ssh/pfc_ci   # 子站版本漂移巡检
```

## 版本号约定（不要绕开）

唯一来源是 `package.json` 的 `version`，由 `vite.config.ts` 的 `define` 注入为全局常量
`__APP_VERSION__`，页头徽标与页脚各渲染一次同一个常量。`scripts/verify-version.mjs`
会断言「没有任何地方硬编码 `vX.Y.Z`」且「两个显示点都引用同一常量」。
**改版本号 = 只改 `package.json`。**

## 两处容易踩的坑

1. **`base: './'` 不能改成 `'/'`。**
   同一份 `dist` 要同时服务根路径（自有域名）与子路径（GitHub Pages）。改成绝对路径会让
   Pages 通道整站白屏。
2. **入口页的 nginx 与 LLC 站的 `server_name` 有互斥关系。**
   `power-knowledge.tech` / `www.power-knowledge.tech` 这两个名字在改造前挂在 LLC 站的
   server 块上。既然它们现在归入口页，就必须从 LLC 站的配置里删掉 ——
   两个 server 块声明同一个 `server_name` 会触发 nginx `conflicting server name` 警告，
   匹配顺序变得不可预期。

## 站群留言板后端（`server/feedback-api/`）

本站是纯静态门户，但**站群**自 2026-11-02 起不再全静态：六个工具/课程站各加了
「读者留言」，留言的可见性必须在服务端判定，因此有一个自建 Node 服务。

它放在本仓库，是因为入口站是站群的协调点（nginx 里的 `/api/version/<id>` 与
`/api/unread` 端点都在这里），而不是因为本站自己用到了这套留言服务 ——
入口页只取同源的静态端点（nginx `alias` 直读文件），不经过 8792 / 8791 两个 Node 服务。

| 项 | 值 |
|---|---|
| 代码 | `server/feedback-api/`（`index.mjs` / `sites.mjs` / `init-site.mjs`）|
| 部署位置 | 服务器 `/opt/feedback-api/`，systemd 单元 `feedback-api.service` |
| 监听 | `127.0.0.1:8792`，由各站 nginx 的 `location ^~ /api/` 反代 |
| 接入站点 | llc / interleavedpfc / ahb / optical / web-training（widget 另有单站版，端口 8791）|

部署、初始化管理员（一次性令牌，密码不经过聊天记录）、备份与排障，
全部写在 **`server/feedback-api/README.md`**，改动前先读它。

⚠️ 本仓库的 CI **只发布 `dist`**，不会部署 `/opt/feedback-api`。
后端代码变更须按上述 README 手工同步到服务器，否则前端会报「留言服务尚未就绪」。

## 站群未读留言角标（`server/unread-aggregator/`）

2026-11-07 起，首页 6 个**已接入留言板**的站点卡片在「该站有未读留言」时显示数字角标（公开站现为 10 个；未接留言板的站点不参与角标，2026-12-01 新增的 component 是否接入尚未核实），
**为 0 的站不显示 0**。数据链路与 `useLiveVersions` 同型：

```
两个留言库 ──只读统计(60s)──▶ /var/lib/entrance-unread/unread.json
                                    │ nginx alias（同源、no-store）
                                    ▼
                           GET /api/unread ──▶ src/data/useUnread.ts ──▶ SiteCard 角标
```

| 项 | 口径 |
|---|---|
| 「未查看」定义 | 两个库统一的 `messages.status = 'new'`；在子站后台标记 `read` / `archived` 后 ≤60 秒角标自动消失 |
| 6 站来源 | `feedback-api` 管 5 站（库带 `site` 列）+ `widget-api` 单站库 |
| 清零机制 | **无第二套状态**，入口站不记 `lastSeen`，不支持「点一下消掉」 |
| 隐私边界 | 🔴 **未读数量对全体访客公开**（不含留言正文、联系方式、任何一条记录内容）。首页文案已相应改为「留言内容仅本人可见，入口站只公开提示各站是否有新留言」 |
| 降级 | 端点 404 / 返回 HTML / 聚合停摆超 10 分钟 → 静默隐藏全部角标。GitHub Pages 兜底通道无此端点，天然不显示 |

部署与验收见 **`server/unread-aggregator/README.md`**；nginx 端点定义在
`deploy/nginx-entrance.conf`。CI 只发 `dist`，这两处都须手工同步到服务器。

## 部署链路

- `deploy-lighthouse.yml` —— 正式域名。需要仓库 secrets：`LH_HOST` / `LH_USER` / `LH_ROOT`
  （`/var/www/entrance`）/ `LH_SSH_KEY` / 可选 `LH_PORT`。未配置时**优雅跳过**（job 仍显绿，
  属假绿），因此判断是否真的部署了必须下钻到步骤级看 `Deploy to server over SSH` 是 success 还是 skipped。
- `deploy.yml` —— GitHub Pages 兜底，与上者并行独立。
- 服务器侧细节与站群对照表见 `deploy/sites.yml`（文档性质，不被工作流解析）。
