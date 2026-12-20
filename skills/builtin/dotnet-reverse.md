---
name: dotnet-reverse
description: .NET 与 Unity 逆向：dnSpy 直接改 IL、程序集解密、il2cpp 与 Assembly-CSharp 处理
whenToUse: 目标是 .NET 程序（C#/VB）或 Unity 游戏，需要还原逻辑、去校验、改功能时
role: exploit
enabled: true
---

# .NET 与 Unity 逆向

**先判断是不是 .NET**（DIE 看 `.NET` 标记，或用 `dotnet` 工具）：

```bash
file target.exe              # Linux
DIE → 显示 .NET Assembly    # Windows
```

**.NET 是逆向上手最快的目标**——IL 可读性接近源码，改完直接能跑，不需要汇编功底。

## 一、dnSpy / dnSpyEx

| 功能 | 用法 |
| --- | --- |
| 反编译 | 打开 exe/dll，左侧树看命名空间与类 |
| 搜索 | `Ctrl+Shift+K` 全局搜字符串/方法名 |
| 调试 | 直接下断点（需可调试） |
| **改代码** | 右键方法 → Edit Method → 改 C# → 编译 |
| 保存 | File → Save Module（生成新 exe） |

### 1.1 定位校验逻辑

搜索关键词：`License`、`Register`、`Trial`、`Expire`、`IsValid`、`Verify`、`Activate`。

常见结构：
```csharp
public bool IsLicensed() {
    return this.licenseKey == ComputeKey(HardwareId());
}
```

### 1.2 改法（比 patch 汇编干净得多）

```csharp
// 原方法
public bool IsLicensed() { return false; }

// 改成（Edit Method 里直接写）
public bool IsLicensed() { return true; }
```

保存模块即可，**不需要处理指令长度**（IL 是重新编译的）。

### 1.3 保护与对抗

| 保护 | 表现 | 处理 |
| --- | --- | --- |
| 混淆（ConfuserEx） | 类名/方法名乱码、控制流平坦化 | 用 `de4dot` 先脱混淆 |
| 程序集加密 | dnSpy 打不开或方法体是空的 | 内存 dump（运行时用 dnSpy attach 或 MegaDumper） |
| 强名称签名 | 改完签名不匹配 | dnSpy 保存时自动去掉强名，或在设置里忽略 |
| 反调试 | 附加就退出 | hook `Debugger.IsAttached` 或 patch 检测方法 |

```bash
de4dot target.exe      # 脱常见混淆，输出 target-cleaned.exe
```

## 二、Unity 游戏

### 2.1 先判断用哪种脚本后端

```bash
ls <Game>_Data/Managed/
# 有 Assembly-CSharp.dll → Mono（简单，直接 dnSpy）
# 只有 il2cpp_data/ + GameAssembly.dll → il2cpp（复杂）
```

### 2.2 Mono（Assembly-CSharp.dll）

```
1. dnSpy 打开 <Game>_Data/Managed/Assembly-CSharp.dll
2. 找关键类（金币、生命、内购、广告）
3. 改方法 → 保存 dll → 覆盖回去
```

**注意**：Unity 版本要匹配，改完 dll 若崩溃，检查是否被 `Assembly-CSharp-firstpass.dll` 覆盖。

### 2.3 il2cpp

il2cpp 把 C# 编译成 C++ 再编成 native，没有 IL 可读。流程：

```bash
# 1. 从 global-metadata.dat 还原结构
Il2CppDumper GameAssembly.dll global-metadata.dat output/
# 输出 dump.cs（类与方法签名）+ il2cpp.h（给 IDA 用的结构头）

# 2. 分析：
#    - dump.cs 看逻辑与字段偏移
#    - IDA 加载 GameAssembly.dll + il2cpp.h，按 dump.cs 里的 RVA 定位函数

# 3. 修改：
#    - 内存 patch（要用 hook 框架，如 MelonLoader / BepInEx）
#    - 或改 global-metadata.dat（谨慎，容易崩）
```

**推荐路线**：用 `MelonLoader` / `BepInEx` 写 C# mod，hook 目标方法 —— 比硬改 native 稳得多。

## 三、常见目标

| 目标 | 找什么 |
| --- | --- |
| 去内购验证 | `Purchase`、`IAP`、`VerifyReceipt` |
| 解锁付费功能 | `IsPremium`、`HasUnlocked`、`PlayerPrefs` 里的标志位 |
| 改数值 | `gold`、`coin`、`hp`、`damage` 字段或 getter |
| 去广告 | `ShowAd`、`AdManager`、`Interstitial` |
| 去时间限制 | `TrialExpired`、`TimeLeft` |

**PlayerPrefs 是软柿子**：本地存档常明文存在注册表或 `%AppData%`，直接改数值比改代码快。

## 四、交付要求

- 改 dll 的交付：原 dll 备份 + 改后 dll + 改了哪些方法的说明
- il2cpp 的交付：mod 源码（BepInEx 插件形式）比裸 patch 更好维护
- **区分本地校验与服务端校验**：本地能改，服务端账目改不了 —— 别承诺能刷服务器数据