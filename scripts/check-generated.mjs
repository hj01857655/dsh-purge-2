/*
 * 确认入库的 lib/ 就是当前 src/ 重新构建出来的结果。
 *
 * 做法：重跑一次 build（tsc + esbuild + banner），再看 lib/ 是否与 git 里的版本有差异。
 * 有差异说明有人手改了产物，或者改了 src 却没重新构建就提交。
 *
 * 用 git status 而不是 git diff：后者看不见未跟踪的新文件，而「新增了一个产物却没提交」
 * 正是这里最想抓到的情况。
 *
 * 排除 lib/asset-table.js：它由 lib/default-prompt-inject.md（本地私有、gitignore）生成，
 * 内容因机器而异，不该纳入「构建是否可复现」的判定。
 */
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const EXCLUDE = ['lib/asset-table.js']

function run(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' })
}

console.log('[1/2] 重新构建 lib/ ...')
execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })

console.log('[2/2] 比对 git 中的 lib/ ...')
const dirty = run('git', ['status', '--porcelain', '--', 'lib/'])
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line) => line.replace(/^\S+\s+/, ''))
  .filter((path) => !EXCLUDE.includes(path))

if (dirty.length === 0) {
  console.log('OK：lib/ 与 src/ 重新构建结果一致，可直接提交')
  process.exit(0)
}

console.error('lib/ 与 src/ 不一致，下列产物需要与源码一起提交：')
for (const path of dirty) console.error('  - ' + path)
process.exit(1)
