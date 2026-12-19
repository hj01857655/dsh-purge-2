/**
 * 构建 lib/client.js：src/client/index.tsx（TS/TSX 源码）→ ModuleLoader 形态产物。
 * 与官方 client 插件一致：react 等由宿主 require 提供，产物直接给宿主加载。
 * 用法：node scripts/build-src-client.mjs [--check]
 */
import { existsSync, readFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const entry = join(root, 'src', 'client', 'index.tsx')
const outfile = join(root, 'lib', 'client.js')
const checkOnly = process.argv.includes('--check')

/** 解析 esbuild 可执行文件：环境变量 → 本地 node_modules → 全局 npm。 */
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
if (!esbuildBin) throw new Error('未找到 esbuild。安装：npm i -D esbuild，或用 ESBUILD_BIN 指定路径。')

const banner = [
  'window.__ModuleLoader__.load({ id: "dsh-purge", factory: (require) => {',
  'var module = { exports: {} };',
  'var exports = module.exports;',
].join('\n')

const footer = ['return module.exports;', '} });', ''].join('\n')

const args = [
  entry,
  '--bundle',
  '--format=cjs',
  '--platform=browser',
  '--jsx=automatic',
  '--target=es2020',
  '--external:react',
  '--external:react-dom',
  '--external:react/jsx-runtime',
  '--banner:js=' + banner,
  '--footer:js=' + footer,
  '--outfile=' + outfile,
]

if (checkOnly) {
  console.log('入口:', entry)
  console.log('产物:', outfile, existsSync(outfile) ? '(已存在)' : '(不存在)')
  process.exit(0)
}

mkdirSync(join(root, 'lib'), { recursive: true })
execFileSync(esbuildBin, args, { cwd: root, stdio: 'inherit' })
const size = readFileSync(outfile, 'utf8').length
console.log('已生成 lib/client.js，字符数:', size)