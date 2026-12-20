---
name: apk-reverse
description: APK 逆向全流程：解包反编译、Manifest 与关键逻辑定位、改 smali 重打包、签名校验与 root 检测绕过
whenToUse: 需要分析安卓应用逻辑、去掉限制/广告、绕过校验，或提取接口与密钥时
role: exploit
enabled: true
---

# APK 逆向

## 工具链

| 工具 | 用途 |
| --- | --- |
| **apktool** | 解包/回编译（保留资源与 smali） |
| **jadx** / jadx-gui | Java 层反编译（可读性最好） |
| dex2jar + JD-GUI | dex → jar → Java（jadx 失败时备用） |
| **uber-apk-signer** | 一键签名（省得配 keystore） |
| baksmali / smali | 单独处理 dex ↔ smali |

```bash
apktool d app.apk -o app_dec          # 解包
jadx -d app_java app.apk              # 反编译到 Java
```

## 一、先读 Manifest（十分钟定方向）

```bash
cat app_dec/AndroidManifest.xml | head -80
```

重点看：

| 项 | 意义 |
| --- | --- |
| `android:debuggable="true"` | 可直接 attach 调试 |
| `android:allowBackup="true"` | 可 `adb backup` 拉数据 |
| exported 的 Activity/Service/Receiver | 可外部拉起的入口（越权/绕过登录） |
| `networkSecurityConfig` | 决定证书固定怎么绕 |
| 权限列表 | 判断应用能力边界 |
| 第三方 SDK | 定位统计/加固/推送（加固 SDK 说明有壳） |

## 二、定位关键逻辑

```bash
# 按字符串找（VIP、会员、过期、验证、token）
grep -rn 'isVip\|isPremium\|isPro\|expire\|verify\|activate' app_java/ --include=*.java | head -30

# 搜 URL / 接口
grep -rn 'https\?://' app_java/ --include=*.java | grep -v 'schemas.android\|w3.org' | head -20

# 搜硬编码密钥
grep -rn 'api_key\|secret\|AppSecret\|AES\|DES' app_java/ --include=*.java | head -20
```

**加固判断**：如果 `app_java/` 里只有几个类、类名像 `com.stub.StubApp` 或全是一层壳，说明有加固 → 先交给 `android-dynamic-frida` 脱壳。

## 三、改 smali 重打包（三步）

### 3.1 定位要改的 smali
```bash
# jadx 里看到 Java 代码后，用类名找对应 smali
find app_dec -name 'VipManager*.smali'
```

### 3.2 典型改法

| 目标 | smali 改法 |
| --- | --- |
| 方法直接返回 true | 方法体改成 `const/4 v0, 0x1` + `return v0` |
| 返回固定值 | `const-string v0, "9999"` + `return-object v0` |
| 跳过判断 | 删掉 `if-eqz` / `if-nez` 分支，或改成无条件跳 `goto` |
| 去广告 | 删掉广告 SDK 的初始化调用 |

```smali
.method public isVip()Z
    .registers 2
    const/4 v0, 0x1
    return v0
.end method
```

### 3.3 回编译与签名
```bash
apktool b app_dec -o app_patched.apk
java -jar uber-apk-signer.jar -a app_patched.apk   # 自动 zipalign + 签名
adb install -r app_patched-signed.apk
```

## 四、签名校验绕过（重打包后必遇）

应用会校验自己的签名，改了签名就闪退。三种处理：

**1. 干掉校验方法**（smali 改）
```bash
grep -rn 'getPackageInfo\|GET_SIGNATURES\|signatures' app_dec/smali*/ | head
# 把校验方法改成直接 return true
```

**2. Core Patch**（更省事）
- Xposed/LSPosed 模块 `Core Patch`，或 Magisk 模块 `核心破解`，全局禁用签名校验

**3. 用原签名**（不可能，除非拿到私钥）

## 五、root / 模拟器检测绕过

常见检测点：
```bash
grep -rn 'su\b\|superuser\|test-keys\|ro.debuggable\|isRooted\|RootBeer' app_java/ --include=*.java | head -20
```

处理方式：
- **静态**：把检测方法改成 return false（同签名校验改法）
- **动态**：Frida hook（见 `android-dynamic-frida`）
- **环境**：Magisk + Zygisk + Shamiko 隐藏 root，或直接用真机非 root + Frida gadget

## 六、提取数据

```bash
# 拉应用私有数据（需 root 或 debuggable）
adb shell run-as <PKG> ls -R /data/data/<PKG>/
adb exec-out run-as <PKG> cat /data/data/<PKG>/shared_prefs/config.xml

# 备份数据（allowBackup=true 时）
adb backup -f app.ab <PKG> && abe unpack app.ab
```

## 交付要求

- 交付要说明**改了哪几个方法**、原逻辑是什么、改后行为
- 保留 `app_dec` 原始解包目录，便于复查
- 涉及在线验证的，注明「离线绕过可行 / 需配合服务端」——别声称能绕过服务端校验