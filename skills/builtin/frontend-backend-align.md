---
name: frontend-backend-align
description: 前端面板读不到数据时，按接口契约逐层对齐排查
whenToUse: 面板空白、列表为 0、按钮无响应但后端看起来正常时
---

## 排查顺序（从下往上）

```
1. 后端进程在不在 → 2. 路由注册了吗 → 3. 请求发对了吗 → 4. 响应结构对得上吗 → 5. 渲染用对字段了吗
```

## 1. 路由注册

升级宿主后路由 API 可能改名（例如 `connection.fetch.register` → `webServer.register`），旧写法**静默失效**，所有接口 404。

验证：直接请求一次接口，看是 404 还是 500——404 就是没注册上。

## 2. 同一个 path 只能注册一条路由

GET 与 POST 必须合并进一个 handler 内按 `req.method` 分流，否则重复注册会报错甚至让整个插件激活失败。

## 3. 注册必须幂等

插件激活可能跑多次。注册前先查表：
```js
if (!webServer.exact.has(path)) webServer.register(route)
```

## 4. 数据源对不上是最常见的「空」

面板读 A 目录，数据在 B 目录 —— 例如技能面板读 `$DSH_HOME/skills`，而包内技能在 `skills/redteam`。

**先确认两端指向同一处**，再怀疑渲染逻辑。

## 5. 异常被吞掉

`ctx.inject([...], cb)` 里的异常可能不打印。关键注册路径要主动上报一行日志，否则只能靠 dump 实例属性排查。