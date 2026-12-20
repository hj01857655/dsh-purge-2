---
name: android-dynamic-frida
description: Frida 动态逆向：环境搭建、Java/Native 层 hook、SSL pinning 与检测绕过、加壳应用脱壳
whenToUse: 静态反编译看不到逻辑（加固）、需要抓运行时参数、或要绕 SSL pinning 抓包时
role: exploit
enabled: true
---

# Frida 动态逆向与脱壳

静态分析卡住时（加固、native 校验、动态加载）走这条路。

## 一、环境搭建（三种，按条件选）

| 条件 | 方案 |
| --- | --- |
| 有 root 真机 | `frida-server` 推到 `/data/local/tmp` 以 root 运行 |
| 无 root | 重打包注入 `frida-gadget`（改 APK，需过签名校验） |
| 模拟器 | 直接 root（`adb root`）+ frida-server |

```bash
# root 真机最常用
adb push frida-server /data/local/tmp/
adb shell "su -c 'chmod 755 /data/local/tmp/frida-server && /data/local/tmp/frida-server &'"
frida-ps -U            # 验证连通
```

**版本必须匹配**：PC 端 `pip install frida-tools` 与设备端 `frida-server` 同版本，否则连不上。

## 二、Java 层 hook

```javascript
// 1. 枚举已加载的类，找目标
Java.perform(() => {
  Java.enumerateLoadedClasses({
    onMatch: (name) => { if (name.includes('vip') || name.includes('Vip')) console.log(name) },
    onComplete: () => {}
  })
})

// 2. hook 方法（改返回值）
Java.perform(() => {
  const Cls = Java.use('com.example.VipManager')
  Cls.isVip.implementation = function () {
    console.log('isVip called, 原返回 false，改为 true')
    return true
  }
})

// 3. 打印参数与返回值
Java.perform(() => {
  const Cls = Java.use('com.example.Net')
  Cls.request.overload('java.lang.String').implementation = function (url) {
    console.log('请求: ' + url)
    const ret = this.request(url)
    console.log('返回: ' + ret)
    return ret
  }
})
```

```bash
# 运行
frida -U -f <PKG> -l hook.js --no-pause

# 或 objection 一行搞定常见场景
objection -g <PKG> explore
# 里面：android root disable / android sslpinning disable
```

## 三、Native 层 hook

```javascript
// hook 导出函数
const addr = Module.findExportByName('libnative.so', 'checkLicense')
Interceptor.attach(addr, {
  onEnter(args) { console.log('参数: ' + args[0].toInt32()) },
  onLeave(retval) { console.log('原返回: ' + retval.toInt32()); retval.replace(1) }
})

// 内存扫描找特征（native 校验常用）
Process.enumerateModules().forEach((m) => {
  if (m.name.includes('native')) console.log(m.name, m.base, m.size)
})
```

**native 函数没导出时**：按偏移 hook —— `m.base.add(0x1234)`，偏移从 IDA 静态分析里拿。

## 四、SSL Pinning 绕过（抓包必过）

按实现方式对症：

| 实现 | 绕过方式 |
| --- | --- |
| `networkSecurityConfig`（Android 7+） | 重打包改 config，或 Magisk 模块 `TrustUserCerts` |
| OkHttp `CertificatePinner` | hook `CertificatePinner.check` 让它直接返回 |
| TrustManager 自定义 | hook `checkServerTrusted` 空实现 |
| native 层校验 | 需找 native 校验函数，hook 或 patch |

```javascript
// 通用 Java 层绕过
Java.perform(() => {
  const X509TM = Java.use('javax.net.ssl.X509TrustManager')
  const SSLContext = Java.use('javax.net.ssl.SSLContext')
  const TrustManager = Java.use('com.android.org.conscrypt.TrustManagerImpl')
  try {
    TrustManager.checkTrustedRecursive.implementation = function () { return Java.use('java.util.ArrayList').$new() }
  } catch (e) {}
  try {
    const Pinner = Java.use('okhttp3.CertificatePinner')
    Pinner.check.overload('java.lang.String', 'java.util.List').implementation = function () { }
  } catch (e) {}
})
```

**抓包前提**：证书装到**系统区**（Android 7+ 用户证书不被信任）。用 Magisk 模块 `AlwaysTrustUserCerts` 或 `Move Certificates`。

```bash
# mitmproxy 起代理，手机设置代理后
mitmproxy -p 8080
# 访问 mitm.it 装证书 → 用模块移到系统区
```

## 五、脱壳（加固应用）

### 5.1 判断是否有壳
```bash
unzip -l app.apk | grep -E 'libjiagu|libshella|libmobisec|libnesec|libDexHelper'
# 有这些 so → 加固；dex 只有一个且很小 → 也是壳
```

### 5.2 通用脱壳：内存 dump
```bash
# 方案 A：frida-dexdump（最省事，针对整体壳）
pip install frida-dexdump
frida-dexdump -U -f <PKG>

# 方案 B：FART / youpk（要刷机，针对函数抽取壳）
# 方案 C：BlackDex（APK 里跑，免 root）
```

### 5.3 dump 后修复
- dump 出来的 dex 常缺 header 或 `odex` 格式 → 用 `dexfixer` 修
- 多 dex 要按顺序合并，找 `classes.dex`、`classes2.dex`…
- 反编译用 jadx 直接开 dump 目录

## 六、常见检测与对抗

| 检测 | 特征 | 绕过 |
| --- | --- | --- |
| Frida 检测 | 扫 `frida` 关键词、27042 端口、`/proc/self/maps` 里的 gadget | 改名 frida-server、改默认端口（`-l 0.0.0.0:1234`）、用 `frida-gadget` 改名 |
| 调试检测 | `Debug.isDebuggerConnected()` | hook 返回 false |
| root 检测 | `su` 路径、`test-keys` | Magisk + Shamiko，或 hook 检测方法 |
| 模拟器检测 | 硬件特征、传感器数量 | 用真机，或 hook 传感器/属性读取 |

## 交付要求

- hook 脚本要可复现：脚本 + 启动命令 + 目标版本号一起交付
- 脱壳产物注明「哪个壳、用的哪个工具、是否完整」
- native 校验的结论要写清：是 hook 掉了，还是只能 patch 二进制