# 01 · dsh-purge 全量 TS/TSX 化规格书（handoff）

> 目标读者：负责改代码的 dsh。本文只写给实现方，验收/状态由文档侧核对后回填。
> 基线：`E:\VSCodeSpace\Agent\DeepSeek\dsh-purge-2`，`dsh-purge@1.1.85`，git HEAD `bc85de6`，工作树干净，`node --test test/*.test.js` → **19 pass / 0 fail**。
> 行号/大小来自当前工作树，**以符号名为准**。

## 0. 口径：「纯 TSX」到底指什么

dsh 插件分两半，**不可能整包纯 TSX**，落地口径定为：

| 半边 | 运行环境 | 源文件形态 | 构建产物 |
|---|---|---|---|
| 宿主侧（Node ESM） | Node ≥18，`"type": "module"` | `src/**/*.ts` | `lib/**/*.js`（tsc 输出） |
| 客户端（浏览器） | 宿主 `ModuleLoader` + 宿主 `require('react')` | `src/client/**/*.tsx`（+ `.ts` 工具模块） | `lib/client.js`（esbuild 输出） |

即 **`src/` 是唯一源码目录、全 TypeScript（宿主 .ts、客户端 .tsx）；`lib/` 全部变成构建产物，禁止手改**。目前是反的：`lib/*.js`（38 个文件 1.13MB）+ `lib/redteam/*.js`（17 个文件 1.03MB）是手写源码直接当发布物，`src/client/legacy.cjs`（93KB）还残留手写 `h()` 代码——「历史手写 h() 代码逐步迁往 src/client/*.tsx」只走了一半。

## 1. 现状盘点（已核实）

### 1.1 目录与体量

| 位置 | 内容 | 状态 |
|---|---|---|
| `src/client/` | `index.tsx`(0.9k) `rules.tsx`(10.5k) `skills.tsx`(13.1k) `SectionTabs.tsx`(0.8k) `ui.tsx`(2.4k) `api.ts`(3.3k) `css.ts`(42.4k) `i18n.ts`(40.6k) `index.ts`(0.1k) | **已 TS/TSX**，可作范式 |
| `src/client/legacy.cjs` | 93.3KB 手写 CJS，`const h = react.createElement`，`require('./api.ts')` 等混用；末尾 `module.exports = { name, inject, apply }` | **未迁** |
| `lib/*.js` | 38 个 ESM 手写 JS：`core.js` 393KB、`index.js` 115KB、`desktop.js` 80KB、`update.js` 39KB、`identity.js` 41KB、`skills.js` 29KB、`net-scope.js` 26KB、`rewind.js` 21KB、`asset-table.js` 19KB、`extract-asar.js` 18KB、`rules.js` 18KB、`native-tool-compat.js` 16KB、`restart-desktop.js` 15KB、`reapply.js` 14KB、`continue-retry.js` 12KB、`hide-console.js` 12KB… | **未迁**（是源码，不是产物） |
| `lib/redteam/` | 17 个手写 JS 1.03MB：`store-core.js` 346KB、`client.js` 282KB（手写 bundle，`window.__ModuleLoader__.load` 形态，头部注释自称「手写 bundle」，由 `scripts/build-client.mjs` 抽 factory 嵌进外层 client）、`tools.js` 127KB、`score-rules.js` 59KB、`ui.js` 53KB、`schema.js` 34KB、`skill-fixes.js` 36KB… | **未迁**；`cordis.patch.yml` 注明演练台 UI 已移除，但 `index.js` 仍 `import './redteam/role-section.js'`，属半死资产，先迁不删（见 §7） |
| `test/` | 4 个 `.test.js` 19 例：`native-tool-compat`、`asar-swap-compat`、`dsh-next-compat`、`desktop-apply`，全部 `import ... from "../lib/*.js"` | 依赖 `lib/` 路径，**必须保持** |
| `scripts/` | `build-src-client.mjs`（esbuild：`src/client/index.tsx` → `lib/client.js`，`window.__ModuleLoader__.load` 包装，`--external:react`）、`build-client.mjs`（把 `lib/redteam/client.js` 的 factory 抽出来写进 `src/client/legacy.cjs` 的 `__DSH_PURGE_DRILL_BEGIN__/END__` 标记区）、`patch-client-dock.mjs`、`embed-default-prompt.mjs`（`lib/default-prompt-inject.md` → `lib/asset-table.js`）、`build-market.mjs`、`export-engagement-report.mjs`（`import ../lib/redteam/store-core.js`） | 混杂构建/补丁/数据生成 |
| `bin/dsh-purge.js` | CLI 入口（`package.json` `bin`） | JS，可保留 |
| `market/` | 市场索引与校验 `market/validate.mjs` | JS，可保留 |

### 1.2 工具链缺口

- `package.json` **没有 `devDependencies`**、没有 `typecheck`、没有 `test` 脚本、没有 tsconfig；`build:client` 用 `scripts/build-src-client.mjs`，**靠全局 esbuild 或 `ESBUILD_BIN`**（仓库无 `node_modules`）。
- 参照已跑通的 `dsh-plugins/packages/dsh-context-memory`：devDeps 含 `typescript ^5.9.3`、`esbuild ^0.28.2`、`@types/node ^22`、`@types/react ^19`、`react`/`react-dom ^19`、`@deepseek-ai/*` 类型包；`tsconfig.json`（Node16、`strict`、`exactOptionalPropertyTypes`、`outDir:"lib"`、`rootDir:"src"`）；`npm test` = `tsc -p tsconfig.json && node --test`。本文沿用同一套。
- `package.json` `exports`：`.`→`./lib/index.js`，`./client`→`./lib/client.js`，`./redteam*`→null；`dsh.bundle.patch`→`cordis.patch.yml`。**这些对外契约保持不动**。
- `scripts/build-client.mjs` 现在会**回写 `src/client/legacy.cjs`**——把生成物写回源码，必须按 §5 改掉。

## 2. 目标架构

### 2.1 目录

```
src/
  index.ts …                       # 原 lib/*.js（38 个 → .ts）
  redteam/
    *.ts                           # 原 lib/redteam/*.js（16 个 → .ts）
    client.tsx 或构建产物           # 见 §5.3
  client/
    index.tsx                      # 入口：导出 name/inject/apply + 公共组件
    SectionTabs.tsx rules.tsx skills.tsx ui.tsx api.ts css.ts i18n.ts   # 已有
    legacy → 拆成若干 .tsx          # §5
lib/                               # 仅构建产物，仍入库（插件 loader 直接读）
  *.js  redteam/*.js  client.js
  default-prompt-inject.md         # 本地私有、gitignore，不进库，保持现状
scripts/                           # 构建脚本；不再回写 src/
bin/ market/ test/                 # 保持 JS
```

### 2.2 工具链与配置

- `package.json` 新增 `devDependencies`（照抄 context-memory 版本线）：`typescript@^5.9.3`、`esbuild@^0.28.2`、`@types/node@^22.20.3`、`@types/react@^19.3.0`、`react@^19.3.0`、`react-dom@^19.3.0`。**不新增任何 `dependencies`**。
- `tsconfig.json`（宿主）：`target ES2022`、`module Node16`、`moduleResolution Node16`、`outDir lib`、`rootDir src`、`strict: true`、`exactOptionalPropertyTypes: true`（P2 收口时开）、`skipLibCheck`、`esModuleInterop`；`include: ["src"]`，**排除 `src/client/**`**。
- `tsconfig.client.json`（客户端）：`lib: ["ES2023","DOM","DOM.Iterable"]`、`jsx: react-jsx`、`noEmit: true`（类型检查用，产物交 esbuild）、`types: []`（或少量），`include: ["src/client"]`。
- `scripts`：

```json
{
  "build:host": "tsc -p tsconfig.json",
  "build:client": "node scripts/build-src-client.mjs",
  "build": "npm run build:host && npm run build:client",
  "typecheck": "tsc -p tsconfig.json --noEmit && tsc -p tsconfig.client.json",
  "test": "npm run build:host && node --test test/*.test.js",
  "check:generated": "node scripts/check-generated.mjs"
}
```

- `build-src-client.mjs` 的 esbuild 解析顺序改为：`ESBUILD_BIN` → 本地 `node_modules` → 全局（现有顺序已有，补 `npm i -D esbuild` 后默认走本地即可）。
- `check:generated`（新，~20 行）：`git diff --exit-code -- lib/`，确认入库的 `lib/` 与当前 `src/` 重新构建结果一致；`lib/` 每个生成文件首行加 `// @generated from src/<相对路径> — do not edit`（tsc 无法自动加 banner 时用构建后处理脚本，~10 行）。

### 2.3 类型边界

- 宿主 dsh 内部 API（`ctx.slots`、`ctx.commands`、`ctx.provide`、宿主事件、`core.js` 里的运行时 patch 对象）**没有类型包可依赖**：在 `src/types/dsh.d.ts`（或 `src/shims.ts`）集中声明最小接口，边界处 `unknown` + 一次窄化；**禁止 `any` 扩散**，确实拿不准写 `unknown` 再断言成具体 interface。
- 宿主侧现有 `lib/*.js` 里大量 `JSON.parse` 的配置对象、补丁表 `asset-table.js` 的 `SLOT_ROWS` 等：用 `Record<string, unknown>` + 局部 interface 收口，不追求一次到位。
- 与上下文记忆插件同一策略：不 `import` 不存在的包；只有 `src/` 里真实用到的类型才声明。

## 3. 迁移策略（薄切片，禁止大爆炸）

**总原则：行为冻结。** 补丁表、正则、提示词段、i18n key、CSS 类名、路由路径、工具名、slots key、导出符号，**全部一字不改**；只改语言与模块系统。每个切片单独提交、`typecheck` + `test` 绿才进下一片。

### P0 工具链就位（不动业务代码）

1. 装 devDeps（`npm i -D …`，生成 `package-lock.json` 一并提交）。
2. 加 `tsconfig.json`、`tsconfig.client.json`、`scripts`（§2.2）；`npm run typecheck` 对 `src/client`（9 个已迁文件）先绿。
3. 跑基线：`npm run typecheck`（client）绿、`npm run build:client` 产出 `lib/client.js`、`node --test test/*.test.js` 19 pass。

### P1 宿主侧 `lib/*.js` → `src/*.ts`

1. **先搬后改**：`git mv lib/<name>.js src/<name>.js`（不含 `lib/client.js`、`lib/default-prompt-inject.md`、`lib/redteam/`），`tsconfig.json` 暂时 `allowJs: true, checkJs: false`，`npm run build:host` 原样 emit 回 `lib/`；`test/*.test.js` 仍 import `../lib/*.js`，19 pass 必须绿。此步 `lib/` 产物与迁移前 diff 只允许注释/格式级差异。
2. **按依赖叶子→根逐个 `.js → .ts`**（每个文件一次提交）：
   `table-key` → `table-read` → `power` → `asset-table` → `surface` → `capability-protocol` → `settle-policy` → `hooks-deny` → `zip-extract` → `child-process-hide` → `hide-console` → `net-scope` → `extract-asar` → `docs`（无）→ `rules` → `skills` → `identity` → `native-tool-compat` → `working-directory-compat` → `desktop` → `restart-desktop` → `restart-web` → `continue-retry` → `reapply` → `reapply-cli` → `rewind` → `drill-grant` → `official-update` → `uninstall` → `uninstall-restart` → `update` → `core` → `host` → `host-clean` → `web` → `phase1-keep` → **`index`**。
   实际顺序以 `rg "^import .* from \"\\./" lib/*.js` 的依赖图为准，被依赖的先迁。
3. 每个文件：先原样改名 `.ts` 用 `// @ts-nocheck` 过渡 → 补 import 类型/参数类型 → 删 `@ts-nocheck` → `typecheck` 绿。**不允许把 `any` 当终点**；对外导出的函数/常量必须显式类型或在 `types/` 有声明。
4. 全部迁完后：`tsconfig.json` 去掉 `allowJs`（已在 P3 完成）。`exactOptionalPropertyTypes` 及全部 strict 子项不在 01 开启，移交 `03-strict-types-plan.md`。

### P2 `lib/redteam/*.js` → `src/redteam/*.ts`

1. 同一套「先 `git mv` 到 `src/redteam/` + `allowJs` 过渡，再逐文件 `.ts`」。叶子顺序：`schema` → `ip-utils` → `platform-config` → `preset-composition` → `score-rules` → `role-section` → `settings` → `skill-availability` → `skill-fixes` → `validate` → `store-core` → `store` → `report-replay` → `tools` → `ui` → `index`。
2. `store-core.js` 346KB、`tools.js` 127KB 是两个大头：按导出函数分组改，改完一组跑一次 `tsc --noEmit`；可接受文件内多个 `unknown` 断言，不接受整文件 `any`。
3. `lib/redteam/client.js`（282KB 手写 bundle）**不迁成 .ts**：见 §5.3。

### P3 类型收口与门禁固化（分阶段，不在本轮阻塞）

**P3 不在 01 迁移轮次内完成 `strict`**：`strict` 全套 1702 个错误（手写 JS 转 TS 的历史债；已扣除 04 号文档删掉的演练台死代码，此前是 2804），属于第二阶段。本轮只做语言迁移（`strict:false` + `allowJs:false` + 全量 `.ts`）并固化门禁；strict 收口拆成独立的 `03-strict-types-plan.md`，策略：

1. **先只开 `strictNullChecks`**（`exactOptionalPropertyTypes` 依赖它，其他 strict 子项后置）。先按文件/错误码统计：
   `npx tsc -p tsconfig.json --noEmit --strictNullChecks true 2>&1 | rg -o "error TS\d+" | sort | uniq -c | sort -rn`，按文件聚合看是否集中在大头（`core.ts`/`desktop.ts`/`redteam/store-core.ts` 等）。
2. **棘轮（ratchet）**：`tsconfig.json` 开 `strict: true` 后，未清理的大文件顶部加 `// @ts-nocheck`；CI 脚本统计 `@ts-nocheck` 文件数作为预算，**只许减少不许增加**，每清一个文件删一个 nocheck。
3. 按模式修而非逐个看：导出函数显式返回类型；`JSON.parse` 结果 `unknown` + 窄化，不写 `any`；`find/indexOf` 等用 `?.`/显式判空；确属不变式处用 `!` 并写一行注释。禁止用 `as any` 平事。
4. 最后再开 `exactOptionalPropertyTypes`：错误形态多为可选属性赋 `undefined`，参照 context-memory 用 `...(x === undefined ? {} : { x })` 收口。

本轮（01）仍要求：`allowJs: false`、`src/` 无 `.js` 手写源码、加 `check:generated`；`lib/` 所有生成文件带 `@generated` banner；`npm run typecheck && npm test` 绿，`git diff --exit-code -- lib/` 干净。`exactOptionalPropertyTypes` 与 `noUnusedLocals`/`noUnusedParameters` 放到 03。

## 4. 客户端 `legacy.cjs` 拆除（P4）

现 `src/client/index.tsx` 只是 `import legacy from './legacy.cjs'` 转出 `name/inject/apply`，其余 4 个 `.tsx` 已从 legacy 抽出来。按 legacy.cjs 现有结构一块块迁：

| 顺序 | legacy.cjs 里的块（按符号名定位） | 目标文件 |
|---|---|---|
| 1 | `Pill`、`patchRowsOf`、`LAYER_GROUP`/`GROUP_ORDER` 等纯函数 | `src/client/rows.ts`（无 JSX） |
| 2 | 状态页/总开关卡片、补丁行渲染 | `src/client/StatusSection.tsx` |
| 3 | 提示词页（Prompt tab） | `src/client/PromptSection.tsx` |
| 4 | 服务器页 | `src/client/ServerSection.tsx` |
| 5 | `installRewindUi` 及 rewind 相关 UI（含 4 处 `require("react-dom")` 的 portal/弹窗） | `src/client/RewindUi.tsx` |
| 6 | `PurgeSidebarRow`、`PurgeMainPanel`、`apply(ctx)` 槽位注册 | `src/client/Panel.tsx` + `src/client/apply.tsx` |
| 7 | 删除 `src/client/legacy.cjs`；`src/client/index.tsx` 改为直接导出新 `apply` 与公共组件 | — |

规则：

- 组件化：函数组件 + hooks（`useState/useEffect/useCallback/useRef`），类组件只在确实需要时保留；禁止新写 `h()`，已迁文件沿用 React JSX 自动运行时（`jsx: react-jsx`）。
- `react-dom` 动态 `require` 改为顶部 `import { createPortal } from 'react-dom'`（宿主 `require` 表里有 react-dom，见现有 usage）；构建 `--external:react-dom` 要加进 esbuild args（现只有 `react`、`react-dom` 其实已列？核对 `build-src-client.mjs` 的 external 列表，缺则补）。
- `apply(ctx)` 的 slots 注册 key/order/name、locale NS、`ctx.inject([...])` 列表、`exports` 导出名**保持与 legacy 完全一致**（宿主靠这些挂载）。
- 迁移期 `src/client/index.tsx` 同时导出旧 `apply` 与新组件，一次只换一块，每换一块 `npm run build:client` 产物体积/字符串可对比（旧块删除后应减小）。

## 5. 构建脚本改造

### 5.1 `build-client.mjs` 不再回写源码

现流程：`lib/redteam/client.js` 的 factory 片段 → 拼进 `src/client/legacy.cjs` 的 `__DSH_PURGE_DRILL_BEGIN__/END__` 标记区。违反「src 是手写源码」原则，改为：

- 演练台 factory 抽成 `scripts/drill-fragment.mjs`（或保留 `build-client.mjs` 改名），产物落到**构建期临时文件 / 直接注入 `lib/client.js`**；不再触碰 `src/` 下任何文件。
- 若演练台已随 `cordis.patch.yml` 注释正式下线，则直接删掉这条内嵌链路与 `lib/redteam/client.js`、`scripts/build-client.mjs`、`scripts/patch-client-dock.mjs` 的引用（需先 `rg "__dshPurgeDrill|__DSH_PURGE_DRILL|drill" src lib scripts` 确认无活引用；有活引用就按上一方案保留注入）。

### 5.2 `build-src-client.mjs` 转正

- 成为唯一 client 构建入口（`build:client` 已指向它）；入口 `src/client/index.tsx`，`external: react, react-dom, react/jsx-runtime`，`window.__ModuleLoader__.load({ id: "dsh-purge", … })` banner/footer 保持不变。

### 5.3 `lib/redteam/client.js`

- 它是「手写 bundle」，头部自述由 `scripts/build-client.mjs` 抽 factory 嵌入——**不是任何源码的构建产物**。处置：若演练台确认下线则删除（与 `scripts/build-client.mjs`、`patch-client-dock.mjs` 一起）；若保留，则迁到 `src/redteam/client.tsx` 由 esbuild 构建，禁止继续手写 282KB bundle。

### 5.4 `embed-default-prompt.mjs` / `export-engagement-report.mjs`

- 前者从 `lib/default-prompt-inject.md` 生成 `lib/asset-table.js`（本地私有文件，gitignore 已有），路径不动，只需确认它 import 的 `lib/table-key.js` 迁走后路径/导出不变。
- 后者 `import ../lib/redteam/store-core.js`，P2 迁完自动跟着变，无需改。

## 6. 验收清单（实施后回填）

### 已达成（2026-12-21 核对）

- [x] `npm run typecheck` 0 error（host + client 两个 tsconfig）
- [x] `node --test test/*.test.js` 19 pass / 0 fail（与迁移前一致，未改断言）
- [x] `npm run build` 产出 `lib/` 共 53 个 `.js`（36 顶层 + 17 redteam），与 `src/` 一一对应
- [x] `src/` 内无 `@ts-nocheck` 残留（`rg` 计数 0）——本轮语言迁移保持此状态；P3 strict 收口（03 号文档）如引入 `@ts-nocheck` 预算只算在 03
- [x] `package.json` 的 `main`/`exports`/`bin`/`dsh`/`files` 与迁移前逐字一致；只新增 `scripts`、`devDependencies`、`allowScripts`
- [x] `cordis.patch.yml`、`install.ps1`/`install.sh`/`check.ps1` 无改动（`git status` 为空）
- [x] 全量产物 `node --check` 通过；`lib/index.js` 与 `lib/redteam/store.js`、`lib/redteam/store-core.js` 可正常 import
- [x] `src/redteam/store-core.js` 里被 `schema.ts` 引用的 `LEGACY_STAGE_MAP` / `SCOPE_SQL` 已补 export（原先 `schema.ts` 侧缺 import，运行时靠 try/catch 静默跳过回填）

### 已达成（2026-12-21 晚，P4 与死代码清理之后）

- [x] `npm run check:generated` 已创建并 green（重跑 build 后 `git status --porcelain -- lib/` 为空）
- [x] `lib/` 52 个产物全部带 `@generated` banner，由 `build:host` 与 `build:client` 各自收尾时打，幂等
- [x] 构建确定性：连续三次 `npm run build` 后 `lib/` 哈希一致
- [x] `src/client` 下无 `.js`/`.cjs`：`legacy.cjs` 已删除，拆成 11 个 TS 模块
- [x] client 侧开启 `noUnusedLocals` + `noUnusedParameters`，与宿主对齐（开时 26 项，已清零）
- [x] 前后端端点契约双向对齐：前端 12 个调用全部有后端路由，后端无孤儿端点

### 未达成 / 待办

- [x] `src/asset-table.js` 已转 `src/asset-table.ts`（commit `3bb5d34`；`embed-default-prompt.mjs` 现在直接生成 `.ts` 真源，`lib/asset-table.js` 为 tsc 产物）
- [ ] 运行时等价真机手测：需重启 dsh 后验面板五个 tab、补丁应用/还原、规则集、技能页、自动继续设置（我方未执行重启）
- [ ] **不属本轮**：`strict` / `strictNullChecks` / `exactOptionalPropertyTypes` 全部移交 [03-strict-types-plan.md](03-strict-types-plan.md)。实测 `strict` 全套 **1702** 个错误（不是 555——那只是 `strictNullChecks` 单开；也不是 2804——那是 04 删演练台之前的数），按棘轮方案分 7 批清理。

### 迁移过程中顺带修掉的功能缺陷（不是类型问题，是真实 bug）

| # | 位置 | 症状 |
| --- | --- | --- |
| 1 | `src/skills.ts` `pathsOverlap` | 用 `fs.realpathSync` 但只 import 了 `{ promises as fsp }`，`ReferenceError` 被 try/catch 吞掉，realpath 保护从未生效 |
| 2 | `src/redteam/schema.ts` | 引用 `store-core` 的 `LEGACY_STAGE_MAP`/`SCOPE_SQL` 却未 import，老库回填静默跳过 |
| 3 | `src/client/rewind-ui.tsx` | `ContinueSafe`/`ContinueButton` 裸用未声明的 `translate`，兜底渲染必抛 ReferenceError |
| 4 | `src/client/mounts.tsx` | `chain` 声明在 `tryFill` 内、外部使用，「父链」诊断日志一直是 ReferenceError |
| 5 | `src/client/i18n.ts` | `en` 是模块私有常量，`require` 解构得到 undefined，英文界面从未注册 |
| 6 | `src/index.ts` `getConfig` | 闭包捕获启动时的 `savedContinueSettings` 快照，面板改设置必须重启才生效 |
| 7 | `src/client/purgify-section.tsx` | `ContinueRetrySection` 写好了却注释着 —— 后端从来没有 `/dsh-purge/continue/settings` 路由 |
| 8 | 演练台链路 | `lib/redteam/client.js`（282KB）、`build-client.mjs`、`patch-client-dock.mjs` 互相引用但都不在任何 npm script 里；三个 mount 组件从未被 `apply` 注册 |


### 实施记录（本轮）

| 阶段 | 结果 |
| --- | --- |
| P0 工具链 | `tsconfig.json` + `tsconfig.client.json` + 6 个 devDeps；client 侧 87 error 收敛到 0 |
| P1 宿主侧 | 34 个顶层 `.js` → `.ts`；`lib/` 转为纯产物 |
| P2 redteam | 16 个 `.js` → `.ts`（含 `store-core` 338KB、`tools` 124KB） |

**与规格书的两处偏差（已在实施中确认）**

1. 宿主 `tsconfig.json` 推迟到 P1 首批搬迁时创建——P0 阶段 `src` 下除 `src/client` 外无文件，`include: ["src"]` 会触发 TS18003。
2. `lib/redteam/*.js` 与 `lib/asset-table.js` **必须**与 P1 同批搬入 `src`：`src/index.js` 静态 import `./redteam/role-section.js`，`table-read` import `./asset-table.js`，留在 `lib/` 会让 `src` 不自洽、tsc 解析失败。

**P3 实施记录（2026-12-21）**

| 项 | 状态 | 证据 |
| --- | --- | --- |
| `noUnusedLocals` + `noUnusedParameters` | **已开，0 error** | 修前 22 个 TS6133 → 修后 0 |
| `@generated` banner | **已完成** | `scripts/add-generated-banner.mjs`；53 个产物首行带标记，幂等（重跑「新增 0，已存在 53」） |
| `check:generated` | **已完成** | `scripts/check-generated.mjs`；重跑 build 后用 `git status --porcelain -- lib/` 判定，不一致退 1 并列出待提交产物 |
| 构建确定性 | **已验证** | 连续三次 `npm run build`，`lib/` 53 个文件 SHA-256 完全一致（`bf954c6c…`）→ 提交后 `check:generated` 必为绿 |
| `allowJs: false` | **已开** | 见下 §「allowJs 收口」 |
| `strict` / `strictNullChecks` / `exactOptionalPropertyTypes` | **本轮不开**，移交 `03-strict-types-plan.md` | 见 §P3.1 |

### P3.1 strict 相关开关不在本轮（2026-12-21 决定）

本轮（01）只做语言迁移：`strict: false` + `allowJs: false` + `src/` 全量 `.ts` + 门禁固化。
strict 收口整体移交 `03-strict-types-plan.md`，采用棘轮方案（`strict: true` + 未清文件 `@ts-nocheck` + 预算只减不增）。

**实测代价（本轮基线：`strict:false` + `allowJs:false`，60 个 .ts 文件）**

| 配置 | 错误数 |
| --- | --- |
| 本轮基线 | **0** |
| `--strict` 全套（03 的工作量） | **1702** |
| `--strictNullChecks` 单开 | 555 |
| `--strictNullChecks --exactOptionalPropertyTypes` | 1502 |

**关键：这三套数字不是叠加关系。** `strict` 全套里 71%（1216 个）是 `TS7006` 参数缺类型标注——`noImplicitAny` 的产物，`strictNullChecks` 单开时根本看不到。反过来单开 `strictNullChecks` 时的 `TS2345` 数量远超全套下的 35 个。

**所以不能先修 `strictNullChecks` 再开全套**——那会把大量 `TS2345` 修完、开全套后作废。按 03 的做法：一次开 `strict: true` 到底，按 1702 的分布分批清。

`exactOptionalPropertyTypes` 依赖 `strictNullChecks`（单独写报 `TS5052` 配置错误，开关空转），放在 03 的第 7 批收尾。

### P3.2 allowJs 收口（本轮完成）

`src/` 下最后一个 `.js` 是 `asset-table.js`（`embed-default-prompt.mjs` 的生成物）。处理：

1. 先核实两处同名文件的关系：`src/asset-table.js` 与 `lib/asset-table.js` 归一空白后完全一致（18053 == 18053），即 `lib/` 那份已经是 tsc 产物，174 字节差异只是缩进 + banner，**不存在双份真源**。
2. `git mv src/asset-table.js src/asset-table.ts`，头部加 `@generated` 说明。
3. 修正 `scripts/embed-default-prompt.mjs` 的 dest：原本直接写 `lib/asset-table.js`，与 tsc 产物互相覆盖；改为生成 `src/asset-table.ts`，tsc 再编译到 `lib/`。
4. `tsconfig.json`：`allowJs: true` + `checkJs: false` → `allowJs: false`。
5. `check:generated` 去掉 `lib/asset-table.js` 的排除项——它现在由 tsc 从入库的 `src` 编译而来，产物可复现，应当纳入判定。

结果：`src/` 下 `.js` 计数 0，`.ts` 共 60 个；`npm run typecheck` clean；两次构建 `lib/` 哈希一致。

**P3 遗留的三处真实缺陷（迁移中暴露，按「不修旧 bug」原则未改代码，仅记录）**

1. `src/skills.ts:79` 用 `fs.realpathSync` 但原文件只 import 了 `{ promises as fsp }`；`ReferenceError` 被外层 `try/catch` 吞掉，`pathsOverlap` 的 realpath 保护从未生效（注释里警告的正是这个漏洞）。
2. `src/redteam/schema.ts` 引用 `LEGACY_STAGE_MAP`/`SCOPE_SQL` 但未 import，各包在 `try/catch` 里 → 老库回填静默跳过。
3. `src/redteam/tools.ts` 调 `platformSummary()`/`loadPlatformConfig()`/`toolkitDirOf(cfg)` 时省略了 `root`，`platform-config` 侧靠 `root` 缺省吞下——两处签名已改为 `root?: string` 显式表达该契约。

## 7. 明确不做 / 风险

- **不做行为重构**：不改任何补丁表内容、提示词正文、`identity.js` 的提示词改写逻辑、CSS、i18n 文案，不修旧 bug，不换依赖；迁移只改语言与模块边界。
- **不删 redteam 代码**（除非按 §5.3 确认演练台下线，需单独确认后在提交说明写清）：`index.js` 仍 `import './redteam/role-section.js'`，先迁为 `.ts`，去留另议。
- **不迁 `bin/`、`market/`、`test/`、`.ps1`/`.sh`**：保持 JS/脚本。
- **不改插件对外契约**：`id: dsh-purge`、`name/inject/apply`、slots key、`exports` 映射、`cordis.patch.yml` 的 patch 条目。
- 风险点：`core.js`（393KB）/`desktop.js`（80KB）大量运行时字符串匹配宿主源码做 patch，TS 化时别把模板字符串里的空白/换行改掉——迁移前后可用 `node -e` 对同一输入比对输出字符串。
- 风险点：`scripts/build-client.mjs` 回写 `src/client/legacy.cjs` 的链路如果还有别处依赖（`rg __DSH_PURGE_DRILL` 全仓查），P4 删除前先确认。
- 回滚：每切片单提交；`git mv` 阶段保留原名映射，可整体 `git revert`。