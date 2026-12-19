---
name: windows-powershell-pitfalls
description: Windows 上跑 PowerShell 与命令行工具的常见陷阱与替代写法
whenToUse: 在 Windows 写自动化脚本、调用外部命令、或命令莫名失败时
---

## 1. 全局 CLI 是 .ps1 shim，Node 执行不了

`npm i -g esbuild` 装出的是 `esbuild.ps1`。`execFileSync('esbuild', ...)` 报 `ENOENT`。

**解法**：解析真实二进制，逐级回退：
```js
const candidates = [
  process.env.MY_TOOL_BIN,
  join(root, 'node_modules', '@scope', `${platform}-${arch}`, exe),
  join(process.env.APPDATA, 'npm', 'node_modules', pkg, 'node_modules', '@scope', `${platform}-${arch}`, exe),
]
```

## 2. 脚本写文件先校验再继续

```powershell
$lines = Get-Content file.js
# 改...
[System.IO.File]::WriteAllLines($path, $kept)
(Get-Item $path).Length   # 立刻验大小
```

## 3. 不要往 C 盘落文件

临时文件、缓存、构建输出统一放工作盘或指定 tmp 目录，并在命令内显式重定向：
```powershell
$env:TEMP = 'D:\tmp'; $env:TMP = $env:TEMP
```

## 4. Where-Object 过滤行号会错位

`$lines | Where-Object { ... }` 丢了索引，要用索引循环：
```powershell
$kept = for ($i = 0; $i -lt $lines.Count; $i++) {
  if (-not $remove.Contains($i)) { $lines[$i] }
}
```

## 5. 复杂正则别硬塞进双引号

`${`、反引号、`(` `)` 在 PowerShell 双引号里有特殊含义。优先用单引号固定字符串，或改用专门的搜索工具。