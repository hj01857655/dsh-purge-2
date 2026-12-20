---
name: miniprogram-reverse
description: 小程序与前端 JS 逆向：wxapkg 解包反编译、混淆还原、接口与密钥提取、抓包签名分析
whenToUse: 目标是微信/支付宝小程序、Electron 应用或打包过的前端 JS，需要还原逻辑或提取接口时
role: exploit
enabled: true
---

# 小程序与 JS 逆向

## 一、拿到包

### 1.1 微信小程序（PC 端缓存）

```bash
# Windows 路径（旧版）
%USERPROFILE%\Documents\WeChat Files\Applet\<AppID>\<版本号>\__APP__.wxapkg

# 新版（微信 4.x）在 AppData 下，路径带随机目录，按修改时间找最新的
dir /s /b %APPDATA%\Tencent\xwechat\*__APP__.wxapkg
```

**技巧**：先在小程序里点几下（触发分包加载），再找文件——能拿到分包。

### 1.2 手机端
```bash
# root 设备：直接从应用数据目录拖
adb shell "su -c 'find /data/data/com.tencent.mm -name \"*.wxapkg\"'"
adb pull <path>
```

### 1.3 解密（新版加密过）
```bash
# 微信 PC 端部分版本加密，PC 内存里能拿到 key
# 工具：wxapkg 解密脚本（按版本找），或用原版 PC 微信 + 老版本触发
```

## 二、解包与反编译

```bash
# wxappUnpacker（经典工具）
node wuWxapkg.js __APP__.wxapkg
# 输出：app-service.js（逻辑）、app-config.json、页面 wxml/wxss
```

| 产物 | 内容 |
| --- | --- |
| `app-service.js` | **全部业务逻辑**（核心，体积可能几 MB） |
| `app-config.json` | 路由、页面路径、权限 |
| `pages/**/*.wxml` | 结构（类似 HTML） |
| `pages/**/*.js` | 分包里的独立逻辑 |

## 三、读 app-service.js（关键）

小程序代码通常被 webpack 打包过，先格式化：

```bash
npx js-beautify app-service.js -o app-pretty.js
# 或用 prettier
npx prettier --write app-service.js
```

然后按目标搜：

```bash
# 接口地址
grep -oE 'https?://[a-zA-Z0-9./?=_&%-]+' app-pretty.js | sort -u

# 密钥与签名
grep -n 'appKey\|appSecret\|sign\|signature\|AES\|MD5\|encrypt' app-pretty.js | head -30

# 关键业务（会员/订单/权限）
grep -n 'isVip\|isMember\|hasAuth\|role\|token' app-pretty.js | head -30
```

## 四、混淆还原

| 混淆类型 | 特征 | 处理 |
| --- | --- | --- |
| 变量名压缩 | `a`、`b`、`e`、`t` | js-beautify 后按上下文推断；或用 `deobfuscator` |
| 字符串数组 | 大量 `_0x1234('0x1')` 调用 | **字符串数组还原**（obfuscator.io 的标准模式） |
| 控制流平坦化 | `switch` + 状态机 | `deobfuscator` 或 `synchrony` |
| 自防护 | `debugger` 死循环、`Function.toString` 检测 | 用 devtools 的 Deactivate breakpoints，或 hook `Function.prototype.toString` |

```bash
# obfuscator.io 通用还原
npx deobfuscator app-pretty.js app-clean.js
```

## 五、抓包与签名

小程序走 HTTPS，要么装证书，要么找签名算法自己算。

```bash
# 1. 手机装 mitmproxy 证书（系统区）
# 2. 小程序可能有 pinning → 见 android-dynamic-frida
# 3. 抓到请求后，看有没有 sign/timestamp 字段
```

**签名算法通常就在 app-service.js 里**：
```javascript
// 典型：参数排序 + 密钥 + MD5
function getSign(params, key) {
  const str = Object.keys(params).sort().map(k => k + '=' + params[k]).join('&') + '&key=' + key
  return md5(str).toUpperCase()
}
```
找到后就能自己构造请求（越权测试、批量操作都靠这个）。

## 六、其他前端目标

| 目标 | 方法 |
| --- | --- |
| Electron 应用 | `resources/app.asar` → `npx asar extract` |
| 打包的 SPA | devtools Sources 里看 sourcemap，或 `webpack://` 面板 |
| 混淆的 H5 | 同上，先找 `.map` 文件 |
| Vite/ESBuild 产物 | 代码基本可读，直接格式化 |

## 七、交付要求

- 接口清单要写清：用途、是否需要登录、签名算法（能自己构造请求的完整链路）
- 混淆还原后的代码保留原文件对照，标注哪些是推断的
- **别只给 URL 就说完事**：能否重放请求才是判据