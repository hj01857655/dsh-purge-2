# 03 · strict 类型收口计划（棘轮方案）

> 目标读者：负责改代码的 dsh。本文只写实施方案，状态在每批完成后回填。
> 上游：`01-typescript-migration-spec.md` §P3。本文是 01 拆出去的第二阶段。
>
> **⚠ 先做 04：`04-dead-redteam-cleanup-spec.md`。** `src/redteam/` 里 14 个演练台死文件贡献了 946 个错误（`store-core` 781 占一半，批次 6 整批是死代码），删除后 strict 错误约 1501 → 555，本文 §2 实测表、§4 批次表、§3.2 基线都要按删除后的重新统计再开工。
>
> **04 已由文档侧执行（2026-12-21 23:43）**：`src/redteam/` 现仅 `role-section.ts`、`platform-config.ts`；实测 `--strictNullChecks` **555** 个错误，分布：core 154、index 133、skills 61、desktop 33、rules 27、identity 24、update 24、uninstall 23、zip-extract 16、extract-asar 16、native-tool-compat 13、rewind 8、hooks-deny 7、redteam/role-section 5、restart-desktop 3、net-scope 3、hide-console 2、official-update 2、redteam/platform-config 1。§2 的 1501/2804 旧数据作废，开工前请重跑 `node scripts/ts-strict-budget.mjs` 更新 `tsconfig-strict-baseline.json` 与 §2/§4 表格。

## 1. 边界

**01 已完成**：语言迁移。`strict: false` + `allowJs: false` + `src/` 全量 `.ts` + 门禁固化。
**03 要做**：类型收口。只改类型标注与判空写法，不动业务逻辑，不改补丁表/提示词/正则。

铁律：**一次只动一个批次，每批完成门禁必须绿。** 不许「先全修再一起开」。

## 2. 现状实测（2026-12-21，`allowJs:false` 之后）

| 配置 | 错误数 |
| --- | --- |
| 当前基线（`strict: false`） | **0** |
| `--strict` 全套 | **1702** ← 本文的工作量 |
| `--strictNullChecks` 单开 | 555 |

**client 侧不用清**：`tsconfig.client.json` 已是 `strict: true` 且 0 错误。1702 个全在宿主侧 30 个文件。

> 数字已扣除演练台死代码：04 号文档删除 14 个 `src/redteam/*.ts`（约 749KB）后，
> `strictNullChecks` 从 1501 降到 **555**，`strict` 全套从 2804 降到 **1702**，
> 待清文件从 44 个降到 30 个。04 预测的 555 与实测完全一致。

### 2.1 关键：两套开关的错误分布不是叠加关系

`strictNullChecks` 单开 555 个，`strict` 全套 1702 个，但**不是 555 + 1147**。同一份代码在两套开关下报的错误形态不同（例：`TS2345` 在单开时数量远超全套下的 35 个，其余被 `TS7006` 顶掉了）。

**所以不要先修 `strictNullChecks` 再开全套** —— 那会把 684 个 `TS2345` 修完，开全套后大部分作废。直接按 `strict` 全套的分布来做。

### 2.2 strict 全套的错误构成

| 错误码 | 数量 | 占比 | 含义 |
| --- | --- | --- | --- |
| `TS7006` | **1216** | 71% | 参数隐式 any —— 加类型标注即可，机械活 |
| `TS2339` | 133 | 8% | 属性不存在 —— `JSON.parse` 结果窄化 |
| `TS7005` | 99 | 6% | 变量隐式 any |
| `TS7034` | 61 | 4% | 变量部分位置隐式 any |
| `TS7053` | 52 | 3% | 用 string 索引对象 |
| `TS2345` | 35 | 2% | 实参类型不匹配 |
| `TS18046` | 21 | 1% | 值类型 unknown |
| `TS2322` | 21 | 1% | 赋值类型不匹配 |

**好消息：71% 是缺参数类型标注**（`TS7006` 1216 个），不涉及判空推理。这类错误迁移阶段已批量处理过（一次性加了 41 处），工具化程度高。真正需要想清楚数据流的（`TS2339` 133 + `TS2345` 35 + `TS18046` 21）不到 200 个。

## 3. 棘轮机制

直接开着 `strict: true` 修 1702 个错误会让门禁长期全红，没法提交任何东西。棘轮的做法：
**开关一次开到底，用 `@ts-nocheck` 把未清理的文件临时豁免，预算只减不增。**

### 3.1 开法

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "strict": true          // 一次开到底，含 noImplicitAny / strictNullChecks 等全部子项
    // exactOptionalPropertyTypes 仍不开，留到第 7 批
  }
}
```

开完立刻有 1702 个错误。此时给**全部 30 个未清理文件**顶部加：

```ts
// @ts-nocheck  strict 收口前豁免，见 docs/03-strict-types-plan.md 批次表
```

门禁立刻回到绿，剩下的事是「删掉这行且不让错误回来」。

### 3.2 预算脚本 `scripts/ts-strict-budget.mjs`

已实现。统计两个数，任一超过 `tsconfig-strict-baseline.json` 即失败退出：

| 指标 | 含义 | 起始上限 |
| --- | --- | --- |
| `tsNocheckFiles` | `src/` 下带 `@ts-nocheck` 的文件数 | 30 |
| `strictErrors` | 临时剥掉全部 `@ts-nocheck` 后 tsc 的真实错误数 | 1702 |

**为什么两个数都要**：只看 `@ts-nocheck` 数量的话，有人可能在一个文件内部到处 `as any` 把错误压掉换个计数好看；看真实错误总数就堵住这条路。

脚本行为：
1. `tsconfig.json` 的 `strict` 不是 `true` → 打印「棘轮未启动」并 exit 0（现在就是这个状态）
2. 当前配置下门禁不绿 → exit 1，先把门禁修绿再谈预算
3. 剥掉全部 `@ts-nocheck`（内存备份，`try/finally` + `process.on('exit')` 双重保证恢复）→ 量真实错误数 → 还原
4. 两个指标与基线比对，任一超限 exit 1

### 3.3 每个文件的收口动作

1. 删掉顶部 `// @ts-nocheck`
2. `npx tsc -p tsconfig.json --noEmit 2>&1 | rg 'src/<该文件>'` 看错误
3. 按 §5 的模式修，不按行号逐个怼
4. 该文件 0 错误 → 提交（一个文件或一组同类文件一个提交）
5. **同一提交**下调 `tsconfig-strict-baseline.json` 的两个数

## 4. 分批计划（叶子优先 + 错误数升序）

顺序原则：**先叶子后核心**。叶子模块（不 import 任何 `src` 内模块）改了不波及下游；枢纽最后动（`core` 入度 10、`client/i18n` 入度 11，后者 client 侧已绿）。

30 个待清文件按实测错误数分 7 批（已扣除 04 删掉的演练台死代码）：

| 批 | 错误数 | 文件 | 说明 |
| --- | --- | --- | --- |
| **0** | 26 | `phase1-keep`(1)、`uninstall-restart`(1)、`host-clean`(1)、`drill-grant`(2)、`web`(4)、`restart-web`(4)、`working-directory-compat`(4)、`host`(4)、`surface`(5) | 9 个，全是叶子，摸清错误形态 |
| **1** | 40 | `official-update`(7)、`zip-extract`(16)、`redteam/role-section`(17) | 3 个，批量脚本先在这批试 |
| **2** | 147 | `hooks-deny`(23)、`reapply`(23)、`redteam/platform-config`(33)、`restart-desktop`(34)、`hide-console`(34) | 5 个 |
| **3** | 182 | `uninstall`(42)、`net-scope`(44)、`continue-retry`(46)、`native-tool-compat`(50) | 4 个，开始出现非叶子 |
| **4** | 494 | `rules`(66)、`rewind`(68)、`identity`(83)、`extract-asar`(88)、`desktop`(88)、`skills`(101) | 6 个，本批最杂 |
| **5** | 353 | `update`(111)、`index`(242) | `index` 是入口兼全仓最大枢纽之一 |
| **6** | 460 | `core`(460) | 单个最大文件；入度 10，最后动 |
| **7** | +1 | 全仓 | 开 `exactOptionalPropertyTypes`，收尾 |

合计 26+40+147+182+494+353+460 = **1702** ✓

演练台的 14 个死文件已由 04 号文档删除，原本它们贡献 946 个错误（`store-core` 486 + `tools` 312 + `ui` 96 + `core` 之外若干）。删后 `redteam/` 只剩 `role-section`(17) 与 `platform-config`(33)，均已排进第 1、2 批。

## 5. 修复模式（按错误码，不按行号）

### TS7006 / TS7005 / TS7034 / TS7019（2222 个，79%）—— 隐式 any

全部是「参数/变量没有类型标注」。批量处理：

- 能推断出精确类型的就写精确类型（数字参数写 `number`，回调写 `(e: Event)`）
- 宿主对象、SQLite 行、配置对象这类无类型包可依赖的，用 `any` **并加注释说明为什么**；不要裸写 `any` 了事
- 工具化：`tsc` 报的 `(行,列)` 直接指向标识符，可以用脚本在列位置插入标注 —— 迁移阶段这样一次处理了 41 处

**注意**：批量脚本处理解构参数（`({ state })`）时会写错成 `({ state: any })`，那是属性重命名不是类型标注。解构必须写成 `({ state }: any)`。

### TS2339（183）—— 属性不存在

主要来自 `JSON.parse` 结果与宿主对象。一律 `unknown` + 局部 interface 窄化：

```ts
interface StateFile { ai_base?: string; patches_applied?: number }
const raw: unknown = JSON.parse(text)
const st = (raw && typeof raw === 'object' ? raw : {}) as StateFile
```

### TS18048 / TS18046（177）—— 可能 undefined / 值类型 unknown

用 `?.`、`??`、显式 `!== undefined`。确属不变式处用 `!` 并在同一行注释为什么不可能为空。

### TS7053（93）—— 用 string 索引对象

对象字面量的 key 是窄联合类型时，索引前先窄化 key，或给对象声明 `Record<string, T>`。不要 `(obj as any)[k]`。

### TS2345 / TS2322（76）—— 类型不匹配

同一函数被调用几十次时，**改函数签名为可选参数**比改几十个调用点划算。

## 6. 禁止事项

- **禁止 `as any` 平事**。确需断言的用精确类型 `as Foo` 并写一行理由。
- **禁止整文件 `any`**。宿主对象、SQLite 行这类无类型包可依赖的边界，允许显式 `any` 并写注释；但要逐处标注，不整文件豁免。
- **禁止把错误转移到别的文件换计数好看**。预算同时看真实错误总数，正是为了堵这个。
- **禁止在收口过程中改业务逻辑**。若判空真的需要改行为，记到 §9「需决策」单独提交。
- **禁止批量脚本处理后不验证**。批量改完必须 `npm run build` + `npm test`，且抽样比对改动行。

## 7. 验收判据

每批完成时全部满足：

1. `npm run typecheck` 0 error（此时 `strict: true`）
2. `npm test` 19 pass / 0 fail
3. `npm run check:generated` exit 0
4. `node scripts/ts-strict-budget.mjs` 两个指标都不高于基线
5. 该批涉及文件 `rg 'as any'` 为 0（人工复核）

全部 8 批做完：`strict: true` + `exactOptionalPropertyTypes: true` 常开，无 `@ts-nocheck`（`rg` 计数 0），基线两个数归零。

## 8. 与 01 的关系

- 01 的 P3 已降级为「门禁固化」，不含 strict 收口。
- 01 额外开启了 `noUnusedLocals` + `noUnusedParameters`（host 与 client 两侧均 0 错误）。这两项不是 strict 子项，不占 03 的批次预算。
- 03 完成后 `tsconfig.json` 才与 `tsconfig.client.json` 的严格度对齐。

## 9. 需决策 / 已知风险

**① ~~`redteam/store-core.ts` 的 SQLite 行类型~~ —— 已消解**

该文件已随演练台下线由 04 号文档删除，原来的 `SqliteDb.all(): any[]` 边界问题不复存在。现存的宿主对象边界见 §6「禁止事项」第 2 条：允许显式 `any` 但须逐处注释。

**② `core.ts` 的运行时补丁靠字符串匹配宿主源码**

收口时不要改动模板字符串内容。01 已验证 tsc 不改字符串字面量，但人工编辑会 —— 改 `core.ts` 时如果碰到长模板串，只改类型不动内容。

**③ 批量脚本插入类型标注的边界**

迁移阶段验证过：脚本按 tsc 的 `(行,列)` 插入 `: any` 对普通参数有效，但对解构参数会写成属性重命名。第 0-1 批用脚本时先在小范围试，确认无误再全量。
