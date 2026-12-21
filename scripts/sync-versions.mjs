#!/usr/bin/env node
/**
 * 自动同步站点版本快照。
 *
 * 读取 src/data/sites.json 的全部站点，逐一请求门户同源版本端点，
 * 把实时版本与静态快照比对；若有漂移，更新 sites.json 与 deploy/sites.yml。
 *
 * 本脚本只改文件、不开 PR —— PR 由 .github/workflows/sync-versions.yml 创建。
 * 手工运行：node scripts/sync-versions.mjs
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITES_JSON = path.join(ROOT, 'src/data/sites.json')
const SITES_YML = path.join(ROOT, 'deploy/sites.yml')
const BASE = process.env.VERSION_BASE_URL || 'https://power-knowledge.tech'
const TIMEOUT = Number(process.env.VERSION_TIMEOUT_MS || 10000)
const SEM = 6

const sites = JSON.parse(fs.readFileSync(SITES_JSON, 'utf8'))

function extractVersion(raw) {
  const text = String(raw || '').trim()
  let candidate = text
  if (text.startsWith('{')) {
    try {
      const obj = JSON.parse(text)
      if (typeof obj.version === 'string') candidate = obj.version
    } catch {
      return null
    }
  }
  return candidate.replace(/^v/, '').match(/^\d+\.\d+\.\d+$/)?.[0] ?? null
}

async function fetchOne(site) {
  const url = `${BASE}/api/version/${encodeURIComponent(site.id)}`
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), cache: 'no-store' })
    if (!res.ok) return { id: site.id, error: `HTTP ${res.status}` }
    const version = extractVersion(await res.text())
    if (!version) return { id: site.id, error: 'unparseable version' }
    return { id: site.id, version, recorded: site.version }
  } catch (e) {
    return { id: site.id, error: e?.name === 'TimeoutError' ? 'timeout' : String(e?.message || e) }
  }
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++
        out[idx] = await fn(items[idx])
      }
    }),
  )
  return out
}

function updateSitesYml(text, updates) {
  let currentId = null
  return text
    .split('\n')
    .map((line) => {
      const idMatch = line.match(/^  - id:\s*(\S+)/)
      if (idMatch) currentId = idMatch[1]
      const versionMatch = line.match(/^(\s*version:\s*)(v?)(\d+\.\d+\.\d+)(.*)$/)
      if (versionMatch && currentId && updates.has(currentId)) {
        return `${versionMatch[1]}${versionMatch[2]}${updates.get(currentId)}${versionMatch[4]}`
      }
      return line
    })
    .join('\n')
}

const results = await mapLimit(sites, SEM, fetchOne)
const updates = new Map()
const errors = []

console.log('站点                       静态值        实时值        结论')
console.log('--------------------------------------------------------------')
for (const r of results) {
  if (r.error) {
    errors.push(r)
    console.log(`${r.id.padEnd(24)} ${'-'.padEnd(12)} ${'-'.padEnd(12)} 跳过：${r.error}`)
  } else if (r.version !== r.recorded) {
    updates.set(r.id, r.version)
    console.log(`${r.id.padEnd(24)} ${r.recorded.padEnd(12)} ${r.version.padEnd(12)} 漂移 -> 已更新`)
  } else {
    console.log(`${r.id.padEnd(24)} ${r.recorded.padEnd(12)} ${r.version.padEnd(12)} 一致`)
  }
}

if (updates.size === 0) {
  console.log('\n无漂移，未修改任何文件。')
  process.exit(0)
}

for (const site of sites) {
  if (updates.has(site.id)) site.version = updates.get(site.id)
}
fs.writeFileSync(SITES_JSON, `${JSON.stringify(sites, null, 2)}\n`, 'utf8')

const ymlBefore = fs.readFileSync(SITES_YML, 'utf8')
const ymlAfter = updateSitesYml(ymlBefore, updates)
if (ymlAfter !== ymlBefore) fs.writeFileSync(SITES_YML, ymlAfter, 'utf8')

console.log(`\n已更新 ${updates.size} 站：${[...updates.entries()].map(([k, v]) => `${k}=${v}`).join(', ')}`)
if (errors.length) console.log(`另跳过 ${errors.length} 个取数失败的站点（下次运行重试）。`)
