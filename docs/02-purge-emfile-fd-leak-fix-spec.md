# 02 · dsh-purge 句柄泄漏（EMFILE）修复规格书（handoff）

> 目标读者：负责改代码的 dsh。验收/状态由文档侧核对后回填。
> 症状（已实测）：长回合后运行时报 `EMFILE: too many open files, open '...\.dsh\sessions\...\session.v4.jsonl.zstd'`。
> 基线：`E:\VSCodeSpace\Agent\DeepSeek\dsh-purge-2`，工作树正处于 01 号 TS 迁移中途（`src/` 是源码、`lib/` 是 tsc 产物），**本文改动不得破坏 01 的迁移进度与门禁**。

## 0. 证据链（现场实测，2026-12-21）

- 报错进程：DeepSeek Harness 主进程 PID 22920（23:43 启动），`HandleCount ≈ 8699`，`npm`/宿主再打开任何文件即 EMFILE（Windows 下 libuv 走 CRT，默认 8192 fd 上限）。
- Sysinternals `handle64.exe -p 22920` 统计：**8339 个 File 句柄里 8188 个指向同一个文件**：
  `C:\Users\12925\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd`
  —— 正好把 fd 表占满。其余 `.dsh` 相关句柄仅 140 个（skills 目录、profiles\desktop 等）。
- 空闲时句柄数不涨（8699 → 8699/8700），说明是**某次长回合/某个循环里反复打开 `dsh.cmd` 且未释放**。
- 重启后句柄回落到 ~1081，EMFILE 消失；但代码未修，会复现。
- 全仓搜索 `dsh.cmd`：宿主 `@deepseek-ai/dsh` 包与 `dsh-context-memory` 源码里都没有；只有 `dsh-purge` 的 `src/core.ts`、`src/desktop.ts`、`src/index.ts` 引用（shim 状态检测 / 补丁 / 文本改写）。**首要嫌疑：dsh-purge**。

## 1. 排查范围（只动这些）

| 文件 | 相关符号 |
|---|---|
| `src/core.ts` | `shimFileStatus`、`isTextShim`、`shimIsPatched`、`stripCmdInjectSync`、`sanitizeDesktopCommandRuntimes`、`stripWinCmdShim`、`shimInjectCurrent`、以及任何 `shimDir` / `desktopShim` 下对 `dsh.cmd` 的 `fs.openSync` / `fs.readFileSync` / `child_process` 调用 |
| `src/desktop.ts` | `patchOfficialCliCmdText`、任何读取/写回 `dsh.cmd` 的地方 |
| `src/index.ts` | 面板/状态接口里调用上述函数的位置（可能被前端轮询） |

排查命令（改前先跑）：
```bash
rg -n "dsh\.cmd|shimFileStatus|isTextShim|shimIsPatched|openSync|createReadStream|execFile|spawn" src/core.* src/desktop.* src/index.*
rg -n "shimFileStatus|sanitizeDesktopCommandRuntimes|patchOfficialCliCmdText" src
```

## 2. 修复要求

1. **杜绝裸 `openSync` 不关**：任何 `fs.openSync` 必须 `try { … } finally { fs.closeSync(fd) }`；只读整文件优先用 `fs.readFileSync`（内部自动开合），需要读前 N 字节的保留 `openSync` 但确保 finally 关闭。逐个核对 `core.ts`/`desktop.ts` 里所有 open 点，包括异常提前返回的分支。
2. **高频轮询加缓存**：`shimFileStatus` / `shimIsPatched` 这类被面板/状态查询反复调用的函数，加短 TTL 缓存（建议 2–5 秒，参照现有 `asarShadowsPath` 的 `PROBE_TTL_MS` 模式），或在文件 mtime/size 不变时复用上次结果；所有写 shim 的路径（patch/strip）之后主动失效缓存。
3. **确认是否另有 spawn 泄漏**：若排查发现不是 open 而是反复 `execFile/spawn` 调 `dsh.cmd`（如状态探测），改为直接读文件判断，禁止为探测去启动它；确需启动的用一次并 `wait + 关闭 stdio`。
4. **行为冻结**：补丁文本、正则、标记、判定结果必须与修复前完全一致（同一输入 `patchOfficialCliCmdText` / `stripShimInject` 输出逐字节相同——要求加一条对比断言或手工 `node -e` 验证）；不改对外接口、`cordis.patch.yml`、安装脚本。
5. **最小改动**：只碰上表符号，不顺手重构、不碰 01 号 TS 迁移的其他文件；不新增运行时依赖。
6. **不改 `scripts/`、`test/` 既有断言**；新增测试放 `test/`，按现有 `node --test test/*.test.js` 纯 JS 风格。

## 3. 新增测试（建议 `test/shim-handle-leak.test.js`）

- 在临时目录造一个 `dsh.cmd` 文本 shim，循环调用 `shimFileStatus` / `shimIsPatched` N 次（如 500 次），断言不抛错；若可读取当前进程打开 fd 数（Linux `/proc/self/fd`，Windows 可跳过），断言不增长。Windows 下至少断言结果稳定、缓存命中（同 mtime 下重复调用不再次读盘，可用 monkey-patch `fs.openSync` 计次验证 0 增量）。
- 校验 `patchOfficialCliCmdText` 与 `stripCmdInjectSync` 对同一原文输出与修改前一致。

## 4. 验收清单（实施后回填）

- [ ] `npm run typecheck` 0 error（含 `tsconfig.json` + `tsconfig.client.json`）；`npm test` 全绿（基线 19 pass + 新增）；`npm run build` 通过
- [ ] 改动仅限 §1 所列符号；`src/core.ts`、`src/desktop.ts` 内所有 `openSync` 均有 `finally closeSync` 或已替换为 `readFileSync`
- [ ] `shimFileStatus` 等轮询路径有 TTL/mtime 缓存，写 shim 后失效
- [ ] 真机验证（重启 dsh 后跑一次与出事时相当的长回合）：
  - `Get-Process | Where-Object { $_.ProcessName -match 'DeepSeek Harness|dsh' } | Select Id,ProcessName,HandleCount` → 主进程句柄保持在一千量级，不持续上涨
  - `handle64.exe -p <主进程PID> | findstr dsh.cmd`（或 `| rg 'dsh\.cmd'`）→ 句柄数不再累积到几千
  - 不再出现 `EMFILE: too many open files`
- [ ] 改动文件清单、门禁结果、与规格偏差写入本 §4.1

### 4.1 与规格的偏差 / 备注

（实施后回填）

## 5. 明确不做

- 不重构 dsh-purge 的其他补丁逻辑（提示词、identity、hooks、net-scope、rewind 等）；不解决 01 号 TS 迁移的剩余项。
- 不改 dsh 宿主本体（`@deepseek-ai/dsh` 是第三方安装包）。
- 不通过「加大 fd 上限」「禁掉会话持久化」等方式绕过。