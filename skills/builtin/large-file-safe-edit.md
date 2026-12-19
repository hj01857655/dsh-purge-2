---
name: large-file-safe-edit
description: 安全编辑大体积单文件（bundle/生成产物），避免脚本 bug 把文件写空
whenToUse: 要改 10 万字符以上、或源码与产物混同的单文件时
---

## 为什么需要

行号切片脚本一个 off-by-one 就会把文件写空，且**删除行数可能报 0 而文件已空**——看日志发现不了。

## 标准流程

1. **先备份**：`Copy-Item file.js D:\tmp\file.js.bak -Force`（不要放 C 盘）
2. **用标记切，不用行号猜边界**：先 `grep -n` 出起止锚点，确认两处都唯一
3. **改完立即三连校验**：
   ```powershell
   (Get-Item file.js).Length          # 与改前同量级？
   node --check file.js               # 语法过？
   Get-Content file.js -Tail 5        # 尾部完整？
   ```
4. **任一项不过就立刻 `git restore`**，不要在坏文件上重试

## 结构级编辑（JSX/括号）

包裹一层容器时，**必须同时补容器的闭合括号**。改完先 `node --check`，报 `missing ) after argument list` 就按嵌套层数括号定位。

## 什么时候该收手

为几百行无害死代码冒文件损坏风险不划算。风险高于收益时**主动中止并如实报告**，不要硬推。