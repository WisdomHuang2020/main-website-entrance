/**
 * analytics —— 站群访问量统计与后台认证服务
 * ============================================================================
 * 数据来源：nginx 的 access log（每个站一个独立文件），**不向前端埋点**。
 *
 * 为什么不用前端上报：
 *   ① 要改 10 个子站，每个都得发一次版；
 *   ② 广告拦截器/隐私插件会拦掉上报请求，数据天然缺失；
 *   ③ 服务端日志无法被客户端伪造，口径可复现。
 *
 * 统计口径（写死在这里，前端不再二次计算）：
 *   · PV —— 每个站每天的**文档请求数**。计入：`GET /`、`GET /path`、
 *           `GET /path/`、`GET /xxx.html`。排除：静态资源（js/css/图片/字体/
 *           map）、`/api/*`、非 2xx/3xx 状态码。
 *   · UV —— 同口径下的独立 IP 数。
 *   · 爬虫按 UA 粗筛排除（bot/spider/crawler/slurp/headless 等），
 *     宁可少算也不虚高。
 *
 * 认证：
 *   · 密码用 scrypt 加盐哈希，存 `/etc/entrance-admin/credentials.json`；
 *   · 会话是用 HMAC-SHA256 签名的过期时间戳，放 HttpOnly + Secure + SameSite=Lax
 *     的 cookie 里 —— 服务端不存 session，重启不掉线（签名自带过期）。
 *   · 首次启动若无凭据文件，用 ADMIN_INIT_PASSWORD 初始化；未提供则随机生成并打印到
 *     journal，必须从 `journalctl -u entrance-analytics` 取一次。
 *
 * 缓存：解析全部日志约几百毫秒，按 TTL 缓存 5 分钟，避免每次刷新都全量扫。
 */

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { createInterface } from 'node:readline'

const PORT = Number(process.env.PORT || 8793)
/**
 * 日志目录（可多个，逗号分隔）。
 * 第二个 /var/log/nginx-remote 是「阿里云新加坡站」(47.250.38.16) 的日志副本，
 * 由 /usr/local/bin/sync-remote-logs.sh 定时拉取 —— 那台机器上跑着
 * io / magnetics / pm / skills / spice / xsk / zxj 七个站，本机没有它们的日志。
 */
const LOG_DIRS = (process.env.LOG_DIRS || '/var/log/nginx,/var/log/nginx-remote')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean)
const DATA_DIR = process.env.DATA_DIR || '/etc/entrance-admin'
const CRED_FILE = path.join(DATA_DIR, 'credentials.json')
const SITES_FILE = process.env.SITES_FILE || path.join(DATA_DIR, 'sites.json')
const CACHE_TTL = Number(process.env.CACHE_TTL || 300_000) // 5 分钟
const COOKIE_NAME = 'pk_admin'
const SESSION_TTL = 8 * 3600 // 8 小时
const MAX_DAYS = 14 // 与 logrotate 的 rotate 14 对齐

/**
 * 「当前在线」的时间窗（分钟）。
 *
 * 为什么取 10 而不是 5：
 *   阿里云新加坡站（47.250.38.16）的日志由 timer 每 10 分钟拉一次，本地看到的永远是
 *   「最多 10 分钟前」的快照。窗口小于 10 分钟的话，那 7 个站的在线数会周期性
 *   掉到 0（两次同步之间日志里没有新记录），看起来像集体掉线。
 *   取 10 分钟对齐同步周期，代价是对本机站点略微放宽了"在线"的判定。
 *
 * 口径：窗口内有过**文档请求**的独立 IP 数（与 PV/UV 同一套过滤规则）。
 *
 * ⚠️ 这个口径只能当兜底。它数的是「最近来过」，不是「现在还在」：
 *    页面开着不动就不再产生文档请求，日志里永远看不见人，门户那一行就长期显示 0
 *    （2026-11-10 用户报的「明明我自己就打开在这里」正是这个原因）。
 *    所以有会话服务的站（io / magnetics / spice / skills）改用**前端心跳**的
 *    实时会话数，见 readSessionOnline()；日志推算只留给没有登录态的站。
 */
const ONLINE_WINDOW_MIN = 10
const ONLINE_CACHE_MS = 15_000
const TAIL_BYTES = 512 * 1024

/**
 * 各站「会话在线数」快照。
 *
 * 由 /usr/local/bin/pull-station-online.sh（root，60 秒一次）从阿里云新加坡站
 * (47.250.38.16) 拉四个会话鉴权服务的 /health 写进来 —— 逐站字段为
 * `{ online, max }`，online 是「最近 3 分钟有心跳的会话数」。
 *
 * 为什么是文件而不是本服务自己去 SSH：
 *   entrance-analytics.service 以 www-data 运行且开了 NoNewPrivileges，
 *   读不到 /root/.ssh 里的私钥。为一个数字给公网 web 服务提权（或加 sudoers）
 *   都不划算，所以拆成「root 拉、服务只读」。
 */
const ONLINE_FILE = process.env.ONLINE_FILE || '/var/lib/entrance-analytics/online.json'
/** 快照超过这个年龄就当没有 —— 拉取任务挂掉时不能一直显示旧数字。 */
const ONLINE_FILE_MAX_AGE = Number(process.env.ONLINE_FILE_MAX_AGE || 300_000) // 5 分钟

/**
 * 后台账号名（2026-11-10 由 admin 改为 power-admin）。
 * 单一账号，所以放在常量里；要支持多账号得把 credentials.json 改成「用户名 → 哈希」
 * 的映射，并让会话 token 带上用户名（目前 token 只含过期时间）。
 */
const ADMIN_USER = process.env.ADMIN_USER || 'power-admin'

/* ── 站点清单：id 必须与日志文件名前缀一致 ───────────────────────────── */

/**
 * 统计范围 = 门户清单（sites.json）∪ 日志目录里实际存在的站。
 *
 * 为什么必须做并集：
 *   ① 有些站**不在门户卡片里，但仍需要统计** —— mag-integ 就是这种情况，
 *      用户明确要求包含它，而 sites.json 里没有这条；
 *   ② 新站上线时容易忘改 sites.json，只统计清单会静默漏掉，
 *      且页面上不会报错，只会看到一行 0 或者干脆没有这一行。
 *
 * 清单里没有的站用 id 当显示名 —— 不猜中文名，宁可难看也不要写错。
 * 唯一例外是 entrance（门户首页本身，它有独立日志，但不是"子站"）。
 */
function loadSites() {
  const out = []
  try {
    const raw = JSON.parse(fs.readFileSync(SITES_FILE, 'utf8'))
    for (const s of raw) out.push({ id: s.id, name: s.name, internal: !!s.internal })
  } catch (e) {
    console.error('[analytics] 读取站点清单失败:', e.message)
  }

  const seen = new Set(out.map((s) => s.id))
  for (const { siteId: id } of scanLogFiles()) {
    if (seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      name: id === 'entrance' ? '总入口 · 门户首页' : id,
      internal: id === 'io',
      unlisted: true,
    })
  }
  return out
}

/**
 * 日志文件名 → 站点 id。
 * `entrance-www.access.log` 归并到 `entrance`（同一个站的两个 server_name）；
 * `access.log`（未匹配 Host 的兜底日志）不归属任何站，直接跳过。
 */
function siteIdFromLog(name) {
  const m = name.match(/^([a-z0-9-]+?)(?:-www)?\.access\.log/)
  return m ? m[1] : null
}

/* ── 日志解析 ───────────────────────────────────────────────────────── */

// combined: IP - - [time] "METHOD PATH PROTO" STATUS BYTES "REFERER" "UA"
const LINE_RE =
  /^(\S+) \S+ \S+ \[([^\]]+)\] "([A-Z]+) (\S+)[^"]*" (\d{3}) \S+ "([^"]*)" "([^"]*)"/i

const STATIC_EXT = new Set([
  '.js', '.mjs', '.css', '.map', '.png', '.jpg', '.jpeg', '.gif', '.webp',
  '.svg', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.eot', '.mp4', '.webm',
  '.pdf', '.zip', '.txt', '.xml', '.json', '.webmanifest',
])

const BOT_RE =
  /bot|spider|crawler|slurp|bingpreview|facebookexternalhit|headless|python-requests|curl\/|wget\/|go-http-client|okhttp|scrapy|axios\//i

/** 只统计"人访问页面"的请求：GET 文档、2xx/3xx、非 API、非静态资源。 */
function isDocumentHit(method, urlPath, status, ua) {
  if (method !== 'GET') return false
  if (status[0] !== '2' && status[0] !== '3') return false
  if (urlPath.startsWith('/api/')) return false
  const clean = urlPath.split('?')[0].split('#')[0]
  const ext = path.extname(clean).toLowerCase()
  if (ext && STATIC_EXT.has(ext)) return false
  if (BOT_RE.test(ua)) return false
  return true
}

/** `10/Nov/2026:15:52:24 +0800` → `2026-11-10` */
const MONTHS = {
  Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
  Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
}
function dayFromStamp(stamp) {
  const m = stamp.match(/^(\d{2})\/([A-Za-z]{3})\/(\d{4})/)
  if (!m) return null
  const mm = MONTHS[m[2]]
  return mm ? `${m[3]}-${mm}-${m[1]}` : null
}

/**
 * `10/Nov/2026:17:40:59 +0800` → 毫秒时间戳。
 *
 * 必须带时区一起算：日志里的时间戳自带 +0800，而服务器可能跑在 UTC。
 * 只取时分秒再与 Date.now() 比会差 8 小时，在线数会一直是 0。
 */
function stampToMs(stamp) {
  const m = stamp.match(/^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/)
  if (!m) return null
  const mon = MONTHS[m[2]]
  if (!mon) return null
  const tz = `${m[7].slice(0, 3)}:${m[7].slice(3)}`
  const ms = Date.parse(`${m[3]}-${mon}-${m[1]}T${m[4]}:${m[5]}:${m[6]}${tz}`)
  return Number.isFinite(ms) ? ms : null
}

/**
 * 只读文件尾部若干字节并按行切分。
 *
 * 「当前在线」只需要最近十几分钟的记录，日志动辄上 MB 时全量扫描太慢。
 * 从中间开始读的第一行多半是残缺的，直接丢掉。
 */
function readTailLines(file, maxBytes = TAIL_BYTES) {
  let size = 0
  try {
    size = fs.statSync(file).size
  } catch {
    return []
  }
  if (!size) return []

  const start = Math.max(0, size - maxBytes)
  const buf = Buffer.alloc(size - start)
  let fd
  try {
    fd = fs.openSync(file, 'r')
    fs.readSync(fd, buf, 0, buf.length, start)
  } catch {
    return []
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }

  const lines = buf.toString('utf8').split('\n')
  if (start > 0) lines.shift() // 首行残缺
  return lines.filter(Boolean)
}

/** 逐行读普通文件或 .gz，回调 (line) */
async function readLines(file, onLine) {
  const isGz = file.endsWith('.gz')
  const stream = fs.createReadStream(file)
  const src = isGz ? stream.pipe(zlib.createGunzip()) : stream
  const rl = createInterface({ input: src, crlfDelay: Infinity })
  for await (const line of rl) {
    if (line) onLine(line)
  }
}

/**
 * 扫描所有日志目录，返回 [{ siteId, file }]。
 *
 * 同一站点在两个目录都出现时不做特殊处理 —— 都是该站的日志，PV 相加是对的
 * （真出现同名文件，说明该站有两个实例，合并统计反而更符合"这个站多少访问"）。
 */
function scanLogFiles() {
  const out = []
  for (const dir of LOG_DIRS) {
    let names = []
    try {
      names = fs.readdirSync(dir)
    } catch {
      continue // 目录还没建（比如远端日志尚未同步过）不算错误
    }
    for (const name of names) {
      const id = siteIdFromLog(name)
      if (id) out.push({ siteId: id, file: path.join(dir, name) })
    }
  }
  return out
}

/* ── 聚合与缓存 ─────────────────────────────────────────────────────── */

let cache = { at: 0, days: 0, data: null }

async function collect(days) {
  const now = Date.now()
  if (cache.data && cache.days === days && now - cache.at < CACHE_TTL) {
    return cache.data
  }

  const sites = loadSites()
  const allFiles = scanLogFiles()

  // 只保留最近 days 天
  const keep = new Set()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000)
    keep.add(d.toISOString().slice(0, 10))
  }

  /** @type {Record<string, Record<string, {pv:number, ips:Set<string>}>>} */
  const perSite = {}
  for (const s of sites) perSite[s.id] = {}

  // 全期 IP 集合：单站一个、全局一个。
  // ⚠️ 汇总 UV **不能**把各天的独立 IP 数相加 —— 同一个人连着来 7 天会被算 7 次，
  // 同一人访问两个站也会各算一次。实测 7 天：累加得 2279，真实去重只有 1319。
  // 所以这里保留集合求并集，UV 才有"多少人"的含义。
  const siteIps = new Map()
  const allIps = new Set()

  for (const s of sites) {
    for (const { file } of allFiles.filter((f) => f.siteId === s.id)) {
      let ok = true
      await readLines(file, (line) => {
        if (!ok) return
        const m = LINE_RE.exec(line)
        if (!m) return
        const day = dayFromStamp(m[2])
        if (!day || !keep.has(day)) return
        if (!isDocumentHit(m[3], m[4], m[5], m[7])) return
        const bucket = (perSite[s.id][day] ||= { pv: 0, ips: new Set() })
        bucket.pv++
        bucket.ips.add(m[1])
        let set = siteIps.get(s.id)
        if (!set) siteIps.set(s.id, (set = new Set()))
        set.add(m[1])
        allIps.add(m[1])
      }).catch((e) => {
        // 单个日志坏掉不该让整体失败（比如正在被 logrotate 改名）
        console.error(`[analytics] 读取失败 ${file}: ${e.message}`)
        ok = false
      })
    }
  }

  // 补齐缺失的日期（图表需要连续轴）
  const dayList = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000)
    dayList.push(d.toISOString().slice(0, 10))
  }

  const siteRows = sites.map((s) => {
    const series = dayList.map((day) => {
      const b = perSite[s.id]?.[day]
      return { day, pv: b ? b.pv : 0, uv: b ? b.ips.size : 0 }
    })
    return {
      id: s.id,
      name: s.name,
      internal: s.internal,
      unlisted: !!s.unlisted,
      pv: series.reduce((a, x) => a + x.pv, 0),
      // UV 取全期 IP 并集，不是按天累加（见上面 siteIps 的注释）
      uv: siteIps.get(s.id)?.size ?? 0,
      series,
    }
  })

  const totals = dayList.map((day, i) => ({
    day,
    pv: siteRows.reduce((a, s) => a + s.series[i].pv, 0),
    uv: siteRows.reduce((a, s) => a + s.series[i].uv, 0),
  }))

  const data = {
    generatedAt: new Date().toISOString(),
    days: dayList,
    sites: siteRows.sort((a, b) => b.pv - a.pv),
    totals,
    grand: {
      pv: siteRows.reduce((a, s) => a + s.pv, 0),
      // 全站全期去重：同一个人访问多个站只算一次，这才是"多少人"
      uv: allIps.size,
    },
  }

  cache = { at: now, days, data }
  return data
}

/* ── 当前在线 ───────────────────────────────────────────────────────── */

let onlineCache = { at: 0, data: null }

/**
 * 读会话在线数快照，返回 `{ 站点id: { online, max } }`。
 *
 * 读失败（文件还没生成）、内容过期、单站 online 为 null（该站鉴权服务挂了）
 * 都只是「这一站没数据」—— 调用方会退回日志推算。三种情况都不抛异常：
 * 在线数是页面上一个小绿点，不该因为它让整个接口 500。
 */
function readSessionOnline() {
  const out = {}
  let raw
  try {
    raw = JSON.parse(fs.readFileSync(ONLINE_FILE, 'utf8'))
  } catch (e) {
    // ENOENT = 拉取任务还没装好，属正常情况，不刷日志
    if (e.code !== 'ENOENT') console.warn('[analytics] 读取在线快照失败:', e.message)
    return out
  }

  // 快照里的 at 是秒级时间戳；时钟偏差算出来会是负数，同样当作新鲜
  const age = Date.now() - Number(raw.at || 0) * 1000
  if (!Number.isFinite(age) || age > ONLINE_FILE_MAX_AGE) {
    console.warn(`[analytics] 在线快照已过期 ${Math.round(age / 1000)}s，退回日志推算`)
    return out
  }

  for (const [id, rec] of Object.entries(raw.sites || {})) {
    if (!rec || !Number.isFinite(rec.online)) continue // 该站服务异常，交给日志兜底
    out[id] = {
      online: rec.online,
      max: Number.isFinite(rec.max) ? rec.max : null,
    }
  }
  return out
}

/**
 * 当前在线，按站统计。
 *
 * 两套口径并存，逐站择一：
 *   · 有会话服务的站 → 前端心跳算出的在线**会话**数（source: 'session'）；
 *   · 其余站（pm / xsk / zxj / entrance 等无登录态）→ 日志窗口内的独立 IP（source: 'log'）。
 * 前端据此把会话站显示成「N / 上限」。
 *
 * total 是**各站相加**，不做跨站去重：目的是「总共占了几个在线位」，
 * 不是「去重后多少人」。旧版用全站 IP 并集求 total，那个数无法由会话数推出。
 *
 * 日志部分只读**当前**日志（\*.access.log）的尾部：轮转文件里必然是旧数据。
 * 这里是同步 IO —— 14 个文件各读 512 KB，约几十毫秒，而接口有 15 秒缓存、
 * 后台又只有一个人用，不值得为它引入流式复杂度。
 */
function collectOnline() {
  const now = Date.now()
  const from = now - ONLINE_WINDOW_MIN * 60_000
  const perSite = new Map()

  for (const { siteId, file } of scanLogFiles()) {
    if (!/\.access\.log$/.test(path.basename(file))) continue
    for (const line of readTailLines(file)) {
      const m = LINE_RE.exec(line)
      if (!m) continue
      const ts = stampToMs(m[2])
      if (ts === null || ts < from) continue
      if (!isDocumentHit(m[3], m[4], m[5], m[7])) continue
      let set = perSite.get(siteId)
      if (!set) perSite.set(siteId, (set = new Set()))
      set.add(m[1])
    }
  }

  const sessions = readSessionOnline()
  const sites = loadSites().map((s) => {
    const base = {
      id: s.id,
      name: s.name,
      internal: s.internal,
      unlisted: !!s.unlisted,
    }
    const live = sessions[s.id]
    if (live) return { ...base, online: live.online, max: live.max, source: 'session' }
    return { ...base, online: perSite.get(s.id)?.size ?? 0, source: 'log' }
  })

  return {
    windowMin: ONLINE_WINDOW_MIN,
    generatedAt: new Date().toISOString(),
    total: sites.reduce((a, s) => a + s.online, 0),
    // 前端拿它决定要不要显示「/ 上限」，也方便排查「为什么这一站是日志口径」
    sessionSites: sites.filter((s) => s.source === 'session').map((s) => s.id),
    sites,
  }
}

/* ── 凭据与会话 ─────────────────────────────────────────────────────── */

function ensureCreds() {
  if (fs.existsSync(CRED_FILE)) {
    return JSON.parse(fs.readFileSync(CRED_FILE, 'utf8'))
  }
  const init = process.env.ADMIN_INIT_PASSWORD || crypto.randomBytes(9).toString('base64url')
  const creds = {
    salt: crypto.randomBytes(16).toString('hex'),
    hash: '',
    secret: crypto.randomBytes(32).toString('hex'),
    updatedAt: new Date().toISOString(),
  }
  creds.hash = hashPassword(init, creds.salt)
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(CRED_FILE, JSON.stringify(creds, null, 2), { mode: 0o600 })
  console.log(`[analytics] 已生成初始凭据。账号 admin，密码：${init}`)
  console.log('[analytics] 请尽快通过后台「修改密码」改掉。')
  return creds
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex')
}

function verifyPassword(password, creds) {
  const got = Buffer.from(hashPassword(password, creds.salt), 'hex')
  const want = Buffer.from(creds.hash, 'hex')
  return got.length === want.length && crypto.timingSafeEqual(got, want)
}

function signToken(creds) {
  const exp = Date.now() + SESSION_TTL * 1000
  const payload = String(exp)
  const sig = crypto.createHmac('sha256', creds.secret).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

function verifyToken(token, creds) {
  if (!token) return false
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return false
  const exp = Number(payload)
  if (!Number.isFinite(exp) || exp < Date.now()) return false
  const want = crypto.createHmac('sha256', creds.secret).update(payload).digest('base64url')
  // 长度不同时 timingSafeEqual 会抛错，先比长度
  if (sig.length !== want.length) return false
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))
}

function readCookie(req, name) {
  const raw = req.headers.cookie || ''
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return null
}

/* ── HTTP ──────────────────────────────────────────────────────────── */

function json(res, code, body, headers = {}) {
  const buf = Buffer.from(JSON.stringify(body))
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': buf.length,
    'Cache-Control': 'no-store',
    ...headers,
  })
  res.end(buf)
}

function readBody(req, limit = 8 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(new Error('body too large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {})
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const p = url.pathname

  try {
    // 健康检查（不鉴权）
    if (p === '/health') return json(res, 200, { ok: true })

    if (!p.startsWith('/api/admin/')) return json(res, 404, { error: 'not found' })

    const creds = ensureCreds()

    // 登录
    if (p === '/api/admin/login' && req.method === 'POST') {
      const { username, password } = await readBody(req)
      if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return json(res, 400, { error: '账号和密码都不能为空' })
      }
      // 账号与密码任一不符都返回同一句提示 —— 不告诉对方"账号对不对"，
      // 免得被用来枚举用户名（虽然这里只有一个账号，习惯保持一致）。
      if (username !== ADMIN_USER || !verifyPassword(password, creds)) {
        // 固定 300ms 延迟，抹平爆破速率
        await new Promise((r) => setTimeout(r, 300))
        return json(res, 401, { error: '账号或密码不对' })
      }
      const token = signToken(creds)
      return json(
        res,
        200,
        { ok: true },
        {
          'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL}`,
        },
      )
    }

    // 除登录外都要鉴权
    if (!verifyToken(readCookie(req, COOKIE_NAME), creds)) {
      return json(res, 401, { error: '未登录或会话已过期' })
    }

    if (p === '/api/admin/logout' && req.method === 'POST') {
      return json(res, 200, { ok: true }, {
        'Set-Cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
      })
    }

    if (p === '/api/admin/me') {
      return json(res, 200, { ok: true, user: ADMIN_USER })
    }

    if (p === '/api/admin/password' && req.method === 'POST') {
      const { current, next } = await readBody(req)
      if (typeof current !== 'string' || !verifyPassword(current, creds)) {
        return json(res, 401, { error: '当前密码不对' })
      }
      if (typeof next !== 'string' || next.length < 8) {
        return json(res, 400, { error: '新密码至少 8 位' })
      }
      const salt = crypto.randomBytes(16).toString('hex')
      const updated = {
        salt,
        hash: hashPassword(next, salt),
        secret: crypto.randomBytes(32).toString('hex'), // 轮换密钥：改密码后所有旧会话立即失效
        updatedAt: new Date().toISOString(),
      }
      fs.writeFileSync(CRED_FILE, JSON.stringify(updated, null, 2), { mode: 0o600 })
      // 用新密钥重新签发，让当前会话不掉线
      const token = signToken(updated)
      return json(res, 200, { ok: true }, {
        'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL}`,
      })
    }

    if (p === '/api/admin/online') {
      const now = Date.now()
      if (!onlineCache.data || now - onlineCache.at > ONLINE_CACHE_MS) {
        onlineCache = { at: now, data: collectOnline() }
      }
      return json(res, 200, onlineCache.data)
    }

    if (p === '/api/admin/stats') {
      const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 7, 1), MAX_DAYS)
      const data = await collect(days)
      return json(res, 200, data)
    }

    return json(res, 404, { error: 'not found' })
  } catch (e) {
    console.error('[analytics] 请求失败', req.url, e)
    return json(res, 500, { error: 'internal error' })
  }
})

fs.mkdirSync(DATA_DIR, { recursive: true })
ensureCreds()
server.listen(PORT, '127.0.0.1', () => {
  console.log(`[analytics] listening on 127.0.0.1:${PORT}, logs=${LOG_DIRS.join(',')}, data=${DATA_DIR}`)
})
