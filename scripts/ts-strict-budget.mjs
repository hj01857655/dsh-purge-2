/**
 * strict 收口棘轮预算检查，见 docs/03-strict-types-plan.md §3。
 *
 * 统计两个数，任一超过基线即失败：
 *   1. src/ 下带 @ts-nocheck 的文件数 —— 豁免预算，只许减少
 *   2. 去掉全部 @ts-nocheck 后 tsc 的真实错误数 —— 欠债总额，只许减少
 *
 * 两个都要，是为了堵住「在文件内部到处 as any 把错误压掉、换个 nocheck 计数好看」这条路。
 *
 * strict 未开启时直接跳过：此时棘轮还没启动，基线不适用。
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'src')
const baselineFile = join(root, 'tsconfig-strict-baseline.json')
const NOCHECK = '// @ts-nocheck'

function tsFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name)
    if (e.isDirectory()) tsFiles(f, out)
    else if (['.ts', '.tsx'].includes(extname(e.name))) out.push(f)
  }
  return out
}

// Windows 上 npx 是 .cmd，显式指过去，避免用 shell:true 触发 DEP0190（args 不转义）。
const NPX = process.platform === 'win32' ? 'npx.cmd' : 'npx'

// 跑一次 tsc --noEmit，返回错误行数组。
function runTsc() {
  try {
    execFileSync(NPX, ['tsc', '-p', 'tsconfig.json', '--noEmit'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    return []
  } catch (e) {
    return String(e.stdout || '').split(/\r?\n/).filter((l) => /error TS\d+/.test(l))
  }
}

// --- 1. strict 是否已开 ---
const tsconfig = JSON.parse(readFileSync(join(root, 'tsconfig.json'), 'utf8'))
const strictOn = tsconfig?.compilerOptions?.strict === true
if (!strictOn) {
  console.log('strict 未开启 —— 棘轮尚未启动，跳过预算检查。')
  console.log('开启方式见 docs/03-strict-types-plan.md §3.1。')
  process.exit(0)
}

// --- 2. 当前门禁必须本身是绿的 ---
const gateErrors = runTsc()
if (gateErrors.length > 0) {
  console.error('当前配置下已有 ' + gateErrors.length + ' 个错误，先把门禁修绿再谈预算：')
  for (const l of gateErrors.slice(0, 10)) console.error('  ' + l)
  process.exit(1)
}

// --- 3. 统计 nocheck 文件 ---
const allFiles = tsFiles(srcDir)
const nocheckFiles = []
const backups = new Map()
for (const f of allFiles) {
  const text = readFileSync(f, 'utf8')
  if (!text.includes(NOCHECK)) continue
  nocheckFiles.push(f)
  backups.set(f, text)
}

// --- 4. 临时剥掉 nocheck，量真实欠债 ---
let realErrors = 0
function restore() {
  for (const [f, text] of backups) {
    try { writeFileSync(f, text) } catch { /* 尽力恢复 */ }
  }
}
process.on('exit', restore)
process.on('SIGINT', () => { restore(); process.exit(130) })

try {
  for (const f of nocheckFiles) {
    const text = backups.get(f)
    const stripped = text.split(/\r?\n/).filter((l) => !l.trim().startsWith(NOCHECK)).join('\n')
    writeFileSync(f, stripped)
  }
  realErrors = runTsc().length
} finally {
  restore()
}

// --- 5. 与基线比对 ---
const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'))
const rows = [
  { name: '@ts-nocheck 文件数  ', now: nocheckFiles.length, limit: baseline.tsNocheckFiles },
  { name: 'strict 真实错误数  ', now: realErrors, limit: baseline.strictErrors },
]

let failed = false
for (const r of rows) {
  const over = r.now > r.limit
  console.log((over ? 'FAIL  ' : 'ok    ') + r.name + ': ' + r.now + ' / 上限 ' + r.limit)
  if (over) failed = true
}

if (failed) {
  console.error('')
  console.error('预算超了。棘轮只许减少不许增加：')
  console.error('  - 新增 @ts-nocheck：把该文件修到 0 错误，不要豁免')
  console.error('  - 真实错误数上涨：检查是否把错误从已清文件挪到了新地方')
  console.error('  - 清理有进展时，同一提交里下调 tsconfig-strict-baseline.json')
  process.exit(1)
}

console.log('')
console.log('棘轮预算通过（剩余豁免 ' + nocheckFiles.length + ' 个文件 / ' + realErrors + ' 个待修错误）')
