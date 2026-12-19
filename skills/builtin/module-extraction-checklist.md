---
name: module-extraction-checklist
description: 把函数从大文件抽成独立模块时的必查清单，防运行时静默崩溃
whenToUse: 做模块拆分、或把代码搬进新文件/新语言时
---

## 最容易漏的两件事

打包器（esbuild/tsc）**不会报**这两类错误，只在运行时炸：

### 1. 漏导出

删掉原定义后，其他位置仍引用该名字，只是没进 `require`/`import` 名单。

**必查**：抽完列一份「被搬走的名字」清单，逐个反查残留引用：
```bash
grep -n '\bformatSize\b' legacy.cjs   # 有引用但无 require → 必崩
```

### 2. 新文件缺运行时助手

新 `.tsx` 里若还有遗留 `h(...)` 调用，必须自带：
```ts
const h = React.createElement
```

## 外部全局状态怎么办

**不要一起拖出来**。改成 props 注入：
```tsx
export function RulesSection({ getCwd }: { getCwd: () => string })
// 调用处：<RulesSection getCwd={clientCurrentCwd} />
```
这样新模块不依赖原文件的闭包状态，才能真正独立。

## 收尾验证

1. `node --check` 每个改动文件
2. 构建产物再 `node --check`
3. 用 Node `vm` 模拟宿主加载入口，断言导出齐全
4. 数一遍：搬走前有 N 个函数，新模块里应有 N 个