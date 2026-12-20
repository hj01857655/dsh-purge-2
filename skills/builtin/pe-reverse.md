---
name: pe-reverse
description: Windows PE 逆向：静态反汇编定位、动态调试断点、脱壳识别与处理、算法还原与函数 patch
whenToUse: 分析 exe/dll 的授权校验、算法逻辑、协议加密，或要 patch 掉限制时
role: exploit
enabled: true
---

# Windows PE 逆向

## 工具

| 工具 | 用途 |
| --- | --- |
| **IDA Pro / Ghidra** | 静态反汇编（Ghidra 免费，反编译质量够用） |
| **x64dbg** | 动态调试（开源，插件生态好） |
| **Detect It Easy (DIE)** | 查壳、查编译器 |
| **PE-bear / CFF Explorer** | PE 结构查看、改节表 |
| **Scylla** | dump 后修复导入表（IAT） |
| **Process Hacker** | 看进程内存、模块、句柄 |

## 一、第一步永远是查壳

```
DIE 打开 exe → 看 Packer 一栏
```

| 结果 | 处理 |
| --- | --- |
| 无壳（MSVC/MinGW） | 直接反汇编 |
| UPX | `upx -d target.exe`，一行脱完 |
| ASPack / PECompact | 找对应脱壳机，或手工 ESP 定律 |
| VMProtect / Themida | **极难**，先评估是否值得；通常只能动态分析关键点 |
| .NET（DIE 显示 .NET） | 换 `dotnet-reverse` 技能，别用 IDA 硬啃 IL |

## 二、静态分析（IDA / Ghidra）

### 2.1 快速定位入口

| 线索 | 用法 |
| --- | --- |
| 字符串 | `Strings` 窗口搜「注册」「过期」「License」「试用」 |
| 导入表 | 找 `GetVolumeInformation`（机器码）、`Crypt*`（加密）、`RegOpenKey`（注册表存授权） |
| 交叉引用 | 字符串 → XREF → 定位校验函数 |
| 消息框 | `MessageBoxA/W` 的调用点常紧邻判断逻辑 |

### 2.2 常见校验结构

```c
// 典型：算出来的值 vs 用户输入比较
if (lstrcmpA(userInput, computedKey) == 0) {
    SetLicensed(1);
} else {
    MessageBoxA(0, "Invalid", "Error", 0);
}
```

看到这种结构，**目标是让 `lstrcmpA` 返回 0**（相等），或让分支无条件走成功路径。

## 三、动态调试（x64dbg）

### 3.1 常用断点

| 场景 | 断点 |
| --- | --- |
| 输入被读取 | `GetWindowTextA/W` |
| 弹错误框 | `MessageBoxA/W`（回溯调用栈找判断点） |
| 注册表授权 | `RegQueryValueExA/W` |
| 文件校验 | `CreateFileA/W` + `ReadFile` |
| 机器码 | `GetVolumeInformationA/W`、`GetComputerNameA` |
| 加密运算 | `CryptDecrypt`、`CryptHashData` |

```
x64dbg 命令栏：
bp MessageBoxW          设断点
bp GetWindowTextW
run                     运行
r                       看寄存器
d eax                   看 eax 指向的内存（字符串）
stack                   看调用栈
```

### 3.2 定位判断点的标准流程

1. 在 `MessageBoxW` 下断 → 运行 → 输入错误注册码触发出错框
2. 断下后看 **调用栈**，往上找一层就是校验函数
3. 在校验函数里找 `test`/`cmp` + `jz`/`jnz`（判断分支）
4. 改标志位（`ZF`）或用 patch 改跳转指令

## 四、两种绕过方式

### 4.1 动态改（只对本次运行有效）
```
x64dbg 里直接改寄存器：r zf=1  （强制跳转成立）
或改内存：在反汇编窗口右键 → Assemble → 改成 jmp
```

### 4.2 静态 patch（永久改文件）
```
x64dbg：选中指令 → 右键 Patch → 改字节 → 右键 Save file

# 常见 patch：
je  成功分支   →  改成 jmp 成功分支（0x74 → 0xEB）
jne 失败分支   →  改成 nop nop（0x75 xx → 0x90 0x90）
call 校验函数 →  改成 mov eax,1; ret（跳过调用）
```

**注意**：改长度不一样的指令会破坏后续指令，优先用**等长替换**（如 `jmp short` 换 `jmp short`）。

## 五、机器码 / 序列号算法还原

这是注册机的核心。流程：

1. **找到机器码来源**：`GetVolumeInformation`（C 盘序列号）、`GetComputerName`、网卡 MAC、CPUID
2. **跟进算法**：机器码 → 一系列运算（异或/查表/哈希）→ 注册码
3. **还原成代码**：把汇编逻辑翻成 Python/C，逐步验证

```python
# 典型还原后的样子（以异或+校验位为例）
def gen_key(machine_code: str) -> str:
    data = machine_code.encode()
    out = bytearray()
    for i, b in enumerate(data):
        out.append(b ^ (0x5A + i))
    # 最后一位是校验和
    checksum = sum(out) & 0xFF
    return out.hex().upper() + f"{checksum:02X}"
```

**验证方法**：同一台机器上，用工具生成 vs 程序算出来的，必须**逐位一致**。不一致就说明还有一步没还原（常见：取反、字节序、Base32 编码）。

## 六、脱壳（UPX 之外的手工法）

```
1. x64dbg 打开，F9 运行到入口
2. 在 .text 段设内存断点（右键 → 断点 → 内存访问）
3. 断下时说明已跳到 OEP（原始入口点）
4. Scylla 插件：IAT Autosearch → Get Imports → Dump → Fix Dump
```

VMProtect/Themida 这类虚拟化壳：**不要试图脱**，改为在关键 API 上断点，从外部观察行为。

## 交付要求

- patch 交付要给：偏移地址、原始字节、patch 后字节、验证方式
- 算法还原要附**测试向量**（机器码 → 期望注册码），让对方能自验
- 有壳的注明壳类型与是否脱成功，别把「动态绕过成功」说成「已破解」