# 04 · 演练台死代码清理规格书（handoff）

> 目标读者：负责改代码的 dsh。本文只写规格，验收状态由文档侧核对后回填。
> 背景：`cordis.patch.yml` 已注明「演练台已移除」（宿主 Electron 24 = Node 18 无 `node:sqlite`），但 01 迁移时把 `src/redteam/` 下 16 个文件全部转成了 `.ts` 并纳入 03 的 1501 个 strict 错误——其中约 946 个属于已下线的演练台代码，修它们没有意义。先删，再收口。
>
> **实施状态（2026-12-21 23:43 文档侧执行）：已完成。** 删除 14 个 `src/redteam/*.ts` 死文件 + `scripts/export-engagement-report.mjs` + `lib/redteam/` 对应产物；保留 `role-section.ts`、`platform-config.ts` 与 `scripts/redteam-setup.sh`。删后 `src/redteam/` 仅 2 文件、`lib/redteam/` 仅 2 产物。门禁：`npm run typecheck` 0 error、`npm run build` 成功、`npm test` 19 pass / 0 fail。`--strictNullChecks` 错误 **1501 → 555**（与预估吻合）。改动尚未提交 git，`git status` 显示 `D src/redteam/*.ts`、`D lib/redteam/*.js`、`D scripts/export-engagement-report.mjs`；回滚命令：`git checkout -- src/redteam scripts/export-engagement-report.mjs lib/redteam`。

## 1. 现状实测（2026-12-21 23:45）

`src/redteam/` 16 个 `.ts`（共约 1.0MB），按引用关系分两类：

**A. 仍在运行（保留）**

| 文件 | 被谁引用 | 用途 |
|---|---|---|
| `role-section.ts`（6.2KB） | `src/index.ts:28`（`installSubagentRoleCapture`、`resolveSubagentRoleText`） | 子会话角色稿 `redteamRole:` 捕获与注入 |
| `platform-config.ts`（23.5KB） | `role-section.ts` | `redteamRoot()` 等路径配置 |

**B. 演练台死代码（删除，14 个，约 749KB，0 个外部运行时引用）**

`redteam/index.ts`、`store-core.ts`（348KB）、`store.ts`、`tools.ts`（127KB）、`ui.ts`（53KB）、`schema.ts`、`score-rules.ts`（61KB）、`settings.ts`、`skill-fixes.ts`、`skill-availability.ts`、`preset-composition.ts`、`validate.ts`、`report-replay.ts`、`ip-utils.ts`

唯一残留引用：
- `scripts/export-engagement-report.mjs`（未进 `package.json` scripts）import `../lib/redteam/store-core.js` 与 `store.js` → 随死代码一并删除（或移入归档，不留在 `files` 发布清单里）
- `scripts/redteam-setup.sh` 是红队技能工具安装脚本，不依赖这些 TS 模块，**保留不动**
- `src/client/mounts.tsx:27`、`src/client/i18n.ts` 里的「演练台」字样只是注释/文案键，不动业务 UI

## 2. 删除动作

1. 删 `src/redteam/` 下 B 类 14 个文件，`lib/redteam/` 重新 `npm run build`（tsc 会清掉残留需手工删 `lib/redteam/` 旧产物再 build）
2. 删 `scripts/export-engagement-report.mjs`
3. 在 01/03 文档中标注已删；`package.json` `"./redteam*": null` 保留不动
4. 确认 `src/` 只剩 `src/redteam/role-section.ts`、`platform-config.ts` 两个文件
5. 若保留红队子会话功能，`role-section.ts` 迁到 `src/role-section.ts`（可选，随 03 收口一起做，避免路径名误导）

## 3. 删除后门禁与收益

- `npm run typecheck` 0 error、`npm test` 19 pass、`npm run check:generated` green、`npm run build` 成功
- **03 的 strict 错误从 1501 降到约 555**（减去死代码：store-core 781 + tools 53 + ui 52 + skill-fixes 21 + skill-availability 14 + score-rules 9 + redteam/index 7 + preset-composition 6 + schema 2 + report-replay 1 = 946）
- 03 批次表需要按删除后的实际错误重新统计：`node scripts/ts-strict-budget.mjs` / `npx tsc -p tsconfig.json --noEmit --strictNullChecks true 2>&1 | rg -o "^\S+\.ts"` 重新生成；批次 6（store-core 781）整批消失

## 4. 验收

- [ ] `src/redteam/` 仅剩 `role-section.ts`、`platform-config.ts`（或已迁到 `src/`） ✅ 已达成
- [ ] `rg 'store-core|redteam/store|redteam/tools|redteam/ui|redteam/schema' src scripts package.json` 无命中（package exports null 除外） ✅ 已达成
- [ ] `lib/redteam/` 下只剩 role-section.js、platform-config.js（或对应产物） ✅ 已达成
- [ ] 门禁：typecheck 0、test 19 pass、check:generated green — typecheck/test/build 已绿；check:generated 需先提交删除改动（脚本以 `git status --porcelain -- lib/` 判 dirty）
- [ ] 03 文档的错误总数与批次表已按删除后重算 — 总数已改为 555；批次表待按新分布重排（core 154、index 133、skills 61、desktop 33、rules 27、identity 24、update 24、uninstall 23、zip-extract 16、extract-asar 16、native-tool-compat 13、rewind 8、hooks-deny 7、redteam/role-section 5、restart-desktop 3、net-scope 3、hide-console 2、official-update 2、redteam/platform-config 1）