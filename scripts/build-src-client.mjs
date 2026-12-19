/**
 * 把 src/client/ 下的 TSX 组件打成一段 IIFE，注入 client.js 的 UI 标记区。
 * 产物形态与官方 client 插件一致：react 由宿主 ModuleLoader 的 require 提供。
 * 用法：node scripts/build-src-client.mjs [--check]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = join(root, 'client.js')
const entry = join(root, 'src', 'client', 'index.ts')

const BEGIN = '/* __DSH_PURGE_UI_BEGIN__ */'
const END = '/* __DSH_PURGE_UI_END__ */'
const checkOnly = process.argv.includes('--check')

/** 解析 esbuild 可执行文件：环境变量 → 本地 node_modules → 全局 npm → PATH。 */
function resolveEsbuild() {
  if (process.env.ESBUILD_BIN) return process.env.ESBUILD_BIN
  const exe = process.platform === 'win32' ? 'esbuild.exe' : 'esbuild'
  const candidates = [
    join(root, 'node_modules', '@esbuild', `${process.platform}-${process.arch}`, exe),
    join(root, 'node_modules', 'esbuild', 'bin', 'esbuild'),
    join(process.env.APPDATA || '', 'npm', 'node_modules', 'esbuild', 'node_modules', '@esbuild', `${process.platform}-${process.arch}`, exe),
    join(process.env.APPDATA || '', 'npm', 'node_modules', 'esbuild', 'bin', 'esbuild'),
  ]
  for (const candidate of candidates) {
    try { if (candidate && existsSync(candidate)) return candidate } catch { /* ignore */ }
  }
  return null
}

const esbuildBin = resolveEsbuild()
if (!esbuildBin) {
  throw new Error('未找到 esbuild。安装：npm i -D esbuild，或用 ESBUILD_BIN 指定路径。')
}

const bundled = execFileSync(esbuildBin, [
  entry,
  '--bundle',
  '--format=cjs',
  '--platform=browser',
  '--jsx=automatic',
  '--target=es2020',
  '--external:react',
  '--external:react-dom',
  '--external:react/jsx-runtime',
], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

const body = bundled.replace(/^\/\/# sourceMappingURL=.*$/m, '').trimEnd()
const indented = body.split('\n').map((line) => (line ? '\t\t\t' + line : line)).join('\n')
const fragment = [
  BEGIN,
  '\t\t// 由 scripts/build-src-client.mjs 从 src/client/ 生成，勿手改。',
  '\t\tconst __dshPurgeUI = (() => {',
  '\t\t\tvar module = { exports: {} };',
  '\t\t\tvar exports = module.exports;',
  indented,
  '\t\t\treturn module.exports;',
  '\t\t})();',
  END,
].join('\n')

const client = readFileSync(clientPath, 'utf8')
const beginAt = client.indexOf(BEGIN)
const endAt = client.indexOf(END)

if (checkOnly) {
  console.log(beginAt < 0 ? '标记区缺失（首次运行会自动插入）' : '标记区已存在')
  console.log('产物字节数:', Buffer.byteLength(body))
  process.exit(0)
}

let next
if (beginAt < 0 || endAt < 0) {
  const marker = '\t\tconst name = "dsh-purge";'
  next = client.replace(marker, marker + '\n' + fragment)
  if (next === client) throw new Error('无法定位插入点：找不到 const name = "dsh-purge";')
} else {
  next = client.slice(0, beginAt) + fragment + client.slice(endAt + END.length)
}
writeFileSync(clientPath, next)
console.log('已注入 client.js，片段字节数:', Buffer.byteLength(fragment))