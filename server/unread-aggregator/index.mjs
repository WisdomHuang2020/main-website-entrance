'use strict'
/**
 * 站群未读留言聚合（只读）
 * ---------------------------------------------------------------------------
 * 目的：把 9 个公开站「status='new' 的留言条数」汇总成一份公开可读的 JSON，
 *       供入口门户 power-knowledge.tech 的站点卡片显示角标。
 *       2026-12-28 起另并入 1 个内部站 connect 的未读数（远端快照源，见下）。
 *
 * 数据来自同一台机器上的两个 SQLite 库（实测 2026-11-07 线上均在线）：
 *   · /var/lib/feedback-api/data.db —— messages 表带 site 列，管 5 个站
 *   · /var/lib/widget-api/data.db   —— 单站表，无 site 列，只管 widget
 *
 * 为什么只读、且一律不碰那两个服务：
 *   · 留言正文、管理员哈希、会话令牌都在这两个库里，聚合层没有理由写它们；
 *   · 两个服务分别以 www-data 跑在 8792 / 8791，改动它们要重启、要回归，
 *     而本需求只要一个数字。用只读直连，改动面压到最小。
 *
 * ⚠️ 失败纪律（比成功路径更重要）：
 *   任何一个库打不开 / 查询失败 → **保留上一次的产物并以非零码退出**。
 *   绝不写一份「全 0」或「半份」数据 —— 那会让入口站看起来「没有新留言」，
 *   而真实情况是聚合挂了。前端另有新鲜度校验，超时后静默隐藏角标。
 *
 * 运行方式：systemd timer 每 60 秒调一次（oneshot），无端口、无常驻进程。
 * 本地干跑：
 *   FEEDBACK_DB=/tmp/feedback.db WIDGET_DB=/tmp/widget.db OUT=/tmp/unread.json node index.mjs
 */
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, writeFileSync, renameSync, existsSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

const FEEDBACK_DB = process.env.FEEDBACK_DB || '/var/lib/feedback-api/data.db'
const WIDGET_DB = process.env.WIDGET_DB || '/var/lib/widget-api/data.db'
// connect（照明通信与控制技术，47.250.38.16 内部站）2026-12-28 接入：
// 它的留言库不在本机，数据来自 connect-unread-pull.timer 每 60 秒从
// connect 站公开计数端点（/api/feedback/unread，IP 白名单 43.142.148.37）拉来的快照。
const CONNECT_UNREAD_FILE =
  process.env.CONNECT_UNREAD_FILE || '/var/lib/entrance-unread/connect-unread.json'
// 快照新鲜度容限：采集每 60 秒一轮，5 分钟内仍视为有效；
// 超过就当作远端采集断了，本轮不并入 connect（前端角标随之隐藏）。
const CONNECT_FRESH_MS = 5 * 60 * 1000
const OUT = process.env.OUT || '/var/lib/entrance-unread/unread.json'

/**
 * 站点清单必须与 server/feedback-api/sites.mjs 的 SITE_TABLE 保持一致。
 * ⚠️ 这里只列**已接入留言板**的 6 个公开站，不是 src/data/sites.json 的全部公开站：
 *    后者现为 9 个，control-mode / motor-lighting / english 没有留言板，故不在此列。
 *    2026-11-10 校正：旧注释写「与 6 个公开站保持一致」，在公开站增至 8 个后已失效，
 *    照旧口径添加站点会让聚合器去查不存在的留言库。
 * 单独列在这里而不是 import：服务器上只部署本目录，不部署前端 src/，
 * 也不该让一个只读统计脚本依赖留言服务的启动期模块。
 * 新增**接入留言板**的站时，本清单与 SITE_TABLE / 库初始化一起改（见 README）。
 *
 * ⚠️ 漏改这里的后果不是「该站未读不显示」，而是**整个聚合任务 throw 退出** ——
 *    连旧站的未读都不再更新。2026-11-10 接三个新站时忘了改，服务每分钟失败一次
 *    跑了整夜，直到 11-11 用户反馈才暴露。这个严格校验是有意为之。
 */
const SITE_IDS = [
  // 顺序与 src/data/sites.json 一致（顺序不影响结果，只为便于人工对照）
  'llc',
  'interleavedpfc',
  'ahb',
  'control-mode',
  'widget',
  'web-training',
  'optical',
  'motor-lighting',
  'english',
]

/** 只读打开。readOnly + query_only 双保险：本进程永远不该产生一次写。 */
function openReadonly(path) {
  const db = new DatabaseSync(path, { readOnly: true })
  db.exec('PRAGMA query_only = ON')
  return db
}

function queryFeedback(db) {
  // messages.status 的取值域是 new / read / archived（feedback-api/index.mjs:316,742）
  const rows = db
    .prepare("SELECT site, COUNT(*) AS c FROM messages WHERE status = 'new' GROUP BY site")
    .all()
  const out = {}
  for (const r of rows) out[String(r.site)] = Number(r.c)
  return out
}

function queryWidget(db) {
  // 单站版没有 site 列（widget/server/index.mjs:270-279）
  const r = db
    .prepare("SELECT COUNT(*) AS c FROM messages WHERE status = 'new'")
    .get()
  return Number(r?.c ?? 0)
}

function main() {
  for (const p of [FEEDBACK_DB, WIDGET_DB]) {
    if (!existsSync(p)) throw new Error(`数据库不存在：${p}`)
  }

  const counts = Object.fromEntries(SITE_IDS.map((id) => [id, 0]))
  const sources = []

  const fb = openReadonly(FEEDBACK_DB)
  try {
    const bySite = queryFeedback(fb)
    for (const [site, c] of Object.entries(bySite)) {
      // 库里若出现清单外的 site（历史遗留 / 将来加了站没同步本表），
      // 不静默丢弃：直接报错，避免「有未读却不显示」这种最难发现的形态。
      if (!(site in counts)) throw new Error(`库中出现未登记的站点 id：${site}`)
      counts[site] = c
    }
    sources.push({ db: FEEDBACK_DB, sites: Object.keys(bySite).length })
  } finally {
    fb.close()
  }

  const wd = openReadonly(WIDGET_DB)
  try {
    counts.widget = queryWidget(wd)
    sources.push({ db: WIDGET_DB, sites: 1 })
  } finally {
    wd.close()
  }

  // connect 是**远端尽力而为源**，失败纪律与本地两库刻意不同：
  // 本地库打不开 → 整体失败退出（同机同生命周期，挂了就是挂了）；
  // 远端快照缺失 / 过期 / 结构不符 → 只跳过 connect，9 个本地站照常出数。
  // 理由：跨机链路（公网 HTTP + 对端服务）的可用性天然低于本机文件，
  // 不该让 connect 的抖动把本站角标全部拖成「聚合停摆」。
  try {
    const raw = readFileSync(CONNECT_UNREAD_FILE, 'utf8')
    const snap = JSON.parse(raw)
    const stamp =
      typeof snap.generatedAt === 'string' ? Date.parse(snap.generatedAt) : NaN
    const fresh = Number.isFinite(stamp) && Date.now() - stamp <= CONNECT_FRESH_MS
    if (
      fresh &&
      snap.ok === true &&
      snap.site === 'connect' &&
      Number.isInteger(snap.unread) &&
      snap.unread >= 0
    ) {
      counts.connect = snap.unread
      sources.push({ db: 'connect-unread.json（47.250 快照）', sites: 1 })
    } else {
      console.error(
        `[unread-aggregator] connect 快照不新鲜或结构不符，本轮跳过（generatedAt=${snap.generatedAt ?? '-'}）`,
      )
    }
  } catch (err) {
    // 快照不存在 / 坏 JSON：跳过 connect，不算聚合失败。
    console.error(
      `[unread-aggregator] connect 快照不可读，本轮跳过 connect：${err?.message || err}`,
    )
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const payload = {
    generatedAt: new Date().toISOString(),
    total,
    sites: counts,
  }

  // 原子写：先写同目录临时文件再 rename，nginx 任何时刻读到的都是完整 JSON。
  mkdirSync(dirname(OUT), { recursive: true })
  const tmp = `${OUT}.tmp`
  writeFileSync(tmp, JSON.stringify(payload, null, 2) + '\n', 'utf8')
  renameSync(tmp, OUT)

  console.log(
    JSON.stringify({
      ok: true,
      total,
      nonzero: Object.entries(counts).filter(([, c]) => c > 0),
      sources,
      out: OUT,
    }),
  )
}

try {
  main()
} catch (err) {
  // 只打印错误摘要，不打印任何留言内容；产物保持上一轮的值不动。
  console.error(`[unread-aggregator] 聚合失败，未覆盖 ${OUT}：${err?.message || err}`)
  process.exitCode = 1
}
