---
name: dsh-plugin-contract
description: 核对 DSH 插件是否符合宿主契约，附权威源码位置
whenToUse: 开发/升级 DSH 插件，或插件加载失败、面板 404 时
---

## 先看文档，别猜

宿主自带开发文档（**无脚手架命令**）：
```
<dsh>/node_modules/@deepseek-ai/dsh/docs/user/develop/basic/index.zh.md
<dsh>/node_modules/@deepseek-ai/dsh/docs/user/develop/practice/index.zh.md
```

## 契约逐项与证据位置

| 声明 | 校验代码 |
|---|---|
| `dsh.bundle.patch`（string \| string[]） | `dsh-app-boot/src/profile.ts:56-73` |
| `engines.dsh` 决定兼容性（有此字段则 peerDeps 全部忽略） | `plugin-compatibility.ts:87-102` |
| `dsh.client.platform`（必需 string）+ `inject`（string[]） | `dsh-client-modules/src/client/manifest.ts:238-254` |
| patch 条目字段白名单 | `cordis-plugin-include/src/patch.ts:5-14` |

`dsh.client.inject` 是**包名依赖边**（控制 factory 到达顺序），不是 require 清单；指向不存在的包会被 `system.ts:433-436` 静默跳过。它应与代码实际用到的服务提供包一致。

## 插件三种形态

```ts
// 函数式
export const name = 'my-plugin'
export const inject = ['tools']
export function apply(ctx: Context, config) {}
```
`apply(ctx, config)` 的第二个参数由 cordis 传入（`cordis/src/fiber.ts:286`）。

## 标准目录（照抄官方包）

```
package.json   exports["./client"] → "./lib/client.js"
src/client/index.tsx      源码入口
lib/client.js             构建产物（window.__ModuleLoader__ 形态）
```

**不要**把源码写在产物里、也不要往产物注入代码。

## 前端加载契约

产物形如：
```js
window.__ModuleLoader__.load({ id: "pkg", factory: (require) => { ... } })
```
`react` / `react-dom` / `react/jsx-runtime` 由 loader 提供，列为 external 即可。

## 验证手法

用 Node `vm` 造个假 `window.__ModuleLoader__` 加载产物，断言 `name` / `inject` / `apply` 存在。
注意先 mock `fetch`、`document`、`localStorage`，否则顶层副作用会抛错。