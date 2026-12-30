// Asks each live service one question with a known answer and adds the result to results.csv.
// Node 20 or later, no packages, no key. "node check.mjs --dry" writes nothing.
import fs from 'node:fs'

const BASE = 'https://miners.gudman.xyz', CONTROL = 'https://www.gstatic.com/generate_204', SLOT_MS = 15 * 60000
// The three fx miners share one public path; each asks it for its own currency.
const PATHS = { 'fx-sek': 'fx', 'fx-cad': 'fx' }
const cases = JSON.parse(fs.readFileSync('cases.json', 'utf8')), now = new Date(), slot = Math.floor(now / SLOT_MS)
const close = (a, b, within) => typeof a === 'number' && Math.abs(a - b) <= within * Math.abs(b)
const near = (a, b) => typeof b === 'number' ? close(a, b, 1e-6) : b?.within ? close(a, b.value, b.within) : Array.isArray(b) ? Array.isArray(a) && JSON.stringify([...a].sort()) === JSON.stringify(b) : a === b

async function timed(run) {
  const start = performance.now()
  let out
  try { out = await run() } catch (e) { out = { result: 'no_reply', note: e.name === 'TimeoutError' ? 'no reply within 60 seconds' : e.cause?.code ?? e.message } }
  return { ...out, ms: Math.round(performance.now() - start) }
}
const control = () => timed(async () => ({ result: (await fetch(CONTROL, { signal: AbortSignal.timeout(20000) })).ok ? 'right' : 'no_reply' }))
const ask = (service, { body, expect }) => timed(async () => {
  const res = await fetch(`${BASE}/${PATHS[service] ?? service}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) })
  if (!res.ok) return { result: 'no_reply', note: `HTTP ${res.status}` }
  const reply = await res.json()
  if (!(expect.status ? ['confirmed', 'reverted', 'pending', 'not_found'] : ['answered']).includes(reply.status)) return { result: 'no_answer', note: reply.status }
  const wrong = Object.keys(expect).find(k => !near(reply[k], expect[k]))
  return wrong ? { result: 'wrong', note: `${wrong}: expected ${JSON.stringify(expect[wrong])}, got ${JSON.stringify(reply[wrong] ?? null)}` } : { result: 'right' }
})

const rows = await Promise.all(Object.entries(cases).map(async ([service, list]) => {
  const n = slot % list.length, [r, c] = await Promise.all([ask(service, list[n]), control()])
  return [now.toISOString(), service, n, r.result, r.ms, c.result === 'right' ? 'ok' : 'failed', c.ms, (r.note ?? '').replace(/[",\r\n]+/g, ' ').slice(0, 200)]
}))
for (const r of rows) console.log(r.join(','))
if (process.argv.includes('--dry')) process.exit()

const HEAD = 'time_utc,service,case,result,ms,control,control_ms,note\n'
if (!fs.existsSync('results.csv')) fs.writeFileSync('results.csv', HEAD)
fs.appendFileSync('results.csv', rows.map(r => r.join(',') + '\n').join(''))

const all = fs.readFileSync('results.csv', 'utf8').trim().split('\n').slice(1).map(l => l.split(','))
const times = [...new Set(all.map(r => r[0]))].sort(), first = Math.floor(new Date(times[0]) / SLOT_MS), due = slot - first + 1
const ran = new Set(times.map(t => Math.floor(new Date(t) / SLOT_MS))).size
const pick = (list, q) => list.length ? (list[Math.ceil(q * list.length) - 1] / 1000).toFixed(1) + ' s' : '-'
const lines = Object.keys(cases).map(s => {
  const mine = all.filter(r => r[1] === s), counted = mine.filter(r => r[3] !== 'no_reply' || r[5] === 'ok'), n = k => counted.filter(r => r[3] === k).length
  const ms = counted.filter(r => r[3] !== 'no_reply').map(r => Number(r[4])).sort((a, b) => a - b)
  return `| ${s} | ${counted.length} | ${n('right')} | ${counted.length ? (100 * n('right') / counted.length).toFixed(1) : '-'}% | ${n('wrong')} | ${n('no_answer')} | ${n('no_reply')} | ${mine.length - counted.length} | ${pick(ms, 0.5)} | ${pick(ms, 0.95)} |`
})
fs.writeFileSync('SUMMARY.md', `# Measured since ${times[0].slice(0, 16).replace('T', ' ')} UTC

Last check: ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC. Checks ran in ${ran} of ${due} quarter-hours. The others had no run, so we have no measurement for them.

| Service | Checks | Right | Share right | Wrong | No answer | No reply | Not counted | Median time | 95th percentile |
|---|---|---|---|---|---|---|---|---|---|
${lines.join('\n')}
`)
