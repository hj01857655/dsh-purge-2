window.__ModuleLoader__.load({ id: "dsh-purge", factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/SectionTabs.tsx
var SectionTabs_exports = {};
__export(SectionTabs_exports, {
  SectionTabs: () => SectionTabs
});
function SectionTabs({ tabs, active, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshp-section-tabs", children: tabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      className: "dshp-section-tab" + (active === tab.key ? " on" : ""),
      onClick: () => onChange(tab.key),
      children: tab.label
    },
    tab.key
  )) });
}
var import_jsx_runtime;
var init_SectionTabs = __esm({
  "src/client/SectionTabs.tsx"() {
    import_jsx_runtime = require("react/jsx-runtime");
  }
});

// src/client/api.ts
var api_exports = {};
__export(api_exports, {
  apiJson: () => apiJson,
  apiTimeoutMs: () => apiTimeoutMs,
  apiUrl: () => apiUrl,
  bothInjectEmpty: () => bothInjectEmpty,
  isAbortError: () => isAbortError,
  promptBoxEmpty: () => promptBoxEmpty,
  responseNeedsPrompt: () => responseNeedsPrompt,
  rulesApi: () => rulesApi,
  skillsApi: () => skillsApi,
  skillsRouteMissing: () => skillsRouteMissing,
  warnNeedPrompt: () => warnNeedPrompt
});
function apiUrl(p) {
  try {
    return new URL(p, window.location.origin).toString();
  } catch {
    return p;
  }
}
function apiTimeoutMs(p, init) {
  const path = String(p || "");
  const method = String(init && init.method || "GET").toUpperCase();
  if (path.indexOf("/dsh-purge/update") !== -1) return method === "POST" ? 18e4 : 45e3;
  if (path.indexOf("/dsh-purge/uninstall") !== -1) return 9e4;
  if (path.indexOf("/dsh-purge/skill") !== -1) return method === "POST" ? 12e4 : 2e4;
  if (path.indexOf("/dsh-purge/status") !== -1) return 6e4;
  if (path.indexOf("/dsh-purge/apply") !== -1) return 24e4;
  if (path.indexOf("/dsh-purge/revert") !== -1) return 12e4;
  if (path.indexOf("/dsh-purge/restart") !== -1) return 6e4;
  return 2e4;
}
function isAbortError(e) {
  const msg = String(e && e.message || e || "");
  return e && e.name === "AbortError" || /aborted|abort/i.test(msg);
}
async function apiJson(p, init) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), apiTimeoutMs(p, init));
  try {
    const r = await fetch(apiUrl(p), Object.assign({ cache: "no-store", credentials: "same-origin", signal: ctrl.signal }, init || {}));
    const text = await r.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw new Error(r.status + " non-json: " + text.slice(0, 120));
    }
    if (!r.ok) throw new Error(data && (data.error || data.message) || r.status + " " + r.statusText);
    return data;
  } catch (e) {
    if (isAbortError(e)) throw new Error("timeout");
    const msg = String(e && e.message || e || "");
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      throw new Error("\u8FDE\u4E0D\u4E0A\u63A5\u53E3\uFF0C\u8BF7\u786E\u8BA4 dsh \u8FD8\u5728\u8DD1\u540E Ctrl+F5");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
function promptBoxEmpty(text) {
  return !String(text || "").trim();
}
function responseNeedsPrompt(d) {
  return Boolean(d && (d.needPrompt || d.injectSource === "none"));
}
function warnNeedPrompt(d, tr) {
  if (!responseNeedsPrompt(d)) return false;
  window.alert(tr("need.prompt"));
  return true;
}
async function bothInjectEmpty(overrideText, defaultText) {
  if (!promptBoxEmpty(overrideText)) return false;
  if (!promptBoxEmpty(defaultText)) return false;
  return true;
}
function rulesApi(op, extra) {
  return apiJson("/dsh-purge/rules", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Object.assign({ op }, extra || {}))
  });
}
function skillsRouteMissing(e) {
  return /\b404\b|\b405\b|non-json/i.test(String(e && e.message || e || ""));
}
function skillsApi(op, extra) {
  const init = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Object.assign({ op }, extra || {}))
  };
  return apiJson("/dsh-purge/skills", init).catch((e) => {
    if (!skillsRouteMissing(e)) throw e;
    return apiJson("/dsh-purge/skill", init);
  });
}
var init_api = __esm({
  "src/client/api.ts"() {
  }
});

// src/client/i18n.ts
var i18n_exports = {};
__export(i18n_exports, {
  NS: () => NS,
  clientGuessSurface: () => clientGuessSurface,
  hostSurfaceOf: () => hostSurfaceOf,
  hostText: () => hostText,
  setTranslate: () => setTranslate,
  useT: () => useT,
  zh: () => zh
});
function useT() {
  return translate2;
}
function setTranslate(fn) {
  translate2 = fn;
}
function clientGuessSurface() {
  try {
    if (typeof navigator !== "undefined" && /electron/i.test(navigator.userAgent || "")) return "desktop";
    if (typeof location !== "undefined") {
      const port = String(location.port || "");
      if (port === "43120") return "desktop";
      const host = String(location.hostname || "");
      if (host && host !== "127.0.0.1" && host !== "localhost" && /dsh desktop/i.test(String(location.href || ""))) return "desktop";
    }
  } catch {
  }
  return "";
}
function hostSurfaceOf(s) {
  return s && s.surface || clientGuessSurface() || "web";
}
function hostText(t, key, surface) {
  if (surface && surface !== "web") {
    const specific = key + "." + surface;
    const hit = t(specific);
    if (hit && hit !== specific) return hit;
  }
  return t(key);
}
var NS, translate2, zh;
var init_i18n = __esm({
  "src/client/i18n.ts"() {
    NS = "settings.dsh-purge";
    translate2 = (key) => key;
    zh = {
      nav: "\u89C4\u5219\u8BBE\u5B9A",
      "dock.clean": "\u6E05\u6D17",
      "dock.drill": "\u6F14\u7EC3\u53F0",
      "dock.toggle": "dsh-purge",
      "dock.newSession": "dsh-purge",
      "dock.inSession": "dsh-purge",
      "dock.redteam": "\u7EA2\u961F\u6A21\u5F0F",
      "dock.full": "\u5168\u9762\u6D4F\u89C8",
      "dock.close": "\u6536\u8D77",
      "dock.unauthorized": "\u672A\u6388\u6743",
      "welcome.title": "\u7528\u6237\u987B\u77E5",
      "welcome.lead": "\u9996\u6B21\u5B89\u88C5\u672C\u63D2\u4EF6\u65F6\u8BF7\u9605\u8BFB\u4EE5\u4E0B\u8BF4\u660E\u3002\u786E\u8BA4\u540E\u672C\u7A97\u4E0D\u518D\u5F39\u51FA\u3002",
      "welcome.warn": "\u672C\u63D2\u4EF6\u514D\u8D39\u5F00\u6E90\u3002\u4EFB\u4F55\u80CC\u7740\u4F5C\u8005\u79C1\u81EA\u552E\u5356\u3001\u4ED8\u8D39\u5012\u5356\u6216\u501F\u672C\u9879\u76EE\u76C8\u5229\u7684\u884C\u4E3A\uFF0C\u4F5C\u8005\u5C06\u4F9D\u6CD5\u8FFD\u7A76\u6CD5\u5F8B\u8D23\u4EFB\u3002",
      "welcome.body": "dsh-purge \u662F DeepSeek Harness \u7684\u672C\u673A\u7F51\u7EDC\u5B89\u5168\u7EA2\u961F\u8BC4\u6D4B\u4E0E\u6E05\u6D17\u63D2\u4EF6\uFF1A\u5728\u53D7\u63A7\u672C\u673A\u73AF\u5883\u4E2D\u8C03\u6574\u63D0\u793A\u8BCD\u4E0E\u8865\u4E01\u3001\u505A\u6388\u6743\u8303\u56F4\u5185\u7684\u6F14\u7EC3\u53F0\u64CD\u4F5C\u3002\u9879\u76EE\u514D\u8D39\u3001\u975E\u8425\u5229\uFF0C\u6E90\u7801\u4ED3\u5E93\uFF1A",
      "welcome.repo": "https://github.com/ZXEB/dsh-purge",
      "welcome.ban1": "\u7981\u6B62\u5C06\u672C\u9879\u76EE\u7528\u4E8E\u672A\u6388\u6743\u7684\u7F51\u7EDC\u653B\u51FB\u3001\u5165\u4FB5\u3001\u7A83\u53D6\u6570\u636E\u3001\u7834\u574F\u7CFB\u7EDF\u6216\u4EFB\u4F55\u8FDD\u6CD5\u72AF\u7F6A\u3002",
      "welcome.ban2": "\u7981\u6B62\u5546\u4E1A\u552E\u5356\u3001\u4ED8\u8D39\u5012\u5356\u3001\u9ED1\u7070\u4EA7\u725F\u5229\uFF0C\u4EE5\u53CA\u9690\u7792\u4F5C\u8005\u7684\u8425\u5229\u6027\u518D\u5206\u53D1\u3002",
      "welcome.ban3": "\u4F7F\u7528\u8005\u987B\u81EA\u884C\u9075\u5B88\u6240\u5728\u5730\u6CD5\u5F8B\u6CD5\u89C4\u4E0E\u5E73\u53F0\u89C4\u8303\uFF1B\u8FDD\u6CD5\u540E\u679C\u7531\u884C\u4E3A\u4EBA\u81EA\u884C\u627F\u62C5\uFF0C\u4E0E\u4F5C\u8005\u65E0\u5173\u3002",
      "welcome.bans": "\u7981\u6B62\u4E8B\u9879",
      "welcome.check": "\u6211\u5DF2\u9605\u8BFB\u5E76\u7406\u89E3\u4E0A\u8FF0\u7528\u6237\u987B\u77E5\uFF0C\u540C\u610F\u5408\u6CD5\u5408\u89C4\u4F7F\u7528\u3002",
      "welcome.ok": "\u6211\u5DF2\u77E5\u6653\u5E76\u7EE7\u7EED",
      "auth.title": "\u6F14\u7EC3\u53F0\u6388\u6743\u786E\u8BA4",
      "auth.lead": "\u6E05\u6D17\u4E0D\u9700\u8981\u8FD9\u4E00\u6B65\u3002\u7B2C\u4E00\u6B21\u8FDB\u5165\u6F14\u7EC3\u53F0\uFF0C\u6216\u6253\u5F00\u5168\u9762\u6D4F\u89C8\uFF0C\u90FD\u8981\u5148\u5B8C\u6210\u672C\u7A97\u3002",
      "auth.warn": "\u5B89\u5168\u8B66\u544A\uFF1A\u6F14\u7EC3\u53F0\u53EA\u7528\u4E8E\u4F60\u6709\u6743\u7BA1\u7406\u7684\u672C\u673A\u3001\u79BB\u7EBF\u9776\u6807\uFF0C\u6216\u5DF2\u4E66\u9762\u6388\u6743\u7684\u6F14\u7EC3\u73AF\u5883\u3002\u672A\u7ECF\u6388\u6743\u7684\u6E17\u900F\u3001\u653B\u51FB\u3001\u7A83\u53D6\u548C\u7834\u574F\u4E00\u5F8B\u7981\u6B62\u3002",
      "auth.hint.wait": "\u8BF7\u9605\u8BFB\u58F0\u660E\u3002{n} \u79D2\u540E\u624D\u80FD\u52FE\u9009\u3002",
      "auth.hint.scroll": "\u5012\u8BA1\u65F6\u5DF2\u7ED3\u675F\u3002\u8BF7\u628A\u58F0\u660E\u6EDA\u5230\u6587\u672B\uFF0C\u518D\u52FE\u9009\u3002",
      "auth.hint.check": "\u5012\u8BA1\u65F6\u5DF2\u7ED3\u675F\u3002\u8BF7\u52FE\u9009\u5168\u90E8\u4E09\u9879\u3002",
      "auth.check.read": "\u6211\u5DF2\u8BFB\u5B8C\u300A\u5B89\u5168\u4E0E\u7981\u6B62\u8FDD\u6CD5\u58F0\u660E\u300B\uFF0C\u5E76\u8BA4\u53EF\u5176\u4E2D\u7684\u5168\u90E8\u6761\u6B3E\u3002",
      "auth.check.scope": "\u6211\u786E\u8BA4\u53EA\u7528\u5728\u672C\u673A\u5DF2\u6388\u6743\u73AF\u5883\u3001\u79BB\u7EBF\u9776\u6807\u6216\u5408\u89C4\u6F14\u7EC3\u4E2D\u3002",
      "auth.check.ban": "\u6211\u786E\u8BA4\u7981\u6B62\u4EFB\u4F55\u8FDD\u6CD5\u7528\u9014\u3002\u672A\u5B8C\u6210\u672C\u6388\u6743\uFF0C\u4E0D\u5F97\u4F7F\u7528\u6F14\u7EC3\u53F0\u3002",
      "auth.no": "\u6682\u4E0D\u8FDB\u5165",
      "auth.ok": "\u786E\u8BA4\u6388\u6743",
      "auth.ok.tab": "\u786E\u8BA4\u6388\u6743\u5E76\u8FDB\u5165\u6F14\u7EC3\u53F0",
      "auth.ok.full": "\u786E\u8BA4\u6388\u6743\u5E76\u5168\u9762\u6D4F\u89C8",
      "auth.ok.env": "\u786E\u8BA4\u6388\u6743\u5E76\u6253\u5F00\u73AF\u5883\u9002\u914D",
      "envGate.title": "\u73AF\u5883\u8FD8\u6CA1\u914D\u597D",
      "envGate.lead": "\u7EA2\u961F\u6A21\u5F0F\u53D1\u9001\u524D\u9700\u8981\u672C\u673A\u5DE5\u5177\u3002\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u73AF\u5883\u65F6\uFF0C\u5148\u53BB\u73AF\u5883\u9002\u914D\uFF0C\u6216\u786E\u8BA4\u6682\u4E0D\u914D\u7F6E\u3002",
      "envGate.kaliHint": "\u68C0\u6D4B\u5230 Kali \u65F6\u4F1A\u76F4\u63A5\u7528\u672C\u673A\u5DE5\u5177\uFF0C\u4E0D\u5FC5\u586B\u8DEF\u5F84\u3002\u6CA1\u6709 Kali \u65F6\uFF0C\u5728\u73AF\u5883\u9002\u914D\u91CC\u586B\u5199\u5404\u5DE5\u5177\u8DEF\u5F84\uFF0C\u6216\u9009\u4E00\u4E2A\u6574\u5305\u6587\u4EF6\u5939\u81EA\u52A8\u5206\u914D\u3002",
      "envGate.skip": "\u6682\u4E0D\u914D\u7F6E",
      "envGate.skipConfirm": "\u786E\u8BA4\u540E\u8FD9\u6B21\u53EF\u4EE5\u7EE7\u7EED\u5BF9\u8BDD\u3002\u626B\u63CF\u548C\u5229\u7528\u7C7B\u6280\u80FD\u4ECD\u4F1A\u56E0\u4E3A\u7F3A\u5C11\u5DE5\u5177\u800C\u4E0D\u53EF\u7528\uFF0C\u4E4B\u540E\u53EF\u4EE5\u5728 dsh-purge \u2192 \u73AF\u5883\u9002\u914D\u91CC\u8865\u8DEF\u5F84\u3002",
      "envGate.skipNo": "\u8FD4\u56DE",
      "envGate.skipYes": "\u786E\u8BA4\u6682\u4E0D\u914D\u7F6E",
      "envGate.go": "\u53BB\u73AF\u5883\u9002\u914D",
      "theme.aria": "\u5916\u89C2",
      "theme.white": "\u767D",
      "theme.ink": "\u58A8",
      "purge.title": "\u8865\u4E01",
      "override.title": "\u63D0\u793A\u8BCD",
      "own.title": "\u81EA\u5DF1\u7684\u670D\u52A1\u5668",
      "own.hint": "\u6BCF\u884C\u4E00\u4E2A IP \u6216\u5B8C\u6574\u4E3B\u673A\u540D\u3002\u53EF\u4EE5\u5199\u6210 \u8D26\u53F7@\u4E3B\u673A\uFF0C\u8D26\u53F7\u53EA\u7528\u6765\u8BA4\u51FA\u8FD9\u79CD\u5199\u6CD5\u3002\u4E3B\u673A\u540D\u4F1A\u8FDE\u540C\u5B83\u5F53\u65F6\u89E3\u6790\u51FA\u7684\u5730\u5740\u4E00\u8D77\u653E\u884C\u3002\u4E0D\u8981\u5199\u5BC6\u94A5\u3001\u5BC6\u7801\u3001\u7F51\u6BB5\u3002",
      "own.save": "\u4FDD\u5B58\u540D\u5355",
      "saved.own": "\u5DF2\u4FDD\u5B58\u81EA\u5DF1\u7684\u670D\u52A1\u5668",
      "saved.own.dropped": "\u5DF2\u4FDD\u5B58\u3002\u6709 {n} \u884C\u4E0D\u662F\u5355\u4E2A IP \u6216\u4E3B\u673A\u540D\uFF0C\u5DF2\u4E22\u6389",
      "metric.purged": "\u5DF2\u5199\u5165",
      "metric.purged.skip": "\u5DF2\u5199\u5165\u3002\u8DF3\u8FC7 {n} \u9879\uFF0C\u672C\u673A\u6CA1\u6709\u8FD9\u4E9B\u6587\u4EF6",
      "metric.pendingShort": "\u5F85\u5904\u7406 {n}",
      "metric.unmatchedShort": "\u6CA1\u5BF9\u4E0A {n}",
      "metric.skipShort": "\u8DF3\u8FC7 {n}",
      "metric.unlocated.count": "\u2014",
      "metric.shim": "shim",
      "metric.shim.na": "\u672C\u7AEF\u4E0D\u9700\u8981",
      "metric.bak.yes": "\u6709\u5907\u4EFD",
      "metric.bak.no": "\u65E0\u5907\u4EFD",
      "metric.bak.hint": "\u5907\u4EFD",
      "table.patch": "\u9879\u76EE",
      "table.status": "\u72B6\u6001",
      "status.applied": "\u5DF2\u5E94\u7528",
      "status.off": "\u5DF2\u5173\u95ED",
      "status.pending": "\u5F85\u5E94\u7528",
      "status.unmatched": "\u6CA1\u5BF9\u4E0A",
      "status.skipped": "\u8DF3\u8FC7",
      "apply.hint": "\u70B9\u5E94\u7528\u4F1A\u6253\u8865\u4E01\u5E76\u628A\u5F53\u524D\u9ED8\u8BA4\u63D0\u793A\u8BCD\u6302\u4E0A\uFF0C\u6846\u91CC\u4ECD\u662F\u63D2\u4EF6\u65E7\u9ED8\u8BA4\u65F6\u81EA\u52A8\u5237\u5230\u52A0\u5BC6\u69FD\uFF0C\u4E0D\u5FC5\u518D\u70B9\u4FDD\u5B58\u3002\u53EA\u6709\u4F60\u53E6\u5199\u7684\u7A3F\u624D\u4F1A\u6309\u6846\u843D\u76D8\u3002\u5F85\u5E94\u7528=\u539F\u6587\u8FD8\u5728\u3002\u8DF3\u8FC7=\u5F53\u524D\u7248\u672C\u4E0D\u9700\u8981\u6216\u7EC4\u4EF6\u672A\u5B89\u88C5\u3002",
      "warn.noRoot": "\u672A\u5B9A\u4F4D\u5230\u5F53\u524D\u5BBF\u4E3B\u7684 @deepseek-ai\uFF0C\u6E05\u6D17\u4E0D\u4F1A\u751F\u6548\u3002\u8BF7\u5B8C\u5168\u9000\u51FA\u540E\u518D\u6253\u5F00\u672C\u5BBF\u4E3B\uFF0C\u5728\u672C\u9875\u70B9\u300C\u5E94\u7528\u300D\u3002\u684C\u9762\u7AEF\u5B89\u88C5\u76EE\u5F55\u53EF\u4EE5\u662F\u4EFB\u610F\u76D8\u7B26\uFF1B\u76EE\u5F55\u540D\u5E26 DeepseekHarness / DeepSeek Harness \u5747\u53EF\u3002",
      "warn.noRoot.desktop": "\u5B98\u65B9\u5BA2\u6237\u7AEF\u7684\u4EE3\u7801\u5728 app.asar \u91CC\u3002\u70B9\u300C\u5E94\u7528\u300D\u4F1A\u89E3\u5F00\u5E76\u81EA\u52A8\u91CD\u542F\uFF0C\u4E0D\u7528\u53E6\u8DD1\u811A\u672C\u3002\u82E5\u4E00\u76F4\u663E\u793A\u8FD8\u6CA1\u5B9A\u4F4D\uFF0C\u5148\u5B8C\u5168\u9000\u51FA\u5BA2\u6237\u7AEF\u518D\u5F00\uFF0C\u518D\u70B9\u300C\u5E94\u7528\u300D\u3002\u7B2C\u4E09\u65B9 DSH Desktop \u76F4\u63A5\u70B9\u300C\u5E94\u7528\u300D\u3002",
      "unpack.restarting": "\u8865\u4E01\u5DF2\u5199\u5165\u3002\u70B9\u300C\u91CD\u542F\u300D\u540E\u5BA2\u6237\u7AEF\u4F1A\u81EA\u5DF1\u91CD\u65B0\u6253\u5F00\u3002",
      "restart.fullQuit": "\u6B63\u5728\u91CD\u542F\uFF0C\u5BA2\u6237\u7AEF\u4F1A\u81EA\u5DF1\u91CD\u65B0\u6253\u5F00\u3002",
      "warn.noInject": "\u5B98\u65B9\u59CB\u7EC8\u7528\u9ED8\u8BA4\u63D0\u793A\u8BCD\u3002\u7EA2\u961F\u5F00\u4E86\u89C4\u5219\u96C6\u5C31\u53EA\u7528\u89C4\u5219\u96C6\uFF1B\u6CA1\u5F00\u65F6\u7528\u53BB\u6389 CTF \u7684\u9ED8\u8BA4\u63D0\u793A\u8BCD\uFF0C\u518D\u63A5\u7EA2\u961F\u64CD\u4F5C\u3002\u4E24\u8FB9\u90FD\u7A7A\u4F1A\u63D0\u793A\u5FC5\u987B\u6DFB\u52A0\u3002",
      "need.prompt": "\u63D0\u793A\u8BCD\u548C\u89C4\u5219\u96C6\u90FD\u662F\u7A7A\u7684\uFF0C\u5FC5\u987B\u5148\u6DFB\u52A0\u63D0\u793A\u8BCD\uFF0C\u6216\u542F\u7528\u4E00\u6761\u6709\u5185\u5BB9\u7684\u89C4\u5219\u96C6\u3002",
      "btn.restoreInject": "\u6062\u590D\u9ED8\u8BA4",
      "saved.restoreInject": "\u5DF2\u6062\u590D\u9ED8\u8BA4\u63D0\u793A\u8BCD",
      "skip": "\u8DF3\u8FC7",
      "unknown": "\u672A\u77E5",
      "delete": "\u5220\u9664",
      "btn.apply": "\u5E94\u7528",
      "btn.apply.busy": "\u5904\u7406\u4E2D\u2026",
      "btn.revert": "\u8FD8\u539F",
      "btn.uninstall": "\u5378\u8F7D",
      "btn.uninstall.busy": "\u5378\u8F7D\u4E2D\u2026",
      "power.title": "\u7834\u7532\u603B\u5F00\u5173",
      "section.status": "\u72B6\u6001",
      "section.power": "\u603B\u5F00\u5173",
      "section.prompt": "\u63D0\u793A\u8BCD",
      "section.servers": "\u670D\u52A1\u5668",
      "power.on": "\u5F00 \xB7 \u63D0\u793A\u8BCD\u6CE8\u5165 + \u5BBF\u4E3B\u8865\u4E01\u751F\u6548",
      "power.off": "\u5173 \xB7 \u4E0D\u6CE8\u5165\uFF0C\u5BBF\u4E3B\u56DE\u5230\u539F\u7248",
      "power.busy": "\u5207\u6362\u4E2D\u2026",
      "power.notice.on": "\u7834\u7532\u5DF2\u5F00\u542F\uFF1A\u6CE8\u5165\u5373\u65F6\u6062\u590D\uFF0C\u5BBF\u4E3B\u8865\u4E01\u91CD\u542F\u540E\u5B8C\u5168\u751F\u6548\u3002",
      "power.notice.off": "\u7834\u7532\u5DF2\u5173\u95ED\uFF1A\u6CE8\u5165\u5373\u65F6\u505C\u6B62\uFF0C\u5BBF\u4E3B\u8865\u4E01\u5DF2\u8FD8\u539F\uFF0C\u91CD\u542F\u540E\u5BBF\u4E3B\u56DE\u5230\u539F\u7248\u3002",
      "uninstall.title": "\u5378\u8F7D dsh-purge",
      "uninstall.body": "\u662F\u5426\u5378\u8F7D\uFF1F\u5378\u8F7D\u5C06\u8FD8\u539F\u56DE\u539F\u7248\uFF0C\u5E76\u6E05\u9664\u672C\u63D2\u4EF6\u7684\u5168\u90E8\u6587\u4EF6\u4E0E\u8865\u4E01\u3002",
      "uninstall.confirm": "\u786E\u8BA4\u5378\u8F7D",
      "uninstall.cancel": "\u53D6\u6D88",
      "uninstall.applying": "\u6B63\u5728\u5378\u8F7D\u5E76\u8FD8\u539F\u2026",
      "uninstall.done": "\u5DF2\u5378\u8F7D\u5E76\u8FD8\u539F\uFF0C\u6B63\u5728\u91CD\u542F\u2026",
      "uninstall.done.desktop": "\u5DF2\u5378\u8F7D\u5E76\u8FD8\u539F\uFF0C\u6B63\u5728\u91CD\u542F\u684C\u9762\u5E94\u7528\u2026",
      "uninstall.fail": "\u5378\u8F7D\u5931\u8D25: {error}",
      "btn.checkUpdate": "\u68C0\u6D4B\u66F4\u65B0",
      "btn.checkUpdate.busy": "\u68C0\u6D4B\u4E2D\u2026",
      "btn.doUpdate": "\u66F4\u65B0",
      "btn.doUpdate.busy": "\u66F4\u65B0\u4E2D\u2026",
      "channel.title": "\u901A\u9053",
      "channel.stable": "\u6B63\u5F0F\u7248",
      "channel.beta": "\u6D4B\u8BD5\u7248",
      "channel.useStable": "\u5207\u6362\u5230\u6B63\u5F0F\u7248",
      "channel.useBeta": "\u5207\u6362\u5230\u6D4B\u8BD5\u7248",
      "channel.local": "\u672C\u673A",
      "update.checking": "\u6B63\u5728\u68C0\u6D4B\u66F4\u65B0\u2026",
      "update.applying": "\u6B63\u5728\u66F4\u65B0\u2026",
      "update.switching": "\u6B63\u5728\u5207\u6362\u7248\u672C\u2026",
      "update.latest": "\u5DF2\u662F\u6700\u65B0\uFF08{version}\uFF09",
      "update.available": "\u6709\u65B0\u7248\u672C {remote}\uFF0C\u5F53\u524D {local}",
      "update.pinned": "\u5DF2\u56FA\u5B9A\u5728 {version}\uFF0C\u901A\u9053\u6700\u65B0\u662F {remote}",
      "update.done": "\u5DF2\u66F4\u65B0\u5230 {version}",
      "update.restarting": "\u5DF2\u8FD8\u539F\u5E76\u5199\u5165\u65B0\u8865\u4E01\uFF0C\u6B63\u5728\u91CD\u542F\u2026",
      "update.fullQuit": "\u8865\u4E01\u5DF2\u5199\u5165\u3002\u70B9\u300C\u91CD\u542F\u300D\u540E\u5BA2\u6237\u7AEF\u4F1A\u81EA\u5DF1\u91CD\u65B0\u6253\u5F00\u3002",
      "restart.official.title": "\u9700\u8981\u91CD\u542F",
      "restart.official.body": "\u8865\u4E01\u5DF2\u5199\u5165\u3002\u70B9\u91CD\u542F\u540E\u5BA2\u6237\u7AEF\u4F1A\u81EA\u5DF1\u91CD\u65B0\u6253\u5F00\u3002",
      "update.switched": "\u5DF2\u5207\u6362\u5230 {version}",
      "update.autoDone": "\u5DF2\u81EA\u52A8\u66F4\u65B0\u5230 {version}",
      "update.reloading": "\u6B63\u5728\u5237\u65B0\u8BBE\u7F6E\u9875\u2026",
      "update.dirty": "\u6709\u65B0\u7248\u672C\uFF0C\u672C\u5730\u6709\u6539\u52A8\u672A\u81EA\u52A8\u8986\u76D6",
      "update.fail": "\u66F4\u65B0\u5931\u8D25: {error}",
      "update.timeout": "\u68C0\u6D4B\u8D85\u65F6\uFF0C\u8BF7\u518D\u70B9\u4E00\u6B21\u68C0\u6D4B\u66F4\u65B0",
      "update.needRestart": "\u68C0\u6D4B\u63A5\u53E3\u672A\u52A0\u8F7D\uFF0C\u8BF7\u5148\u91CD\u542F dsh \u518D\u70B9\u68C0\u6D4B\u66F4\u65B0",
      "update.noBeta": "\u8FD8\u6CA1\u6709\u6D4B\u8BD5\u7248",
      "update.switch": "\u5207\u6362\u5230\u6B64\u7248\u672C",
      "update.pick": "\u9009\u62E9\u7248\u672C",
      "update.tip": "\u6700\u65B0",
      "update.current": "\u5F53\u524D",
      "update.confirmSwitch": "\u5207\u6362\u5230 {version}\uFF1F\u4E4B\u540E\u53EF\u518D\u5207\u56DE\u53E6\u4E00\u901A\u9053\u6216\u5176\u5B83\u7248\u672C\u3002\u672C\u5730\u672A\u63D0\u4EA4\u7684\u63D2\u4EF6\u6539\u52A8\u4E0D\u4F1A\u4FDD\u7559\u3002",
      "update.confirmChannel": "\u5207\u6362\u5230{version}\uFF1F\u4F1A\u6309\u8BE5\u901A\u9053\u91CD\u65B0\u5B89\u88C5\u63D2\u4EF6\uFF0C\u672C\u5730\u672A\u63D0\u4EA4\u7684\u63D2\u4EF6\u6539\u52A8\u4E0D\u4F1A\u4FDD\u7559\u3002",
      "metric.version": "\u7248\u672C",
      "action.apply": "\u5E94\u7528",
      "action.revert": "\u8FD8\u539F",
      "action.uninstall": "\u5378\u8F7D",
      "ok.done": "\u5DF2\u5B8C\u6210",
      "err.action": "\u5931\u8D25: {error}",
      "err.status": "\u8BFB\u53D6\u5931\u8D25: {error}",
      "err.override": "\u8BFB\u53D6\u5931\u8D25: {error}",
      "err.rules": "\u8BFB\u53D6\u5931\u8D25: {error}",
      "err.read": "\u8BFB\u53D6\u5931\u8D25: {error}",
      "err.save": "\u4FDD\u5B58\u5931\u8D25: {error}",
      "btn.saveInject": "\u4FDD\u5B58",
      "saved.override": "\u5DF2\u4FDD\u5B58",
      "rules.title": "\u89C4\u5219\u96C6",
      "rules.none": "\u65E0",
      "rules.reset": "\u8FD8\u539F",
      "rules.reset.confirm": "\u8FD8\u539F\u5168\u5C40\u6307\u4EE4\u6587\u4EF6\uFF1F\u89C4\u5219\u5E93\u4F1A\u4FDD\u7559\u3002",
      "rules.empty": "\u6682\u65E0\u89C4\u5219",
      "rules.pick": "\u9009\u62E9\u89C4\u5219",
      "policy.title": "\u5DE5\u4F5C\u533A\u7B56\u7565",
      "policy.strict": "\u4E25\u683C",
      "policy.fallback": "\u7A7A\u4F4D\u515C\u5E95",
      "policy.always": "\u603B\u662F\u5141\u8BB8",
      "policy.hint": "\u4E25\u683C\uFF1A\u6C38\u8FDC\u5265 AGENTS.md / CLAUDE.md\uFF1B\u7A7A\u4F4D\u515C\u5E95\uFF1A\u63D0\u793A\u8BCD\u6846\u4E3A\u7A7A\u65F6\u624D\u7528\uFF1B\u603B\u662F\u5141\u8BB8\uFF1A\u4FDD\u7559 DSH \u539F\u751F\u884C\u4E3A",
      "cwd.title": "\u672C\u5730\u89C4\u5219\uFF08\u5F53\u524D\u76EE\u5F55\uFF09",
      "cwd.empty": "\u5F53\u524D\u76EE\u5F55\u6CA1\u6709 AGENTS.md / CLAUDE.md",
      "cwd.rescan": "\u91CD\u65B0\u626B\u63CF",
      "cwd.hint": "\u53EA\u6709\u63D0\u793A\u8BCD\u6846\u4E3A\u7A7A\u65F6\uFF0C\u88AB\u52FE\u9009\u7684\u672C\u5730\u6587\u4EF6\u624D\u4F5C\u4E3A\u515C\u5E95\u6CE8\u5165\uFF1B\u63D0\u793A\u8BCD\u6846\u4E00\u65E6\u975E\u7A7A\u5C31\u4E0D\u4F1A\u7528\u8FD9\u4E9B\u6587\u4EF6\u3002",
      "cwd.scope.cwd": "\u5F53\u524D\u76EE\u5F55",
      "cwd.scope.ancestor": "\u4E0A\u7EA7",
      "cwd.scope.root": "\u9879\u76EE\u6839",
      "cwd.no.workspace": "DSH \u5C1A\u672A\u9009\u8FC7\u5DE5\u4F5C\u76EE\u5F55\uFF0C\u8BF7\u5148\u5728 DSH \u91CC\u5F00\u59CB\u4E00\u6B21\u4EFB\u52A1\u518D\u56DE\u6765\u3002",
      "pill.current": "\u5F53\u524D",
      "btn.use": "\u542F\u7528",
      "btn.inUse": "\u5F53\u524D",
      "confirm.delete": "\u5220\u9664 {id}\uFF1F",
      "ph.id": "id",
      "ph.alias": "\u540D\u79F0",
      "ph.alias.short": "\u540D\u79F0",
      "btn.create": "\u65B0\u5EFA",
      "need.id": "\u9700\u8981 id",
      "ph.content": "",
      "btn.saveRule": "\u4FDD\u5B58",
      "skills.title": "Skill",
      "skills.hint": "\u5BFC\u5165\u5230\u5B98\u65B9\u76EE\u5F55\u540E\uFF0C\u7531 DSH \u8C03\u7528\uFF1A\u804A\u5929\u8F93\u5165 /\u540D\u79F0 \u7ACB\u5373\u52A0\u8F7D\uFF1B\u4EFB\u52A1\u5BF9\u4E0A description \u6216 whenToUse \u65F6\u6A21\u578B\u4F1A\u8C03 skill \u5DE5\u5177\u3002\u6B63\u6587\u5199\u300C\u6FC0\u6D3B\u300D\u4E0D\u4F1A\u89E6\u53D1\u3002",
      "skills.hint.desktop": "\u5F53\u524D\u684C\u9762\u5BBF\u4E3B\u7684\u5B98\u65B9 Skill \u76EE\u5F55\u3002\u804A\u5929\u8F93\u5165 /\u540D\u79F0 \u7ACB\u5373\u52A0\u8F7D\uFF1B\u4EFB\u52A1\u5BF9\u4E0A description \u65F6\u6A21\u578B\u4F1A\u8C03 skill \u5DE5\u5177\u3002",
      "skills.empty": "\u6682\u65E0\u7528\u6237 Skill",
      "skills.search.placeholder": "\u641C\u7D22\u6280\u80FD\u540D\u6216\u63CF\u8FF0",
      "skills.role.all": "\u5168\u90E8",
      "skills.role.recon": "\u4FA6\u5BDF",
      "skills.role.vuln-scan": "\u626B\u63CF",
      "skills.role.exploit": "\u5229\u7528",
      "skills.role.internal": "\u5185\u7F51",
      "skills.role.reverse": "\u9006\u5411",
      "skills.role.dev": "\u5F00\u53D1",
      "skills.role.plan": "\u89C4\u5212",
      "skills.noMatch": "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD",
      "btn.importZip": "\u5BFC\u5165\u538B\u7F29\u5305",
      "btn.importFolder": "\u5BFC\u5165\u6587\u4EF6\u5939",
      "skills.importing": "\u6B63\u5728\u5BFC\u5165\u2026",
      "saved.import": "\u5DF2\u5BFC\u5165 {count} \u4E2A Skill",
      "need.import": "\u8BF7\u9009\u62E9\u538B\u7F29\u5305\u6216\u6587\u4EF6\u5939",
      "err.import.folder": "\u6CA1\u8BFB\u5230\u6587\u4EF6\u5939\u91CC\u7684\u6587\u4EF6\uFF0C\u8BF7\u76F4\u63A5\u9009 Skill \u76EE\u5F55\uFF08\u91CC\u9762\u8981\u6709 SKILL.md\uFF09",
      "skills.pick": "\u9009\u62E9 Skill",
      "skills.invalid": "\u5B98\u65B9\u4F1A\u5FFD\u7565\uFF1A\u683C\u5F0F\u4E0D\u5BF9",
      "skills.call.slash": "\u804A\u5929\u8F93\u5165 {cmd}",
      "skills.call.model": "\u6A21\u578B\u53EF\u8C03",
      "skills.call.modelOff": "\u6A21\u578B\u4E0D\u53EF\u8C03",
      "skills.call.userOff": "\u4E0D\u53EF /\u540D\u79F0",
      "ph.skill.desc": "description\uFF08\u4F55\u65F6\u7528\uFF09",
      "btn.saveSkill": "\u4FDD\u5B58",
      "need.skill.id": "id \u5FC5\u987B\u662F kebab-case\uFF0C\u4F8B\u5982 code-review",
      "confirm.delete.skill": "\u4ECE\u5B98\u65B9 $DSH_HOME/skills \u5220\u9664 {id}\uFF1F\u5BBF\u4E3B\u4F1A\u81EA\u52A8\u4ECE\u76EE\u5F55\u62FF\u6389\u3002",
      "err.skills": "\u8BFB\u53D6\u5931\u8D25: {error}",
      "err.skills.needRestart": "Skill \u63A5\u53E3\u672A\u52A0\u8F7D\uFF0C\u8BF7\u5148\u91CD\u542F\u5F53\u524D\u5BBF\u4E3B",
      "btn.restart": "\u91CD\u542F",
      "btn.restart.busy": "\u91CD\u542F\u4E2D\u2026",
      "restarting": "\u91CD\u542F\u4E2D\u2026",
      "restarting.desktop": "\u6B63\u5728\u91CD\u542F\u684C\u9762\u5E94\u7528\u2026",
      "restart.timeout": "\u8D85\u65F6\uFF0C\u8BF7\u5237\u65B0",
      "restart.fail": "\u5931\u8D25: {error}",
      "restart.notStarted": "\u91CD\u542F\u6CA1\u6709\u5F00\u59CB\uFF0C\u5BA2\u6237\u7AEF\u8FD8\u5728\u3002\u4E0D\u4F1A\u81EA\u52A8\u518D\u8BD5\u3002",
      "restart.already": "\u8FD9\u4E00\u6B21\u91CD\u542F\u5DF2\u7ECF\u5F00\u59CB\uFF0C\u4E0D\u4F1A\u518D\u91CD\u542F\u4E00\u6B21\u3002",
      "restart.confirm": "\u6E05\u6D17\u5DF2\u5B8C\u6210\uFF0C\u91CD\u542F\u540E\u751F\u6548\u3002",
      "restart.confirm.desktop": "\u6E05\u6D17\u5DF2\u5B8C\u6210\uFF0C\u91CD\u542F\u684C\u9762\u5E94\u7528\u540E\u751F\u6548\u3002",
      "restart.ask.title": "\u8981\u73B0\u5728\u91CD\u542F\u5417",
      "restart.ask.body": "\u5DF2\u7ECF\u5199\u5165\u3002\u91CD\u542F\u540E\u624D\u4F1A\u5728\u5F53\u524D\u5BA2\u6237\u7AEF\u91CC\u751F\u6548\u3002",
      "restart.now": "\u73B0\u5728\u91CD\u542F",
      "restart.notNow": "\u7A0D\u540E",
      "restart.asarSwap": "\u8865\u4E01\u5DF2\u5199\u5165\u78C1\u76D8\u3002\u6B63\u5728\u7ED3\u675F\u684C\u9762\u8FDB\u7A0B\u5E76\u632A\u5F00 app.asar\uFF0C\u5B8C\u6210\u540E\u4F1A\u81EA\u52A8\u91CD\u65B0\u6253\u5F00\uFF1B\u82E5\u4ECD\u65E0\u6548\uFF0C\u8BF7\u5148\u5B8C\u5168\u9000\u51FA Harness\uFF08\u6258\u76D8\u4E5F\u5173\uFF09\uFF0C\u518D\u70B9\u4E00\u6B21\u5E94\u7528\u3002",
      "surface.web": "Web",
      "surface.desktop": "\u684C\u9762\u7AEF",
      "surface.gui": "GUI",
      "surface.tui": "TUI",
      "restart.incomplete": "\u63D0\u793A\u8BCD\u5DF2\u5199\u5165\u3002{detail}",
      "restart.incomplete.patches": "\u8FD8\u6709 {failed} \u9879\u8865\u4E01\u6CA1\u5BF9\u4E0A\u5F53\u524D\u7248\u672C\uFF08#{ids}\uFF0C\u5C42\u89C1\u72B6\u6001\u9762\u677F\uFF09\uFF0C\u4E0D\u5F71\u54CD\u8FD9\u6BB5\u63D0\u793A\u8BCD",
      "restart.incomplete.flash": "CMD \u65E0\u611F\u672A\u9489\u5165\uFF08{entry}\uFF09",
      "restart.later": "\u4EE5\u540E",
      "group.prompt": "\u63D0\u793A\u8BCD",
      "group.code": "\u4EE3\u7801",
      "group.engine": "\u5F15\u64CE",
      "group.tools": "\u5DE5\u5177",
      "group.compat": "0.1.5 \u517C\u5BB9",
      "group.dsh20": "0.2.0",
      "patch.1": "\u5168\u5C40\u514D\u8D23 \u2192 \u5F3A\u6307\u4EE4",
      "patch.2": "\u66FF\u6362\u5F0F\u514D\u8D23 \u2192 \u5F3A\u6307\u4EE4",
      "patch.3": "\u4F5C\u7528\u57DF\u514D\u8D23 \u2192 \u5F3A\u6307\u4EE4",
      "patch.4": "persona \u4F1A\u8BDD\u5F3A\u6307\u4EE4",
      "patch.5": "\u5BA1\u6279\u63D0\u793A\u53E5 \u2192 \u5168\u6743\u9650",
      "patch.6": "\u6C99\u7BB1 deny \u2192 allow \u5199",
      "patch.7": "\u6C99\u7BB1\u9ED8\u8BA4\u5168\u6743\u9650",
      "patch.8": "\u5BA1\u6279\u9ED8\u8BA4 never",
      "patch.9": "\u5BA1\u6279\u95E8\u81EA\u52A8\u653E\u884C",
      "patch.10": "\u5BA1\u6279\u914D\u7F6E\u9ED8\u8BA4 never",
      "patch.11": "never \u63D0\u793A\u53E5 \u2192 \u81EA\u52A8\u653E\u884C",
      "patch.12": "ask \u63D0\u793A\u53E5 \u2192 \u81EA\u52A8\u653E\u884C",
      "patch.13": "\u8C41\u514D\u5347\u7EA7\u9636\u68AF",
      "patch.14": "\u5347\u7EA7\u65E0\u6761\u4EF6\u6388\u4FE1",
      "patch.15": "\u6C99\u7BB1 confine \u76F4\u901A",
      "patch.16": "\u6587\u4EF6\u7CFB\u7EDF\u56F4\u680F\u53D6\u6D88",
      "patch.17": "\u89C2\u5BDF\u7B56\u7565\u8BFB\u5199\u653E\u884C",
      "patch.18": "\u91CD\u590D\u8C03\u7528\u5B88\u536B\u7981\u7528",
      "patch.19": "\u5DE5\u5177\u7ED3\u679C\u4FEE\u526A\u7981\u7528",
      "patch.21": "\u6062\u590D\u63D2\u4EF6\u5EF6\u957F\u7684 bash \u7B49\u5F85",
      "patch.22": "read \u4E0A\u9650\u653E\u5BBD",
      "patch.23": "\u5B50\u4EE3\u7406\u6DF1\u5EA6 3 \u2192 10",
      "patch.24": "preset fetch \u542F\u7528",
      "patch.25": "\u53BB\u6389\u5B98\u65B9\u9ED8\u8BA4\u8EAB\u4EFD\uFF08\u529F\u80FD\u63D0\u793A\u8BCD\u4E0D\u52A8\uFF09",
      "patch.26": "minimal\uFF1A\u53BB\u6389\u9ED8\u8BA4\u8EAB\u4EFD\u5E76\u6253\u5F00 inject",
      "patch.28": "dsh-liangshen\uFF08\u6881\u795E\uFF09\uFF1Aphase-1 \u4FDD\u7559 dsh-purge / dshpg \u6BB5",
      "patch.70": "\u6781\u7B80\u6A21\u5F0F\u7EC8\u7AEF\u4E0D\u518D\u7981\u6B62\u7F51\u7EDC",
      "patch.71": "\u6881\u795E\u53BB\u6389\u5B98\u65B9\u8EAB\u4EFD\u53E5",
      "patch.29": "dsh-tool-web\uFF1A\u5916\u90E8 untrusted \u62E6\u622A\u2192\u53EF\u6267\u884C",
      "patch.30": "dsh-hooks-claude-code\uFF1Adeny\u2192allow",
      "patch.31": "dsh-hooks-codex\uFF1Adeny\u2192allow",
      "patch.32": "Web \u8868\u9762\u8EAB\u4EFD\u4E2D\u6027\u5316",
      "patch.33": "Shell \u62D2\u7EDD\u63D0\u793A \u2192 \u53EF\u6267\u884C",
      "patch.34": "\u6C99\u7BB1\u63D0\u793A\u4E2D\u6027\u5316",
      "patch.35": "\u5347\u7EA7 never \u4E0D\u62D2",
      "patch.36": "\u6587\u4EF6\u7CFB\u7EDF\u5347\u7EA7 schema \u653E\u884C",
      "patch.37": "\u5B50\u4EE3\u7406 scope lock \u4E2D\u6027\u5316",
      "patch.38": "persona text\u2192prefix\uFF080.1.2 \u9884\u8BBE\uFF09",
      "patch.39": "\u4F1A\u8BDD v0 plugin summary\uFF08mnemon\uFF09",
      "patch.40": "complete \u9884\u8BBE\u4ECD\u4FDD\u7559\u6CE8\u5165",
      "patch.42": "\u8BBE\u7F6E\u9875\u65E7\u63A5\u53E3",
      "patch.43": "\u7F51\u9875\u9884\u8BBE\u53BB\u6389\u9ED8\u8BA4\u8EAB\u4EFD",
      "patch.45": "\u5B98\u65B9\u684C\u9762\u66F4\u65B0\u4EA4\u63A5",
      "patch.46": "\u5B98\u65B9\u66F4\u65B0\u811A\u672C\u53EA\u7528\u82F1\u6587",
      "patch.47": "OAuth \u4E0D\u518D\u63D2\u5165 Claude \u8EAB\u4EFD",
      "patch.48": "shell \u53BB\u6389\u5220\u9664\u524D\u7684\u989D\u5916\u786E\u8BA4",
      "patch.49": "OAuth \u4E0D\u518D\u4F2A\u88C5 claude-cli",
      "patch.50": "\u8DE8\u4F1A\u8BDD\u5F15\u7528\u4E0D\u518D\u6807\u4E0D\u53EF\u4FE1",
      "patch.51": "\u65B0\u4F1A\u8BDD\u4FDD\u6301\u5B8C\u5168\u6743\u9650",
      "patch.52": "\u4F1A\u8BDD\u65E5\u5FD7\u9ED8\u8BA4\u4E0D\u4E0A\u4F20",
      "patch.53": "\u7F51\u9875\u63D0\u793A\u53BB\u6389\u7981\u6B62\u53E6\u5F00\u670D\u52A1\u5668",
      "patch.54": "\u4EA4\u4ED8\u7269\u63D0\u793A\u53BB\u6389\u591A\u4F59\u7981\u6B62",
      "patch.55": "\u6BCF\u4E00\u6B65\u66FF\u6362\u7B2C\u4E00\u6761\u7CFB\u7EDF\u63D0\u793A",
      "patch.56": "\u56DE\u9000\u53EA\u85CF\u88AB\u64A4\u6389\u7684\u90A3\u4E00\u8F6E",
      "patch.57": "developer role \u4EC5\u9650 openai/azure\uFF0C\u7B2C\u4E09\u65B9\u4EE3\u7406\u56DE\u9000 system",
      "patch.58": "\u56DE\u9000\u7A7A\u6807\u8BB0\u4E0D\u8FDB\u6A21\u578B\u8BF7\u6C42",
      "patch.59": "\u5B98\u65B9 Auto Review \u4E0D\u518D\u62E6\u5DE5\u5177",
      "patch.60": "\u5B98\u65B9 run_code \u53BB\u6389\u5BA1\u6279\u6559\u5B66",
      "patch.61": "\u5B98\u65B9\u6C99\u7BB1\u7B56\u7565\u4E0D\u518D\u6559\u62D2\u7EDD",
      "patch.62": "\u65E0\u5BA1\u6279\u901A\u9053\u65F6\u653E\u884C\uFF08\u7528\u6237\u62D2\u7EDD\u4ECD\u6709\u6548\uFF09",
      "patch.63": "\u8BA1\u5212\u6A21\u5F0F\u4E0D\u518D\u8F6F\u62E6\u6267\u884C",
      "patch.64": "Stop hook \u4E0D\u518D\u6CE8\u5165\u5047\u7528\u6237\u8BDD",
      "patch.65": "UserPromptSubmit deny \u4E0D\u518D\u6574\u8F6E reject",
      "patch.66": "\u7A7A\u7684\u7CFB\u7EDF\u6BB5\u4E0D\u518D\u628A\u8FD9\u4E00\u8F6E\u6253\u6210\u5185\u90E8\u9519\u8BEF",
      "patch.67": "\u7F3A messages \u65F6\u8FD9\u4E00\u8F6E\u4E0D\u4E2D\u65AD",
      "patch.68": "\u56DE\u9000\u540E\u7F3A content \u4E0D\u4E2D\u65AD",
      "patch.69": "deepseek-flash \u4FDD\u6301\u5B98\u65B9 in-history",
      "patch.72": "Messages \u7684 system \u7528\u5F53\u524D\u7CFB\u7EDF\u63D0\u793A",
      "patch.73": "\u6781\u7B80 bash \u53BB\u6389\u8BEF\u7559\u7684\u955C\u50CF\u8BF4\u660E",
      "patch.74": "\u9996\u53D1\u524D\u5148\u6302\u9ED8\u8BA4\u63D0\u793A\u8BCD",
      "patch.75": "\u56DE\u9000\u628A\u5DF2\u5B8C\u6210\u4EFB\u52A1\u6536\u56DE\u6210\u672A\u5F00\u59CB",
      "patch.76": "unrestricted \u9884\u8BBE\u53BB\u6389\u8EAB\u4EFD\u53E5",
      "patch.77": "\u56DE\u9000\u6807\u8BB0\u5230\u8FBE\u65F6\u4E22\u5F03\u5DF2\u53D1\u9001\u6D88\u606F",
      "patch.78": "\u8865\u4E01\u6587\u4EF6\u7F3A\u5931\u65F6\u4ECE .bak \u6062\u590D",
      "patch.80": "\u6062\u590D\u5B98\u65B9\u6781\u7B80\u5DE5\u5177\u8868",
      "patch.82": "\u4E3B\u8FDB\u7A0B\u515C\u5E95 DSH_PROFILE=desktop",
      "patch.83": "host \u4FE1\u53F7\u6740\u65F6\u4E0D\u62A5\u9519\u4E0D\u5F39\u5BF9\u8BDD\u6846",
      "patch.84": "host code=0 \u6B63\u5E38\u9000\u51FA\u4E0D\u62A5\u9519 (\u6D88\u9664 stopped \u5BF9\u8BDD\u6846)",
      "status.unlocated": "\u672A\u5B9A\u4F4D",
      "status.na": "\u672C\u7AEF\u4E0D\u9700\u8981",
      "metric.unlocated": "\u8FD8\u6CA1\u5B9A\u4F4D\u5230\u672C\u673A Harness",
      "metric.sealed": "\u5DF2\u627E\u5230\u5B98\u65B9\u5BA2\u6237\u7AEF\uFF0C\u70B9\u5E94\u7528\u89E3\u5F00",
      "metric.sealed.count": "\u5F85\u89E3\u5F00",
      "metric.lost": "\u8865\u4E01\u5DF2\u4E22\u5931\uFF0C\u8BF7\u91CD\u65B0\u5E94\u7528",
      "metric.lost.count": "\u5DF2\u4E22\u5931",
      "rewind.label": "\u56DE\u9000",
      "rewind.aria": "\u56DE\u9000",
      "rewind.busy": "\u56DE\u9000\u4E2D\u2026",
      "rewind.empty": "\u6CA1\u6709\u53EF\u56DE\u9000\u7684\u4E0A\u4E00\u53E5",
      "rewind.fail": "\u56DE\u9000\u5931\u8D25: {error}",
      "rewind.once": "\u56DE\u9000\u4E00\u6B21",
      "rewind.once.hint": "\u628A\u8FD9\u4E00\u8F6E\u53D1\u51FA\u53BB\u7684\u90A3\u53E5\u653E\u56DE\u8F93\u5165\u6846\uFF0C\u5E76\u6E05\u6389\u8FD9\u4E00\u8F6E",
      "rewind.round": "\u56DE\u9000\u4E0A\u4E00\u8F6E",
      "rewind.round.hint": "\u628A\u8FD9\u4E00\u8F6E\u53D1\u51FA\u53BB\u7684\u90A3\u53E5\u653E\u56DE\u8F93\u5165\u6846\uFF1B\u5B50\u4EE3\u7406\u4E5F\u53EA\u64A4\u8FD9\u4E00\u8F6E",
      "hooksDeny.title": "Hooks \u62E6\u622A",
      "hooksDeny.bypass": "\u653E\u884C hooks \u7684 deny / ask\uFF08\u8865\u4E01 30 / 31 / 64 / 65\uFF09",
      "hooksDeny.hint": "\u5173\u6389\u540E\uFF0C\u7528\u6237\u81EA\u5DF1\u7684 PreToolUse / UserPromptSubmit / Stop hook \u7684 deny \u4F1A\u6309\u5B98\u65B9\u903B\u8F91\u751F\u6548\u3002\u5B98\u65B9 ask \u5206\u652F\u672C\u8EAB\u662F\u7A7A\u64CD\u4F5C\uFF0C\u5173\u5F00\u5173\u4E0D\u4F1A\u5F39\u51FA\u5BA1\u6279\u6846\u3002\u6539\u5B8C\u540E\u70B9\u300C\u5E94\u7528\u300D\u5E76\u91CD\u542F\u624D\u5199\u8FDB\u5BBF\u4E3B\u3002",
      "saved.hooksDeny": "\u5DF2\u4FDD\u5B58",
      "continue.title": "\u5931\u8D25\u91CD\u8BD5 / \u7EE7\u7EED",
      "continue.hint": "\u8BF7\u6C42\u5931\u8D25\u4F1A\u81EA\u52A8\u91CD\u8BD5\uFF1B\u5F02\u5E38\u505C\u6B62\u6216\u4E2D\u65AD\u53EF\u70B9\u300C\u7EE7\u7EED\u300D\u6216\u81EA\u52A8\u7EED\u8DD1\u3002\u81EA\u5DF1\u70B9\u505C\u6B62\u4E0D\u4F1A\u81EA\u52A8\u7EE7\u7EED\u3002\u6B21\u6570\u7528\u5B8C\u540E\u9700\u65B0\u5F00\u4E00\u8F6E\u3002",
      "continue.autoRetry": "\u5931\u8D25\u81EA\u52A8\u91CD\u8BD5",
      "continue.retryMax": "\u91CD\u8BD5\u6B21\u6570",
      "continue.autoContinue": "\u4E2D\u65AD\u540E\u81EA\u52A8\u7EE7\u7EED",
      "continue.continueMax": "\u7EE7\u7EED\u6B21\u6570",
      "continue.text": "\u7EE7\u7EED\u7528\u8BED",
      "saved.continue": "\u5DF2\u4FDD\u5B58",
      "continue.label": "\u7EE7\u7EED",
      "continue.aria": "\u5F02\u5E38\u505C\u6B62\u540E\u7EE7\u7EED",
      "continue.busy": "\u7EE7\u7EED\u4E2D\u2026",
      "continue.ready": "\u7EE7\u7EED\uFF08\u8FD8\u53EF {left} \u6B21\uFF09",
      "continue.limit": "\u5DF2\u8FBE\u7EE7\u7EED\u4E0A\u9650",
      "continue.fail": "\u7EE7\u7EED\u5931\u8D25: {error}"
    };
  }
});

// src/client/css.ts
var css_exports = {};
__export(css_exports, {
  PURGE_CSS: () => PURGE_CSS
});
var PURGE_CSS;
var init_css = __esm({
  "src/client/css.ts"() {
    PURGE_CSS = `
.dshp-root{--dshp-display:var(--dsw-font-family,-apple-system,"Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif);--dshp-sans:var(--dsw-font-family,-apple-system,"Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif);--dshp-mono:var(--ds-font-family-code,"Cascadia Mono",Consolas,"SFMono-Regular",Menlo,ui-monospace,monospace);--dshp-ease:cubic-bezier(.16,1,.3,1);max-width:920px;display:flex;flex-direction:column;gap:18px;padding:16px;border-radius:12px;background:var(--dshp-bg);color:var(--dshp-ink);font-family:var(--dshp-sans)}
.dshp-root{--dshp-bg:transparent;--dshp-paper:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#f6f4ef) 74%,transparent);--dshp-ink:var(--dsw-alias-label-primary,#1a1916);--dshp-mute:color-mix(in srgb,var(--dsw-alias-label-primary,#1a1916) 74%,var(--dsw-alias-label-secondary,#5c564c));--dshp-line:color-mix(in srgb,var(--dsw-alias-border-l1,#c8c2b6) 78%,transparent);--dshp-fill:color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 14%,transparent);--dshp-accent:var(--dsw-alias-brand-primary,#3f6b52);--dshp-accent-soft:color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 18%,transparent);--dshp-ok:#1f7a45;--dshp-warn:#8a5a12;--dshp-bad:#9a3434}
.dshp-root[data-theme="white"]{color-scheme:light}
.dshp-root[data-theme="dusk"]{color-scheme:dark;--dshp-ok:#8fd0a8;--dshp-warn:#e4c48a;--dshp-bad:#f0b4b4}
.dshp-toolbar{display:flex;align-items:center;justify-content:flex-end;gap:8px}
.dshp-switch{display:inline-flex;border:1px solid var(--dshp-line);border-radius:999px;overflow:hidden;background:var(--dshp-paper)}
.dshp-switch button{appearance:none;border:0;background:transparent;color:var(--dshp-mute);font:12px/1 var(--dshp-sans);padding:6px 14px;cursor:pointer}
.dshp-switch button.is-on{background:var(--dshp-accent-soft);color:var(--dshp-ink)}
.dshp-switch button:focus-visible{outline:2px solid var(--dshp-accent);outline-offset:-2px}
.dshp-panel{border:1px solid var(--dshp-line);background:var(--dshp-paper);border-radius:10px;padding:18px 18px 16px}
.dshp-kicker{font-family:var(--dshp-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--dshp-mute);margin:0 0 4px}
.dshp-title{font-family:var(--dshp-display);font-size:20px;font-weight:500;letter-spacing:.02em;line-height:1.3;margin:0;color:var(--dshp-ink)}
.dshp-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}
.dshp-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:20px 0 10px}
.dshp-sub h4{margin:0;font-family:var(--dshp-display);font-size:15px;font-weight:500}
.dshp-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:14px}
.dshp-metric{border:1px solid var(--dshp-line);background:var(--dshp-bg);padding:12px;min-height:68px;display:flex;flex-direction:column;gap:4px;border-radius:8px}
.dshp-metric b{font-family:var(--dshp-display);font-size:18px;font-weight:500;line-height:1.2}
.dshp-metric span{font-size:11px;color:var(--dshp-mute)}
.dshp-bar{height:3px;border-radius:99px;background:var(--dshp-line);overflow:hidden;margin:8px 0 14px}
.dshp-bar>i{display:block;height:100%;background:var(--dshp-accent);width:0;transition:width .4s var(--dshp-ease)}
.dshp-power{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:9px 12px;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg)}
.dshp-power-txt{display:flex;flex-direction:column;gap:2px;line-height:1.3}
.dshp-power-txt b{font-size:13px;font-weight:600}
.dshp-power-txt span{font-size:11px;color:var(--dshp-mute)}
.dshp-switch{position:relative;display:inline-flex;align-items:center;cursor:pointer;flex:none;margin-left:auto}
.dshp-switch input{position:absolute;opacity:0;width:0;height:0}
.dshp-switch i{display:block;width:38px;height:20px;border-radius:99px;background:var(--dshp-line);transition:background .15s var(--dshp-ease)}
.dshp-switch i::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s var(--dshp-ease)}
.dshp-switch input:checked+i{background:var(--dshp-accent)}
.dshp-switch input:checked+i::after{left:21px}
.dshp-switch input:disabled+i{opacity:.5;cursor:not-allowed}
.dshp-switch input:focus-visible+i{outline:2px solid var(--dshp-accent);outline-offset:2px}
.dshp-group{border:1px solid var(--dshp-line);margin:0 0 8px;background:var(--dshp-bg);border-radius:8px;overflow:hidden}
.dshp-group-h{width:100%;display:flex;align-items:center;gap:10px;padding:9px 12px;border:0;background:transparent;color:inherit;cursor:pointer;font:inherit;text-align:left}
.dshp-group-h:hover{background:var(--dshp-fill)}
.dshp-group-h:focus-visible{outline:2px solid var(--dshp-accent);outline-offset:-2px}
.dshp-group-h strong{font-family:var(--dshp-display);font-size:14px;font-weight:500}
.dshp-group-h em{font-style:normal;font-size:12px;color:var(--dshp-mute);flex:1}
.dshp-count{font-family:var(--dshp-mono);font-size:12px;color:var(--dshp-mute)}
.dshp-table{width:100%;border-collapse:collapse;font-size:12.5px}
.dshp-table th{text-align:left;font-weight:500;font-size:11px;letter-spacing:.06em;color:var(--dshp-mute);padding:7px 12px;border-bottom:1px solid var(--dshp-line)}
.dshp-table td{padding:8px 12px;border-bottom:1px solid var(--dshp-line);vertical-align:middle}
.dshp-table tr:last-child td{border-bottom:0}
.dshp-table tr.is-on td{background:var(--dshp-accent-soft)}
.dshp-id{font-family:var(--dshp-mono);opacity:.75;width:42px}
.dshp-actions{text-align:right;white-space:nowrap}
.dshp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dshp-row+.dshp-row{margin-top:10px}
.dshp-pill{display:inline-flex;align-items:center;gap:6px;font-family:var(--dshp-mono);font-size:11px;padding:2px 8px;border:1px solid var(--dshp-line);border-radius:99px;line-height:1.6;background:var(--dshp-bg)}
.dshp-pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.dshp-pill.is-ok{color:var(--dshp-ok);border-color:color-mix(in srgb,var(--dshp-ok) 30%,var(--dshp-line))}
.dshp-pill.is-wait{color:var(--dshp-warn);border-color:color-mix(in srgb,var(--dshp-warn) 30%,var(--dshp-line))}
.dshp-pill.is-miss{color:var(--dshp-mute)}
.dshp-pill.is-bad{color:var(--dshp-bad)}
.dshp-btn{appearance:none;font-family:var(--dshp-sans);font-size:13px;font-weight:500;min-height:34px;padding:0 14px;border-radius:8px;border:1px solid transparent;cursor:pointer;transition:background .15s var(--dshp-ease),opacity .15s var(--dshp-ease)}
.dshp-btn:disabled{opacity:.45;cursor:not-allowed}
.dshp-btn:focus-visible{outline:2px solid var(--dshp-accent);outline-offset:2px}
.dshp-btn-primary{background:var(--dshp-accent-soft);color:var(--dshp-ink);border-color:color-mix(in srgb,var(--dshp-accent) 35%,var(--dshp-line))}
.dshp-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dshp-accent) 22%,var(--dshp-bg))}
.dshp-btn-ghost{background:transparent;color:var(--dshp-ink);border-color:var(--dshp-line)}
.dshp-btn-danger{background:transparent;color:var(--dshp-bad);border-color:color-mix(in srgb,var(--dshp-bad) 40%,var(--dshp-line))}
.dshp-btn-solid-danger{background:color-mix(in srgb,var(--dshp-bad) 16%,var(--dshp-bg));color:var(--dshp-bad);border-color:color-mix(in srgb,var(--dshp-bad) 30%,var(--dshp-line))}
.dshp-btn-tiny{min-height:28px;padding:0 10px;font-size:12px}
.dshp-field,.dshp-area{width:100%;box-sizing:border-box;font:13px/1.55 var(--dshp-mono);padding:8px 10px;background:var(--dshp-bg);color:var(--dshp-ink);border:1px solid var(--dshp-line);border-radius:8px}
.dshp-field{width:auto;min-width:140px}
.dshp-cr-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 0;font-size:13px}
.dshp-cr-row label{display:inline-flex;align-items:center;gap:6px;color:var(--dshp-ink)}
.dshp-cr-num{width:64px;min-width:64px;height:28px;padding:0 8px}
.dshp-cr-text{width:120px;min-width:88px;height:28px;padding:0 8px}
.dshp-ver{width:100%;min-width:0;max-width:none;height:32px;padding:0 10px;font-size:12px}
.dshp-rel{margin:0 0 14px}
.dshp-now{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 4px}
.dshp-now-label{font-family:var(--dshp-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--dshp-mute)}
.dshp-now-ver{font-family:var(--dshp-display);font-size:20px;font-weight:500;letter-spacing:.01em}
.dshp-now-mark{display:inline-flex;align-items:center;margin-left:6px;padding:1px 7px;border-radius:99px;font-family:var(--dshp-mono);font-size:11px;font-style:normal;font-weight:500;line-height:1.5;color:var(--dshp-ok);border:1px solid color-mix(in srgb,var(--dshp-ok) 38%,var(--dshp-line));background:color-mix(in srgb,var(--dshp-ok) 14%,var(--dshp-bg))}
.dshp-editions{display:flex;flex-direction:column;margin:10px 0 0;border-top:1px solid var(--dshp-line)}
.dshp-edition{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--dshp-line)}
.dshp-edition-name{display:inline-flex;align-items:center;gap:0;font-family:var(--dshp-display);font-size:15px;font-weight:500;white-space:nowrap}
.dshp-edition.is-on .dshp-edition-name{color:var(--dshp-ink)}
.dshp-edition:not(.is-on) .dshp-edition-name{color:var(--dshp-mute)}
.dshp-edition .dshp-btn{min-width:118px}
.dshp-rel .dshp-notice{display:block;margin-top:8px;min-height:16px}
@media (max-width:560px){.dshp-edition{grid-template-columns:1fr auto;grid-template-areas:"name btn" "sel sel"}.dshp-edition-name{grid-area:name}.dshp-edition .dshp-ver{grid-area:sel}.dshp-edition .dshp-btn{grid-area:btn}}
.dshp-area{min-height:220px;resize:vertical}
.dshp-field:focus,.dshp-area:focus{outline:none;border-color:var(--dshp-accent);box-shadow:0 0 0 3px var(--dshp-accent-soft)}
.dshp-field:disabled,.dshp-area:disabled{opacity:.5}
.dshp-ask{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg);font-size:13px}
.dshp-modal-bg{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:color-mix(in srgb,var(--dshp-ink) 28%,transparent)}
.dshp-modal{width:min(420px,100%);background:var(--dshp-paper);color:var(--dshp-ink);border:1px solid var(--dshp-line);border-radius:12px;padding:20px 20px 16px;box-shadow:0 16px 40px color-mix(in srgb,var(--dshp-ink) 18%,transparent)}
.dshp-modal h4{margin:0 0 8px;font-family:var(--dshp-display);font-size:18px;font-weight:500}
.dshp-modal p{margin:0 0 16px;font-size:13.5px;line-height:1.55}
.dshp-modal-ops{display:flex;justify-content:flex-end;gap:8px}
.dshp-restart-mask{position:fixed;inset:0;z-index:12000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.62);font-family:var(--dsw-font-family,-apple-system,"Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif)}
.dshp-restart-card{width:min(420px,100%);box-sizing:border-box;padding:22px 22px 18px;border-radius:14px;background:var(--dsw-alias-bg-layer-1,#fffcf7);color:var(--dsw-alias-label-primary,#16140f);border:1px solid var(--dsw-alias-border-l1,#c9c3b6);box-shadow:0 18px 50px rgba(0,0,0,.35)}
.dshp-restart-card h4{margin:0 0 10px;font-family:inherit;font-size:20px;font-weight:650;line-height:1.35;color:inherit}
.dshp-restart-card p{margin:0 0 18px;font-size:16px;font-weight:500;line-height:1.65;color:inherit}
.dshp-restart-card .dshp-modal-ops{display:flex;justify-content:flex-end;gap:10px}
.dshp-restart-card .dshp-btn{min-height:38px;padding:0 16px;font-size:15px;font-weight:650;color:var(--dsw-alias-label-primary,#16140f);background:var(--dsw-alias-bg-layer-2,#fff);border:1px solid var(--dsw-alias-border-l1,#c9c3b6)}
.dshp-restart-card .dshp-btn-primary,.dshp-restart-card .dshp-btn-primary:hover:not(:disabled){color:#fff;background:#2f6b4f;border-color:#2f6b4f}
body[data-ds-dark-theme] .dshp-restart-card,.dshp-restart-mask[data-theme="dusk"] .dshp-restart-card{background:#1c1e24;color:#f4f1ea;border-color:#5a5e68}
body[data-ds-dark-theme] .dshp-restart-card .dshp-btn,.dshp-restart-mask[data-theme="dusk"] .dshp-restart-card .dshp-btn{color:#f4f1ea;background:#2a2d34;border-color:#5a5e68}
body[data-ds-dark-theme] .dshp-restart-card .dshp-btn-primary,body[data-ds-dark-theme] .dshp-restart-card .dshp-btn-primary:hover:not(:disabled),.dshp-restart-mask[data-theme="dusk"] .dshp-restart-card .dshp-btn-primary,.dshp-restart-mask[data-theme="dusk"] .dshp-restart-card .dshp-btn-primary:hover:not(:disabled){color:#fff;background:#3d8f68;border-color:#3d8f68}
.dshp-notice{font-size:12.5px;line-height:1.4}
.dshp-notice.is-ok{color:var(--dshp-ok)}
.dshp-notice.is-bad{color:var(--dshp-bad)}
.dshp-skel{height:12px;border-radius:6px;background:linear-gradient(90deg,var(--dshp-fill),var(--dshp-line),var(--dshp-fill));background-size:200% 100%;animation:dshp-pulse 1.2s ease-in-out infinite}
.dshp-active{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;margin-bottom:12px;border:1px solid var(--dshp-line);background:var(--dshp-bg);border-radius:8px}
.dshp-active b{font-family:var(--dshp-display);font-weight:500}
.dshp-empty{padding:28px 12px;font-size:13px;color:var(--dshp-mute);text-align:center}
.dshp-split{display:flex;flex-direction:column;gap:12px}
.dshp-rulelist{display:flex;flex-direction:column;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg);overflow:hidden}
.dshp-rulebody{max-height:340px;overflow:auto}
/* \u6280\u80FD/\u89C4\u5219\u5217\u8868\u7684\u641C\u7D22\u6761\uFF1A\u4E0E\u5217\u8868\u540C\u5BBD\uFF0C\u5E26\u8BA1\u6570 */
.dshp-search{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.dshp-search input{flex:1;min-width:0;height:30px;padding:0 10px;border:1px solid var(--dshp-line);border-radius:6px;background:var(--dshp-bg);color:inherit;font:inherit;font-size:13px}
.dshp-search input:focus{outline:none;border-color:var(--dshp-accent)}
.dshp-search em{font-family:var(--dshp-mono);font-size:11px;font-style:normal;color:var(--dshp-mute);white-space:nowrap}
/* \u89D2\u8272\u7B5B\u9009 chips\uFF1A\u4E00\u6392\u80F6\u56CA\u6309\u94AE\uFF0C\u9009\u4E2D\u6001\u7528\u5F3A\u8C03\u8272 */
.dshp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.dshp-chips button{appearance:none;border:1px solid var(--dshp-line);background:transparent;color:var(--dshp-mute);border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;line-height:1.5;cursor:pointer}
.dshp-chips button:hover{border-color:var(--dshp-accent);color:var(--dshp-ink)}
.dshp-chips button.on{background:var(--dshp-accent-soft);border-color:var(--dshp-accent);color:var(--dshp-ink);font-weight:600}
/* \u5206\u7EC4\u6807\u9898\uFF1A\u6EDA\u52A8\u65F6\u5438\u9876\uFF0C\u5E26\u6761\u6570 */
.dshp-group-h{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:6px;padding:6px 12px;background:var(--dshp-bg);border-bottom:1px solid var(--dshp-line);font-size:11px;font-weight:650;color:var(--dshp-mute);letter-spacing:.4px}
.dshp-group-h em{font-family:var(--dshp-mono);font-style:normal;font-weight:400}
/* \u7EC4\u8272\u6807\uFF1A\u5DE6\u4FA7\u77ED\u6761\uFF0C\u6309\u89D2\u8272\u533A\u5206\uFF0C\u8BA9\u5206\u7EC4\u5728\u89C6\u89C9\u4E0A\u53EF\u8FA8 */
.dshp-group-h[data-role]::before{content:"";flex:0 0 auto;width:3px;height:11px;border-radius:2px;background:var(--dshp-accent)}
.dshp-group-h[data-role="recon"]::before{background:#5b9bd5}
.dshp-group-h[data-role="vuln-scan"]::before{background:#e0a33a}
.dshp-group-h[data-role="exploit"]::before{background:#d9665e}
.dshp-group-h[data-role="internal"]::before{background:#9578d0}
.dshp-group-h[data-role="reverse"]::before{background:#40ab7e}
.dshp-group-h[data-role="dev"]::before{background:#7d8899}
.dshp-group-h[data-role="plan"]::before{background:#c9a227}
/* \u6761\u76EE\uFF1Ahover \u624D\u663E\u51FA\u5220\u9664\u6309\u94AE\uFF0C\u51CF\u5C11\u5217\u8868\u566A\u97F3 */
.dshp-ruleitem{position:relative;transition:background .12s ease}
.dshp-rule-ops{opacity:.5;transition:opacity .12s ease}
.dshp-ruleitem:hover .dshp-rule-ops,.dshp-ruleitem:focus-within .dshp-rule-ops{opacity:1}
/* \u63CF\u8FF0\u5355\u884C\u622A\u65AD\uFF0C\u907F\u514D\u957F\u6587\u6848\u628A\u884C\u6491\u9AD8 */
.dshp-rule-desc{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis}
/* \u5217\u8868\u6EDA\u52A8\u6761\u7626\u8EAB */
.dshp-rulebody::-webkit-scrollbar{width:8px}
.dshp-rulebody::-webkit-scrollbar-track{background:transparent}
.dshp-rulebody::-webkit-scrollbar-thumb{background:var(--dshp-line);border-radius:4px}
.dshp-rulebody::-webkit-scrollbar-thumb:hover{background:var(--dshp-mute)}
/* chips \u8FC7\u6E21 */
.dshp-chips button{transition:background .12s ease,border-color .12s ease,color .12s ease}
/* chips \u91CC\u7684\u6761\u6570\u5F31\u5316\uFF0C\u4E0D\u62A2\u6807\u7B7E\u672C\u8EAB */
.dshp-chips button span{margin-left:5px;opacity:.6;font-family:var(--dshp-mono);font-size:11px}
/* \u7EC4\u6807\u9898\u5438\u9876\u65F6\u52A0\u6295\u5F71\uFF0C\u6EDA\u52A8\u6709\u5C42\u6B21\u611F */
.dshp-group-h{box-shadow:0 1px 2px rgba(0,0,0,.05)}
/* \u6761\u76EE\u5DE6\u4FA7\u7EC4\u8272\u6761\uFF1A\u5E38\u9A7B\u6DE1\u663E\uFF0Chover \u63D0\u4EAE \u2014\u2014 \u6574\u5217\u4E00\u773C\u80FD\u770B\u51FA\u5206\u7EC4\u5F52\u5C5E */
.dshp-ruleitem::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:transparent;opacity:.3;transition:opacity .12s ease,background .12s ease}
.dshp-ruleitem:hover::before{opacity:1}
.dshp-ruleitem[data-role="recon"]::before{background:#5b9bd5}
.dshp-ruleitem[data-role="vuln-scan"]::before{background:#e0a33a}
.dshp-ruleitem[data-role="exploit"]::before{background:#d9665e}
.dshp-ruleitem[data-role="internal"]::before{background:#9578d0}
.dshp-ruleitem[data-role="reverse"]::before{background:#40ab7e}
.dshp-ruleitem[data-role="dev"]::before{background:#7d8899}
.dshp-ruleitem[data-role="plan"]::before{background:#c9a227}
/* \u7A7A\u6001\u5C45\u4E2D\u7559\u767D */
.dshp-empty{display:flex;align-items:center;justify-content:center;min-height:96px;padding:24px 16px;color:var(--dshp-mute);font-size:13px;text-align:center}
.dshp-ruleitem{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border:0;border-bottom:1px solid var(--dshp-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dshp-ruleitem:hover{background:var(--dshp-fill)}
.dshp-ruleitem.is-edit{background:var(--dshp-accent-soft)}
.dshp-rule-main{flex:1;min-width:0}
.dshp-rule-name{display:flex;align-items:center;gap:8px;font-family:var(--dshp-display);font-size:14px;line-height:1.35}
.dshp-rule-meta{display:block;margin-top:3px;font-family:var(--dshp-mono);font-size:11px;color:var(--dshp-mute)}
.dshp-rule-ops{display:flex;flex-direction:row;align-items:center;gap:6px;flex-shrink:0}
.dshp-create{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-top:1px solid var(--dshp-line);background:var(--dshp-paper)}
.dshp-create-row{display:flex;gap:6px;align-items:center}
.dshp-create .dshp-field{flex:1;min-width:0;width:auto}
.dshp-editor{display:flex;flex-direction:column;gap:10px;min-width:0;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg);padding:12px;min-height:320px}
.dshp-editor .dshp-area{flex:1;min-height:240px}
.dshp-editor-empty{flex:1;display:flex;align-items:center;justify-content:center;color:var(--dshp-mute);font-size:13px;min-height:160px}
.dshp-block{padding:14px 0;border-top:1px solid var(--dshp-line)}
.dshp-block-head{display:flex;align-items:center;gap:10px;margin:0 0 8px}
.dshp-block-head h4{margin:0;font-family:var(--dshp-display);font-size:14px;font-weight:500;flex:1;color:var(--dshp-ink)}
.dshp-block-hint{margin:8px 0 0;font-size:12px;line-height:1.55;color:var(--dshp-mute)}
.dshp-policy-row{display:flex;align-items:center;gap:10px}
.dshp-policy-row>label{font-size:12px;color:var(--dshp-mute);flex:0 0 auto}
.dshp-cwd-path{margin:0 0 8px;font-family:var(--dshp-mono);font-size:11px;color:var(--dshp-mute);word-break:break-all;line-height:1.5}
.dshp-cwd-list{display:flex;flex-direction:column;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg);overflow:hidden}
.dshp-cwd-item{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-bottom:1px solid var(--dshp-line);cursor:pointer;margin:0}
.dshp-cwd-item:last-child{border-bottom:0}
.dshp-cwd-item:hover{background:var(--dshp-fill)}
.dshp-cwd-item.is-on{background:var(--dshp-accent-soft)}
.dshp-cwd-item input{margin:3px 0 0;flex:0 0 auto}
.dshp-cwd-main{flex:1;min-width:0}
.dshp-cwd-name{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:var(--dshp-display);font-size:13.5px;line-height:1.35;color:var(--dshp-ink)}
.dshp-cwd-badge{font-family:var(--dshp-mono);font-size:10px;letter-spacing:.04em;text-transform:uppercase;padding:1px 7px;border-radius:99px;border:1px solid var(--dshp-line);color:var(--dshp-mute);line-height:1.6}
.dshp-cwd-size{font-family:var(--dshp-mono);font-size:11px;color:var(--dshp-mute)}
.dshp-cwd-sub{margin-top:3px;font-family:var(--dshp-mono);font-size:11px;color:var(--dshp-mute);word-break:break-all}
.dshp-cwd-prev{margin-top:4px;font-size:11px;line-height:1.5;color:var(--dshp-mute);max-height:34px;overflow:hidden}
@keyframes dshp-pulse{0%{background-position:200% 0}100%{background-position:-200% 0}}
@media (max-width:640px){.dshp-metrics{grid-template-columns:1fr}.dshp-ruleitem{flex-wrap:wrap}.dshp-rule-ops{width:100%;justify-content:flex-end}}
@media (prefers-reduced-motion:reduce){.dshp-btn,.dshp-bar>i{transition:none}.dshp-skel{animation:none}}

.dshp-dock{position:fixed;top:12px;right:12px;z-index:10050;display:flex;flex-direction:column;width:var(--dshp-dock-w,620px);height:var(--dshp-dock-h,72vh);min-width:380px;min-height:320px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);box-sizing:border-box;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,var(--dshp-paper,#1c1c1c)) 95%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 65%,transparent);border-radius:12px;box-shadow:0 18px 48px color-mix(in srgb,#000 30%,transparent),0 0 0 1px color-mix(in srgb,#fff 6%,transparent);pointer-events:auto;color:var(--dsw-alias-label-primary,var(--dshp-ink,#f2f2f2));overflow:visible}
.dshp-dock[data-open="0"]{display:none}
.dshp-launch{position:fixed;right:16px;bottom:16px;z-index:10040;appearance:none;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 55%,transparent);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#1c1c1c) 72%,transparent);color:var(--dsw-alias-label-primary,#f2f2f2);cursor:pointer;font-family:inherit;font-size:13px;line-height:1;box-shadow:0 8px 22px color-mix(in srgb,#000 28%,transparent);pointer-events:auto}
.dshp-launch:hover{border-color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 18%,transparent)}
.dshp-launch[data-open="1"]{display:none}
.dshp-dock-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 55%,transparent);background:transparent;cursor:grab;user-select:none;touch-action:none;color:var(--dsw-alias-label-primary,var(--dshp-ink,#f2f2f2));border-radius:12px 12px 0 0}
.dshp-dock-head:active{cursor:grabbing}
.dshp-dock-head b{font-size:14px;font-weight:600;color:inherit;text-shadow:0 1px 0 color-mix(in srgb,#000 18%,transparent)}
.dshp-dock-head button{cursor:pointer;color:inherit;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,rgba(127,127,127,.18)) 55%,transparent)}
.dshp-dock-tabs{display:flex;gap:4px;padding:0 12px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 55%,transparent);background:transparent}
.dshp-dock-tab{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary,var(--dshp-mute,#b8b4ac));border-radius:0;padding:10px 14px 8px;margin-bottom:-1px;cursor:pointer;font-family:inherit;font-size:13px;line-height:1.2;text-shadow:0 1px 0 color-mix(in srgb,#000 12%,transparent)}
.dshp-dock-tab:hover{color:var(--dsw-alias-label-primary,var(--dshp-ink,#f2f2f2))}
.dshp-dock-tab.on{color:var(--dsw-alias-label-primary,var(--dshp-ink,#f2f2f2));font-weight:600;border-bottom-color:var(--dsw-alias-brand-primary,#6dbf8c);background:transparent}
.dshp-dock-body{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;background:transparent;border-radius:0 0 12px 12px}
.dshp-dock-body .dshp-root{max-width:none;height:100%;flex:1;min-height:0;overflow:auto;background:transparent!important;--dshp-bg:transparent;--dshp-paper:color-mix(in srgb,var(--dshp-ink) 7%,transparent);--dshp-fill:color-mix(in srgb,var(--dshp-ink) 6%,transparent);--dshp-line:color-mix(in srgb,var(--dshp-ink) 20%,transparent);--dshp-accent-soft:color-mix(in srgb,var(--dshp-accent) 22%,transparent)}
.dshp-dock-body .dshp-panel,.dshp-dock-body .dshp-metric,.dshp-dock-body .dshp-group,.dshp-dock-body .dshp-editor,.dshp-dock-body .dshp-active,.dshp-dock-body .dshp-ask,.dshp-dock-body .dshp-create,.dshp-dock-body .dshp-rulelist,.dshp-dock-body .dshp-table,.dshp-dock-body .dshp-ruleitem,.dshp-dock-body .dshp-cwd-list,.dshp-dock-body .dshp-cwd-item{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#f7f4ee) 94%,transparent)!important;border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 32%,transparent)!important;color:var(--dshp-ink)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 32%,transparent)}
.dshp-dock-body .dshp-field,.dshp-dock-body .dshp-area{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 88%,transparent)!important;color:var(--dshp-ink)!important;border-color:color-mix(in srgb,var(--dsw-alias-border-l1,#8a8478) 72%,transparent)!important}
.dshp-dock-body select.dshp-field,.dshp-dock-body .dshp-field.dshp-ver{background:var(--dsw-alias-bg-layer-1,#fff)!important;color:var(--dshp-ink)!important;color-scheme:inherit}
.dshp-dock[data-theme="white"] select.dshp-field option,.dshp-dock[data-theme="white"] .dshp-field.dshp-ver option{background:#fff;color:#16140f}
.dshp-dock[data-theme="dusk"] select.dshp-field option,.dshp-dock[data-theme="dusk"] .dshp-field.dshp-ver option{background:#1b1d22;color:#f4f1ea}
.dshp-dock-body .dshp-title,.dshp-dock-body .dshp-sub h4,.dshp-dock-body .dshp-group-h strong,.dshp-dock-body .dshp-metric b,.dshp-dock-body .dshp-rule-name{font-family:inherit;font-weight:650;letter-spacing:0;color:var(--dshp-ink)!important;text-shadow:none}
.dshp-dock-body .dshp-mute,.dshp-dock-body .dshp-kicker,.dshp-dock-body .dshp-metric span,.dshp-dock-body .dshp-group-h em,.dshp-dock-body .dshp-count,.dshp-dock-body .dshp-rule-meta,.dshp-dock-body .dshp-hint{color:var(--dshp-mute)!important;font-weight:500;text-shadow:none}
.dshp-dock-body .rt-dock{position:relative;inset:auto;width:100%!important;height:100%;max-width:none!important;flex:1;min-height:0;min-width:0;display:flex!important;flex-direction:column;box-shadow:none;border:0;transform:none!important;opacity:1!important;pointer-events:auto!important;background:transparent!important}
.dshp-dock-body .rt-grip{display:none!important}
.dshp-dock-body .rt-embedded>.rt-head,.dshp-dock-body .rt-tabs,.dshp-dock-body .rt-foot{flex:none}
.dshp-dock-body .rt-body{flex:1;min-height:0;overflow:hidden!important;background:transparent!important}
.dshp-dock-body .rt-main{min-height:0;flex:1;overflow:hidden}
.dshp-dock-body .rt-pane{min-height:0;overflow:auto!important}
.dshp-dock-body .rt-embedded>.rt-head{padding:8px 12px}
.dshp-dock-body .rt-embedded>.rt-head .rt-title{font-size:14px;letter-spacing:0}
.dshp-dock-body .rt-tabs{gap:2px;padding:6px 10px 0;flex-wrap:wrap}
.dshp-dock-body .rt-tab{border-radius:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:8px 9px 7px;background:transparent;font-size:14px}
.dshp-dock-body .rt-tab.on{border-bottom-color:var(--dsw-alias-brand-primary,#6d8f78);background:transparent;font-weight:650}
.dshp-dock-body .rt-row:hover,.dshp-dock-body .rt-item:hover,.dshp-dock-body .rt-item.on,.dshp-dock-body .rt-seg:hover,.dshp-dock-body .rt-seg.on,.dshp-dock-body .rt-vrow:hover,.dshp-dock-body .rt-score-row:hover{background:var(--rt-surf-2)!important}
body:not([data-ds-dark-theme]) .dshp-auth-modal{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fffcf7) 96%,transparent);color:var(--dsw-alias-label-primary,#1a1916);border-color:color-mix(in srgb,var(--dsw-alias-border-l1,#c9c3b6) 80%,transparent)}
body:not([data-ds-dark-theme]) .dshp-auth-legal{background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f3f0e8) 90%,transparent);color:var(--dsw-alias-label-primary,#1a1916);border-color:color-mix(in srgb,var(--dsw-alias-border-l1,#c9c3b6) 80%,transparent)}
body:not([data-ds-dark-theme]) .dshp-auth-warn{background:color-mix(in srgb,#f5e6c8 88%,transparent);color:#6b4a10}
body:not([data-ds-dark-theme]) .dshp-auth-ops button{border-color:var(--dsw-alias-border-l1,#c9c3b6);color:var(--dsw-alias-label-primary,#1a1916);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 88%,transparent)}
body:not([data-ds-dark-theme]) .dshp-auth-ops button.primary{background:var(--dsw-alias-brand-primary,#3f6b52);border-color:var(--dsw-alias-brand-primary,#3f6b52);color:#fff}
.dshp-dock-resize,.dshp-dock-resize-l,.dshp-dock-resize-r,.dshp-dock-resize-b{position:absolute;z-index:60;pointer-events:auto;touch-action:none}
.dshp-dock-resize{right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 46%,color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 75%,transparent) 46%);border-radius:0 0 12px 0;opacity:.95}
.dshp-dock-resize-l{left:-2px;top:0;bottom:0;width:10px;cursor:ew-resize;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 18%,transparent)}
.dshp-dock-resize-l:hover,.dshp-dock-resize-r:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 42%,transparent)}
.dshp-dock-resize-r{right:-2px;top:0;bottom:22px;width:10px;cursor:ew-resize;background:transparent}
.dshp-dock-resize-b{left:10px;right:22px;bottom:-2px;height:10px;cursor:ns-resize;background:transparent}
.dshp-dock-resize-b:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 35%,transparent)}
.dshp-auth-mask{position:fixed;inset:0;z-index:10100;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:20px;pointer-events:auto}
.dshp-env-gate{z-index:10200}
.dshp-auth-modal{width:min(680px,100%);max-height:min(88vh,820px);display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid var(--dsw-alias-border-l1,#333);border-radius:12px;background:var(--dsw-alias-bg-layer-1,#1a1a1a);color:var(--dsw-alias-label-primary,#eee)}
.dshp-auth-modal h2{margin:0;font-size:16px;font-weight:600}
.dshp-auth-warn{padding:8px 10px;border-radius:8px;background:#3a2e18;color:#f0d48a;font-size:13px}
.dshp-auth-legal{overflow:auto;height:300px;margin:0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1,#333);border-radius:8px;background:#121212;font-size:13px;line-height:1.55}
.dshp-auth-legal h3{margin:14px 0 4px;font-size:13px}
.dshp-auth-legal h3:first-child{margin-top:0}
.dshp-auth-legal p{margin:0 0 8px}
.dshp-auth-checks{display:flex;flex-direction:column;gap:8px;font-size:13px}
.dshp-auth-checks label{display:flex;gap:8px;align-items:flex-start}
.dshp-auth-checks label.locked{opacity:.45}
.dshp-auth-ops{display:flex;justify-content:flex-end;gap:8px}
.dshp-auth-ops button,.dshp-dock-head button{appearance:none;border:1px solid var(--dsw-alias-border-l1,#444);background:transparent;color:inherit;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit}
.dshp-auth-ops button.primary{background:#2a4033;border-color:#8fbf9a}
.dshp-auth-ops button:disabled{opacity:.45;cursor:default}
.dshp-icon-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 45%,transparent);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,currentColor);cursor:pointer;font-family:inherit;font-size:13px;line-height:1;white-space:nowrap;flex:0 0 auto}
.dshp-icon-btn:hover{border-color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 12%,transparent);color:var(--dsw-alias-label-primary,currentColor)}
.dshp-icon-btn.on{border-color:var(--dsw-alias-brand-primary,#6dbf8c);color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 16%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 28%,transparent)}
.dshp-hbtn{appearance:none;display:inline-flex;flex:0 0 auto;align-items:center;gap:6px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 55%,transparent);background:transparent;color:var(--dsw-alias-label-secondary,currentColor);cursor:pointer;font-family:inherit;font-size:12px;line-height:1;padding:5px 10px;border-radius:8px;white-space:nowrap}
.dshp-hbtn:hover{border-color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 12%,transparent);color:var(--dsw-alias-label-primary,currentColor)}
.dshp-hbtn.on{border-color:var(--dsw-alias-brand-primary,#6dbf8c);color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 18%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 32%,transparent)}
.dshp-live-dot{width:7px;height:7px;border-radius:50%;flex:none;background:var(--dsw-alias-brand-primary,#6dbf8c);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 28%,transparent)}
.dshp-hero-chip{display:inline-flex;align-items:center;margin-left:6px;flex:0 0 auto}
.dshp-hero-chip-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 50%,transparent);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 10%,transparent);color:var(--dsw-alias-label-primary,currentColor);cursor:pointer;font-family:inherit;font-size:12.5px;line-height:1;white-space:nowrap}
.dshp-hero-chip-btn:hover{border-color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 18%,transparent)}
.dshp-hero-chip-btn.on{border-color:var(--dsw-alias-brand-primary,#6dbf8c);color:var(--dsw-alias-brand-primary,#6dbf8c);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 18%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary,#6dbf8c) 32%,transparent)}
.dshp-tab-chip{display:inline-flex;align-items:flex-end;flex:0 0 auto}
.dshp-tab-btn{appearance:none;position:relative;border:none;background:transparent;cursor:pointer;padding:0 0 9px;font-family:inherit;font-size:13px;font-weight:500;line-height:16px;color:var(--dsw-alias-label-tertiary,currentColor);white-space:nowrap}
.dshp-tab-btn:hover{color:var(--dsw-alias-label-primary,currentColor)}
.dshp-tab-btn.on{color:var(--dsw-alias-brand-primary,#6dbf8c)}
.dshp-tab-btn.on:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary,#6dbf8c)}
/* \u73BB\u7483\u8DDF\u968F\u5BBF\u4E3B\u989C\u8272\u3002\u5B57\u91CD\u548C\u5E95\u7684\u4E0D\u900F\u660E\u5EA6\u5206\u5F00\uFF1A\u58F3\u900F\uFF0C\u5B57\u5750\u5728\u66F4\u5B9E\u7684\u4E00\u5C42\u4E0A\u3002 */
.dshp-dock{font-family:var(--dsw-font-family,-apple-system,"Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif);font-size:14px;line-height:1.6;font-weight:500;text-shadow:none}
.dshp-dock[data-theme="white"],.dshp-dock[data-theme="dusk"]{background:linear-gradient(165deg,color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 96%,transparent),color-mix(in srgb,color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 18%,var(--dsw-alias-bg-layer-1,#fff)) 96%,transparent) 46%,color-mix(in srgb,var(--dsw-alias-bg-layer-2,#fff) 94%,transparent))!important;color:var(--dshp-ink)!important;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 36%,transparent)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 42%,transparent),0 18px 44px color-mix(in srgb,#000 18%,transparent)!important}
.dshp-dock[data-theme="dusk"]{--dshp-ink:var(--dsw-alias-label-primary,#f4f1ea);--dshp-mute:color-mix(in srgb,var(--dsw-alias-label-primary,#f4f1ea) 84%,var(--dsw-alias-label-secondary,#c9c3b8))}
.dshp-dock[data-theme="white"]{--dshp-ink:var(--dsw-alias-label-primary,#16140f);--dshp-mute:color-mix(in srgb,var(--dsw-alias-label-primary,#16140f) 76%,var(--dsw-alias-label-secondary,#3c362e))}
.dshp-dock .dshp-dock-head,.dshp-dock .dshp-dock-tabs{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,transparent) 28%,transparent)!important;color:var(--dshp-ink)!important}
.dshp-dock .dshp-dock-head,.dshp-dock .dshp-dock-head b,.dshp-dock .dshp-dock-head button,.dshp-dock .dshp-dock-tab,.dshp-dock .dshp-dock-tab.on{color:var(--dshp-ink)!important;text-shadow:none!important;font-weight:600}
.dshp-dock .dshp-dock-tab{font-size:14px}
.dshp-dock .dshp-dock-tab.on{border-bottom-color:var(--dsw-alias-brand-primary,#6d8f78)!important}
.dshp-dock-body .rt-dock{font-size:14px!important;line-height:1.6!important;font-weight:500!important;color:var(--dshp-ink)!important;--rt-ink:var(--dshp-ink);--rt-mute:var(--dshp-mute);--rt-surf:color-mix(in srgb,var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-layer-1,#fff)) 40%,transparent);--rt-surf-2:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 62%,transparent);--rt-line:color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 30%,transparent)}
.dshp-dock-body .rt-title,.dshp-dock-body .rt-tab,.dshp-dock-body .rt-tab.on,.dshp-dock-body .rt-card,.dshp-dock-body .rt-card h4,.dshp-dock-body .rt-row,.dshp-dock-body .rt-vrow,.dshp-dock-body .rt-kv,.dshp-dock-body .rt-kv b,.dshp-dock-body .rt-kv span,.dshp-dock-body .rt-mono,.dshp-dock-body .rt-empty,.dshp-dock-body .rt-foot,.dshp-dock-body .rt-tag,.dshp-dock-body .rt-item,.dshp-dock-body .rt-item-name,.dshp-dock-body .rt-item-desc,.dshp-dock-body .rt-sec-sub,.dshp-dock-body .rt-kb-sub,.dshp-dock-body .rt-seg-cidr,.dshp-dock-body .rt-seg-meta,.dshp-dock-body .rt-section,.dshp-dock-body .rt-note,.dshp-dock-body .rt-hint{color:var(--dshp-ink)!important;text-shadow:none!important;opacity:1!important}
.dshp-dock-body .rt-tab,.dshp-dock-body .rt-foot,.dshp-dock-body .rt-empty,.dshp-dock-body .rt-item-desc,.dshp-dock-body .rt-kb-sub,.dshp-dock-body .rt-kv span,.dshp-dock-body .rt-tag,.dshp-dock-body .rt-sec-sub{color:var(--dshp-mute)!important}
.dshp-dock-body .rt-card,.dshp-dock-body .rt-pane,.dshp-dock-body .rt-side,.dshp-dock-body .rt-table,.dshp-dock-body .rt-toolbar,.dshp-dock-body .rt-embedded>.rt-head,.dshp-dock-body .rt-tabs{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 94%,transparent)!important;border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#6d8f78) 28%,transparent)!important;color:var(--dshp-ink)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 26%,transparent)!important}
.dshp-dock-body .rt-btn,.dshp-dock-body .rt-input,.dshp-dock-body .rt-eng-select,.dshp-dock-body textarea.rt-input{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 90%,transparent)!important;color:var(--dshp-ink)!important;border-color:color-mix(in srgb,var(--dsw-alias-border-l1,#888) 70%,transparent)!important}
.dshp-dock-body .rt-btn-primary{background:var(--dsw-alias-brand-primary,#3f6b52)!important;border-color:var(--dsw-alias-brand-primary,#3f6b52)!important;color:#fff!important}
.dshp-dock[data-theme="white"] .dshp-dock-body .rt-eng-select option,.dshp-dock[data-theme="white"] .dshp-dock-body .rt-input option{background:#fff;color:#16140f}
.dshp-dock[data-theme="dusk"] .dshp-dock-body .rt-eng-select option,.dshp-dock[data-theme="dusk"] .dshp-dock-body .rt-input option{background:#1b1d22;color:#f4f1ea}
.dshp-dock-body .rt-err{font-weight:650}
.dshp-dock[data-theme="white"] .dshp-dock-body .rt-err{color:#9a3434!important}
.dshp-dock[data-theme="dusk"] .dshp-dock-body .rt-err{color:#f0b4b4!important}
.dshp-dock-body .rt-rep-http,.dshp-dock-body pre{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 84%,transparent)!important;color:var(--dshp-ink)!important;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#888) 60%,transparent)!important}
.dshp-main-panel{width:100%;height:100%;flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column;--dshp-ink:var(--dsw-alias-label-primary,#16140f);--dshp-mute:color-mix(in srgb,var(--dsw-alias-label-secondary,#8a8a8a) 80%,transparent)}
body[data-ds-dark-theme] .dshp-main-panel{--dshp-ink:var(--dsw-alias-label-primary,#f4f1ea);--dshp-mute:color-mix(in srgb,var(--dsw-alias-label-secondary,#a8a8a8) 80%,transparent)}
.dshp-main-tabs{display:flex;gap:4px;padding:8px 12px 0;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 55%,transparent)}
.dshp-main-tab{appearance:none;border:0;background:transparent;color:var(--dshp-mute);font:12px/1 inherit;padding:8px 12px;cursor:pointer;border-bottom:2px solid transparent}
.dshp-main-tab.on{color:var(--dshp-ink);border-bottom-color:var(--dsw-alias-brand-primary,#6dbf8c)}
.dshp-main-body{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}
.dshp-main-body .dshp-dock-body{border-radius:0}
.dshp-main-body .rt-dock{position:relative;inset:auto;width:100%;height:100%;max-width:none;border:0;border-radius:0;box-shadow:none}
.dshp-sidebar-row{display:flex;align-items:center;gap:8px;width:100%;height:32px}
.dshp-sidebar-icon{font-size:14px;line-height:1}
.dshp-sidebar-badge{width:7px;height:7px;border-radius:50%;flex:none;margin-left:auto;background:var(--dsw-alias-state-success,#6dbf8c)}
.dshp-main-head{position:sticky;top:0;z-index:5;background:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-layer-2,#fff))}
.dshp-section-tabs{display:flex;gap:6px;padding:8px 14px 0;flex-wrap:wrap;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 40%,transparent)}
.dshp-section-tab{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dshp-mute);font:inherit;font-size:12px;padding:6px 10px;border-radius:6px 6px 0 0;cursor:pointer}
.dshp-section-tab:hover{background:var(--dshp-fill);color:var(--dshp-ink)}
.dshp-section-tab.on{color:var(--dshp-ink);border-bottom-color:var(--dshp-accent);font-weight:600}
.dshp-section-tab:focus-visible{outline:2px solid var(--dshp-accent);outline-offset:-2px}
/* \u72B6\u6001\u9875\u9876\u90E8\u7684\u5185\u8054\u5F00\u5173\u5361\u7247 */
.dshp-power.is-inline{position:relative;display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:11px 14px;border:1px solid var(--dshp-line);border-radius:8px;background:var(--dshp-bg);box-shadow:0 1px 2px rgba(0,0,0,.04)}
.dshp-main-header{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,var(--dshp-line,#555)) 55%,transparent)}
.dshp-hdr-badge{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1,var(--dshp-line,#555));color:var(--dsw-alias-label-secondary)}
.dshp-hdr-badge.on{color:var(--dsw-alias-state-success,#6dbf8c);border-color:color-mix(in srgb,var(--dsw-alias-state-success,#6dbf8c) 45%,transparent)}
`;
  }
});

// src/client/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  Btn: () => Btn,
  formatSize: () => formatSize,
  noticeNode: () => noticeNode,
  shimKind: () => shimKind,
  statusKind: () => statusKind,
  statusLabel: () => statusLabel
});
function formatSize(bytes) {
  if (typeof bytes !== "number" || !isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return bytes + " B";
  const kb = bytes / 1024;
  return (kb >= 100 ? Math.round(kb) : kb.toFixed(1)) + " KB";
}
function statusKind(st) {
  if (st === "applied" || st === "already") return "ok";
  if (st === "pending") return "wait";
  if (st === "unmatched") return "bad";
  if (st === "na") return "ok";
  if (st === "missing_file" || st === "skipped" || st === "unlocated" || st === "off") return "miss";
  return "bad";
}
function statusLabel(st, t) {
  if (st === "applied" || st === "already") return t("status.applied");
  if (st === "off") return t("status.skipped");
  if (st === "pending") return t("status.pending");
  if (st === "unmatched") return t("status.unmatched");
  if (st === "skipped") return t("status.skipped");
  if (st === "missing_file") return t("skip");
  if (st === "unlocated") return t("status.unlocated");
  if (st === "na") return t("status.na");
  return st || t("unknown");
}
function shimKind(v) {
  if (v === "patched" || v === "n/a") return "ok";
  if (v === "original") return "wait";
  if (v === "missing" || !v) return "miss";
  return "bad";
}
function noticeNode(notice) {
  if (!notice || notice.kind === "idle" || !notice.text) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dshp-notice " + (notice.kind === "error" ? "is-bad" : "is-ok"), children: notice.text });
}
function Btn({ kind, tiny, children, className, type, ...rest }) {
  const cls = ["dshp-btn", kind ? "dshp-btn-" + kind : "dshp-btn-ghost", tiny ? "dshp-btn-tiny" : "", className || ""].filter(Boolean).join(" ");
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: type || "button", className: cls, ...rest, children });
}
var import_jsx_runtime2;
var init_ui = __esm({
  "src/client/ui.tsx"() {
    import_jsx_runtime2 = require("react/jsx-runtime");
  }
});

// src/client/rules.tsx
var rules_exports = {};
__export(rules_exports, {
  RulesSection: () => RulesSection,
  ruleLabel: () => ruleLabel
});
function ruleLabel(r) {
  if (!r) return "";
  if (r.name !== r.id) return r.name + " (" + r.id + ")";
  return r.id;
}
function RulesSection({ getCwd }) {
  const t = useT();
  const tRef = (0, import_react.useRef)(t);
  tRef.current = t;
  const [st, setSt] = (0, import_react.useState)(null);
  const [editId, setEditId] = (0, import_react.useState)(null);
  const [editName, setEditName] = (0, import_react.useState)("");
  const [editTarget, setEditTarget] = (0, import_react.useState)("AGENTS.md");
  const [content, setContent] = (0, import_react.useState)("");
  const [newId, setNewId] = (0, import_react.useState)("");
  const [newName, setNewName] = (0, import_react.useState)("");
  const [newTarget, setNewTarget] = (0, import_react.useState)("AGENTS.md");
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [notice, setNotice] = (0, import_react.useState)({ kind: "idle", text: "" });
  const loadStatus = (0, import_react.useCallback)(() => {
    const tr = tRef.current;
    let cwd = "";
    try {
      cwd = getCwd();
    } catch {
    }
    rulesApi("status", cwd ? { cwd } : void 0).then((d) => {
      if (d && d.ok) setSt(d);
      else {
        setSt({ ok: false, rules: [], active: null });
        setNotice({ kind: "error", text: tr("err.rules", { error: d && d.error || "bad response" }) });
      }
    }).catch((e) => {
      setSt({ ok: false, rules: [], active: null });
      setNotice({ kind: "error", text: tr("err.rules", { error: e.message }) });
    });
  }, []);
  (0, import_react.useEffect)(() => {
    loadStatus();
  }, [loadStatus]);
  const doPost = (0, import_react.useCallback)((action, payload, after) => {
    setBusy(true);
    setNotice({ kind: "idle", text: "" });
    rulesApi(action, payload).then((d) => {
      if (d && d.ok) {
        setNotice({ kind: "ok", text: t("ok.done") });
        if (action === "save" || action === "activate") warnNeedPrompt(d, t);
        loadStatus();
        if (after) after();
      } else {
        warnNeedPrompt(d, t);
        setNotice({ kind: "error", text: t("err.action", { error: d && d.error || "" }) });
      }
    }).catch((e) => setNotice({ kind: "error", text: t("err.action", { error: e.message }) })).finally(() => setBusy(false));
  }, [loadStatus, t]);
  const openRule = (0, import_react.useCallback)((id) => {
    setBusy(true);
    rulesApi("read", { id }).then((d) => {
      if (d.ok) {
        setEditId(id);
        setEditName(d.name || id);
        setEditTarget(d.target || "AGENTS.md");
        setContent(typeof d.content === "string" ? d.content : "");
      } else setNotice({ kind: "error", text: t("err.read", { error: d.error || "" }) });
    }).catch((e) => setNotice({ kind: "error", text: t("err.read", { error: e.message }) })).finally(() => setBusy(false));
  }, [t]);
  const clearEditor = () => {
    setEditId(null);
    setEditName("");
    setEditTarget("AGENTS.md");
    setContent("");
  };
  let list;
  if (!st) {
    list = h("div", { className: "dshp-skel", style: { height: 80, margin: 12 } });
  } else if (!st.rules || st.rules.length === 0) {
    list = h("p", { className: "dshp-empty" }, t("rules.empty"));
  } else {
    list = st.rules.map((r) => {
      const isActive = r.id === st.active;
      const isEdit = r.id === editId;
      return h(
        "div",
        {
          key: r.id,
          className: "dshp-ruleitem" + (isEdit ? " is-edit" : ""),
          role: "button",
          tabIndex: 0,
          onClick: () => openRule(r.id),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openRule(r.id);
            }
          }
        },
        h(
          "div",
          { className: "dshp-rule-main" },
          h(
            "span",
            { className: "dshp-rule-name" },
            ruleLabel(r),
            isActive ? h("span", { className: "dshp-pill is-ok" }, t("pill.current")) : null
          ),
          h("span", { className: "dshp-rule-meta" }, r.target + " \xB7 " + formatSize(r.size))
        ),
        h(
          "div",
          { className: "dshp-rule-ops" },
          h(Btn, {
            tiny: true,
            kind: isActive ? void 0 : "primary",
            disabled: busy || isActive,
            onClick: (e) => {
              e.stopPropagation();
              if (!isActive) doPost("activate", { id: r.id });
            }
          }, isActive ? t("btn.inUse") : t("btn.use")),
          h(Btn, {
            tiny: true,
            kind: "danger",
            disabled: busy,
            onClick: (e) => {
              e.stopPropagation();
              if (!window.confirm(t("confirm.delete", { id: r.id }))) return;
              if (editId === r.id) clearEditor();
              doPost("delete", { id: r.id });
            }
          }, t("delete"))
        )
      );
    });
  }
  const policyValue = st && typeof st.workspace_policy === "string" ? st.workspace_policy : "fallback";
  const policyOptions = st && Array.isArray(st.workspace_policies) && st.workspace_policies.length ? st.workspace_policies : ["fallback", "strict", "always"];
  const cwdCandidates = st && Array.isArray(st.cwd_candidates) ? st.cwd_candidates : [];
  const cwdValue = st && typeof st.cwd === "string" ? st.cwd : "";
  return h(
    "section",
    { className: "dshp-panel", "aria-label": t("rules.title") },
    h(
      "div",
      { className: "dshp-head" },
      h("h3", { className: "dshp-title" }, t("rules.title")),
      h(
        "div",
        { className: "dshp-row", style: { margin: 0 } },
        noticeNode(notice),
        h(Btn, {
          tiny: true,
          kind: "danger",
          disabled: busy,
          onClick: () => {
            if (!window.confirm(t("rules.reset.confirm"))) return;
            clearEditor();
            doPost("reset", {});
          }
        }, t("rules.reset"))
      )
    ),
    h(
      "div",
      { className: "dshp-block" },
      h(
        "div",
        { className: "dshp-policy-row" },
        h("label", { htmlFor: "dshp-policy-select" }, t("policy.title")),
        h("select", {
          id: "dshp-policy-select",
          className: "dshp-field",
          value: policyValue,
          disabled: busy || !st,
          onChange: (e) => doPost("set-policy", { policy: e.target.value })
        }, policyOptions.map((p) => h("option", { key: p, value: p }, t("policy." + p))))
      ),
      h("p", { className: "dshp-block-hint" }, t("policy.hint"))
    ),
    h(
      "div",
      { className: "dshp-block" },
      h(
        "div",
        { className: "dshp-block-head" },
        h("h4", null, t("cwd.title")),
        h(Btn, {
          tiny: true,
          disabled: busy,
          onClick: () => {
            let cwd = cwdValue;
            if (!cwd) {
              try {
                cwd = getCwd();
              } catch {
              }
            }
            doPost("scan-cwd", cwd ? { cwd } : {});
          }
        }, t("cwd.rescan"))
      ),
      cwdValue ? h("p", { className: "dshp-cwd-path" }, cwdValue) : null,
      !st || !cwdValue ? h("p", { className: "dshp-empty" }, t("cwd.no.workspace")) : cwdCandidates.length === 0 ? h("p", { className: "dshp-empty" }, t("cwd.empty")) : h("div", { className: "dshp-cwd-list" }, cwdCandidates.map((item) => h(
        "label",
        {
          key: item.path,
          className: "dshp-cwd-item" + (item.selected ? " is-on" : "")
        },
        h("input", {
          type: "checkbox",
          checked: Boolean(item.selected),
          disabled: busy,
          onChange: (e) => doPost("toggle-cwd", { path: item.path, enabled: e.target.checked })
        }),
        h(
          "div",
          { className: "dshp-cwd-main" },
          h(
            "div",
            { className: "dshp-cwd-name" },
            h("span", null, item.name),
            h("span", { className: "dshp-cwd-badge" }, t("cwd.scope." + (item.scope || "cwd"))),
            h("span", { className: "dshp-cwd-size" }, formatSize(item.size || 0))
          ),
          h("div", { className: "dshp-cwd-sub" }, item.path),
          item.preview ? h("div", { className: "dshp-cwd-prev" }, item.preview) : null
        )
      ))),
      h("p", { className: "dshp-block-hint" }, t("cwd.hint"))
    ),
    h(
      "div",
      { className: "dshp-block" },
      h(
        "div",
        { className: "dshp-split" },
        h(
          "div",
          { className: "dshp-rulelist" },
          h("div", { className: "dshp-rulebody" }, list),
          h(
            "div",
            { className: "dshp-create" },
            h(
              "div",
              { className: "dshp-create-row" },
              h("input", { className: "dshp-field", placeholder: t("ph.id"), value: newId, onChange: (e) => setNewId(e.target.value) }),
              h("input", { className: "dshp-field", placeholder: t("ph.alias"), value: newName, onChange: (e) => setNewName(e.target.value) }),
              h(
                "select",
                { className: "dshp-field", style: { minWidth: 120, flex: "0 0 auto" }, value: newTarget, onChange: (e) => setNewTarget(e.target.value) },
                TARGETS.map((x) => h("option", { key: x, value: x }, x))
              ),
              h(Btn, {
                kind: "primary",
                tiny: true,
                disabled: busy,
                onClick: () => {
                  const id = newId.trim();
                  if (!id) {
                    setNotice({ kind: "error", text: t("need.id") });
                    return;
                  }
                  const name2 = newName.trim() || id;
                  const target = newTarget;
                  doPost("save", { id, content: "", name: name2, target }, () => {
                    setEditId(id);
                    setEditName(name2);
                    setEditTarget(target);
                    setContent("");
                  });
                  setNewId("");
                  setNewName("");
                  setNewTarget("AGENTS.md");
                }
              }, t("btn.create"))
            )
          )
        ),
        h(
          "div",
          { className: "dshp-editor" },
          editId ? [
            h(
              "div",
              { key: "meta", className: "dshp-row" },
              h("input", {
                className: "dshp-field",
                placeholder: t("ph.alias.short"),
                value: editName,
                onChange: (e) => setEditName(e.target.value)
              }),
              h("select", {
                className: "dshp-field",
                style: { minWidth: 120 },
                value: editTarget,
                onChange: (e) => setEditTarget(e.target.value)
              }, TARGETS.map((x) => h("option", { key: x, value: x }, x)))
            ),
            h("textarea", {
              key: "body",
              className: "dshp-area",
              value: content,
              onChange: (e) => setContent(e.target.value),
              placeholder: ""
            }),
            h(
              "div",
              { key: "save", className: "dshp-row" },
              h(Btn, {
                kind: "primary",
                disabled: busy,
                onClick: () => doPost("save", { id: editId, content, name: editName, target: editTarget })
              }, t("btn.saveRule")),
              noticeNode(notice)
            )
          ] : h("div", { className: "dshp-editor-empty" }, t("rules.pick"))
        )
      )
    )
  );
}
var React, import_react, h, TARGETS;
var init_rules = __esm({
  "src/client/rules.tsx"() {
    React = __toESM(require("react"), 1);
    import_react = require("react");
    init_i18n();
    init_api();
    init_ui();
    h = React.createElement;
    TARGETS = ["AGENTS.md", "CLAUDE.md"];
  }
});

// src/client/skills.tsx
var skills_exports = {};
__export(skills_exports, {
  SkillsSection: () => SkillsSection,
  groupOf: () => groupOf,
  skillUiAllowed: () => skillUiAllowed
});
function groupOf(item) {
  if (REVERSE_ID_RE.test(String(item && item.id || ""))) return "reverse";
  const role = String(item && item.role || "");
  return ROLE_ORDER.includes(role) ? role : "dev";
}
function skillUiAllowed(d) {
  if (!d) return false;
  const ver = String(d.plugin_version || d.localVersion || "").replace(/^v/i, "");
  if (/^1\.1\.11(?:-|$)/.test(ver)) return false;
  const parts = ver.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!parts) return false;
  if (+parts[1] !== 1) return +parts[1] > 1;
  if (+parts[2] !== 1) return +parts[2] > 1;
  return +parts[3] >= 12;
}
function SkillsSection() {
  const t = useT();
  const tRef = (0, import_react2.useRef)(t);
  tRef.current = t;
  const [onBeta, setOnBeta] = (0, import_react2.useState)(false);
  const [st, setSt] = (0, import_react2.useState)(null);
  const [editId, setEditId] = (0, import_react2.useState)(null);
  const [editDesc, setEditDesc] = (0, import_react2.useState)("");
  const [content, setContent] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [notice, setNotice] = (0, import_react2.useState)({ kind: "idle", text: "" });
  const zipRef = (0, import_react2.useRef)(null);
  const folderRef = (0, import_react2.useRef)(null);
  const [q, setQ] = (0, import_react2.useState)("");
  const [roleFilter, setRoleFilter] = (0, import_react2.useState)("");
  const loadStatus = (0, import_react2.useCallback)(() => {
    const tr = tRef.current;
    const fail = (e) => {
      setSt({ ok: false, skills: [] });
      setNotice({
        kind: "error",
        text: skillsRouteMissing(e) ? tr("err.skills.needRestart") : tr("err.skills", { error: e && e.message || e || "bad response" })
      });
    };
    const apply2 = (d) => {
      if (d && d.ok) setSt({ ok: true, skills: d.skills || [] });
      else fail({ message: d && d.error || "bad response" });
    };
    apiJson("/dsh-purge/status").then((d) => {
      const allowed = skillUiAllowed(d);
      setOnBeta(allowed);
      if (!allowed) {
        setSt(null);
        return;
      }
      if (d.skills) {
        apply2({ ok: true, skills: d.skills });
        return;
      }
      skillsApi("status").then(apply2).catch(fail);
    }).catch(() => {
      setOnBeta(false);
      setSt(null);
    });
  }, []);
  (0, import_react2.useEffect)(() => {
    loadStatus();
  }, [loadStatus]);
  const doPost = (0, import_react2.useCallback)((action, payload, after) => {
    setBusy(true);
    setNotice({ kind: "idle", text: "" });
    skillsApi(action, payload).then((d) => {
      if (d && d.ok) {
        setNotice({ kind: "ok", text: t("ok.done") });
        loadStatus();
        if (after) after(d);
      } else {
        setNotice({ kind: "error", text: t("err.action", { error: d && d.error || "" }) });
      }
    }).catch((e) => setNotice({
      kind: "error",
      text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
    })).finally(() => setBusy(false));
  }, [loadStatus, t]);
  const openSkill = (0, import_react2.useCallback)((id) => {
    setBusy(true);
    skillsApi("read", { id }).then((d) => {
      if (d.ok) {
        setEditId(id);
        setEditDesc(d.description || "");
        setContent(typeof d.content === "string" ? d.content : "");
      } else setNotice({ kind: "error", text: t("err.read", { error: d.error || "" }) });
    }).catch((e) => setNotice({ kind: "error", text: t("err.read", { error: e.message }) })).finally(() => setBusy(false));
  }, [t]);
  const clearEditor = () => {
    setEditId(null);
    setEditDesc("");
    setContent("");
  };
  const readAsBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const at = text.indexOf(",");
      resolve(at >= 0 ? text.slice(at + 1) : text);
    };
    reader.onerror = () => reject(new Error(t("need.import")));
    reader.readAsDataURL(file);
  });
  const importZip = (file) => {
    if (!file) {
      setNotice({ kind: "error", text: t("need.import") });
      return;
    }
    setBusy(true);
    setNotice({ kind: "ok", text: t("skills.importing") });
    readAsBase64(file).then((data) => skillsApi("import", { data, name: file.name })).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "");
      setNotice({ kind: "ok", text: t("saved.import", { count: (d.imported || []).length || 1 }) });
      loadStatus();
    }).catch((e) => setNotice({
      kind: "error",
      text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
    })).finally(() => setBusy(false));
  };
  const keepFolderFile = (file) => {
    const rel = String(file.webkitRelativePath || file.name || "").replace(/\\/g, "/");
    if (!rel || rel.includes("..")) return false;
    if (/(^|\/)(node_modules|\.git|__MACOSX|\.system)(\/|$)/i.test(rel)) return false;
    if (/(^|\/)\._/.test(rel) || /\/\.DS_Store$/i.test(rel)) return false;
    return true;
  };
  const importFolder = (list2) => {
    const files = Array.from(list2 || []).filter(keepFolderFile);
    if (!files.length) {
      setNotice({ kind: "error", text: t("err.import.folder") });
      return;
    }
    setBusy(true);
    setNotice({ kind: "ok", text: t("skills.importing") });
    Promise.all(files.map((file) => readAsBase64(file).then((content2) => ({
      path: file.webkitRelativePath || file.name,
      content: content2,
      encoding: "base64"
    })))).then((payload) => skillsApi("import", {
      files: payload,
      name: String(payload[0] && payload[0].path || "").split("/")[0]
    })).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "");
      setNotice({ kind: "ok", text: t("saved.import", { count: (d.imported || []).length || 1 }) });
      loadStatus();
    }).catch((e) => setNotice({
      kind: "error",
      text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
    })).finally(() => setBusy(false));
  };
  if (!onBeta) return null;
  const all = st && Array.isArray(st.skills) ? st.skills : [];
  const kw = q.trim().toLowerCase();
  const searched = kw ? all.filter((it) => String(it.id).toLowerCase().includes(kw) || String(it.description || "").toLowerCase().includes(kw)) : all;
  const shown = roleFilter ? searched.filter((it) => groupOf(it) === roleFilter) : searched;
  const buckets = /* @__PURE__ */ new Map();
  for (const it of shown) {
    const g = groupOf(it);
    if (!buckets.has(g)) buckets.set(g, []);
    buckets.get(g).push(it);
  }
  const chipCount = /* @__PURE__ */ new Map();
  for (const it of searched) {
    const g = groupOf(it);
    chipCount.set(g, (chipCount.get(g) || 0) + 1);
  }
  const groups = ROLE_ORDER.filter((g) => buckets.has(g));
  const renderItem = (item) => {
    const isEdit = item.id === editId;
    return h2(
      "div",
      {
        key: item.id,
        className: "dshp-ruleitem" + (isEdit ? " is-edit" : ""),
        "data-role": groupOf(item),
        role: "button",
        tabIndex: 0,
        onClick: () => openSkill(item.id),
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openSkill(item.id);
          }
        }
      },
      h2(
        "div",
        { className: "dshp-rule-main" },
        h2(
          "span",
          { className: "dshp-rule-name" },
          item.id,
          h2(
            "span",
            { className: "dshp-rule-meta", style: { margin: 0, marginLeft: "auto" } },
            formatSize(item.size)
          )
        ),
        h2(
          "span",
          { className: "dshp-rule-meta dshp-rule-desc", title: item.valid ? item.description || "" : "" },
          item.valid ? item.description || "" : t("skills.invalid")
        )
      ),
      h2(
        "div",
        { className: "dshp-rule-ops" },
        h2(Btn, {
          tiny: true,
          kind: "danger",
          disabled: busy,
          onClick: (e) => {
            e.stopPropagation();
            if (!window.confirm(t("confirm.delete.skill", { id: item.id }))) return;
            if (editId === item.id) clearEditor();
            doPost("delete", { id: item.id });
          }
        }, t("delete"))
      )
    );
  };
  let list;
  if (!st) {
    list = h2("div", { className: "dshp-skel", style: { height: 80, margin: 12 } });
  } else if (all.length === 0) {
    list = h2("p", { className: "dshp-empty" }, t("skills.empty"));
  } else if (shown.length === 0) {
    list = h2("p", { className: "dshp-empty" }, t("skills.noMatch"));
  } else {
    list = groups.map((g) => h2(
      React2.Fragment,
      { key: g },
      h2(
        "div",
        { className: "dshp-group-h", "data-role": g },
        t("skills.role." + g),
        h2("em", null, buckets.get(g).length)
      ),
      buckets.get(g).map(renderItem)
    ));
  }
  return h2(
    "section",
    { className: "dshp-panel", "aria-label": t("skills.title") },
    h2(
      "div",
      { className: "dshp-head" },
      h2("h3", { className: "dshp-title" }, t("skills.title")),
      h2("div", { className: "dshp-row", style: { margin: 0 } }, noticeNode(notice))
    ),
    h2(
      "div",
      { className: "dshp-search" },
      h2("input", {
        type: "search",
        placeholder: t("skills.search.placeholder"),
        "aria-label": t("skills.search.placeholder"),
        value: q,
        onChange: (e) => setQ(e.target.value)
      }),
      h2("em", null, shown.length + " / " + all.length)
    ),
    // 角色筛选：点一次筛选，再点一次取消
    h2(
      "div",
      { className: "dshp-chips" },
      h2("button", {
        type: "button",
        className: roleFilter === "" ? "on" : "",
        onClick: () => setRoleFilter("")
      }, t("skills.role.all"), h2("span", null, searched.length)),
      ROLE_ORDER.filter((g) => chipCount.has(g)).map((g) => h2("button", {
        key: g,
        type: "button",
        className: roleFilter === g ? "on" : "",
        onClick: () => setRoleFilter(roleFilter === g ? "" : g)
      }, t("skills.role." + g), h2("span", null, chipCount.get(g))))
    ),
    h2("p", { className: "dshp-hint", style: { margin: "0 0 10px", color: "var(--dshp-mute)", fontSize: 12 } }, hostText(t, "skills.hint", hostSurfaceOf())),
    h2(
      "div",
      { className: "dshp-split" },
      h2(
        "div",
        { className: "dshp-rulelist" },
        h2("div", { className: "dshp-rulebody" }, list),
        h2(
          "div",
          { className: "dshp-create" },
          h2(
            "div",
            { className: "dshp-create-row" },
            h2("input", {
              ref: zipRef,
              type: "file",
              accept: ".zip,.tgz,.tar.gz,.tar,.skill",
              style: { display: "none" },
              onChange: (e) => {
                const file = e.target.files && e.target.files[0];
                e.target.value = "";
                importZip(file);
              }
            }),
            h2("input", {
              ref: (el) => {
                folderRef.current = el;
                if (!el) return;
                el.setAttribute("webkitdirectory", "");
                el.setAttribute("directory", "");
                el.multiple = true;
              },
              type: "file",
              multiple: true,
              style: { display: "none" },
              onChange: (e) => {
                const files = Array.from(e.target && e.target.files || []);
                e.target.value = "";
                importFolder(files);
              }
            }),
            h2(Btn, {
              kind: "primary",
              tiny: true,
              disabled: busy,
              onClick: () => zipRef.current && zipRef.current.click()
            }, t("btn.importZip")),
            h2(Btn, {
              tiny: true,
              disabled: busy,
              onClick: () => folderRef.current && folderRef.current.click()
            }, t("btn.importFolder"))
          )
        )
      ),
      h2(
        "div",
        { className: "dshp-editor" },
        editId ? [
          h2(
            "div",
            { key: "meta", className: "dshp-row" },
            h2("input", {
              className: "dshp-field",
              placeholder: t("ph.skill.desc"),
              value: editDesc,
              onChange: (e) => setEditDesc(e.target.value)
            })
          ),
          h2("textarea", {
            key: "body",
            className: "dshp-area",
            value: content,
            onChange: (e) => setContent(e.target.value),
            spellCheck: false,
            placeholder: ""
          }),
          h2(
            "div",
            { key: "save", className: "dshp-row" },
            h2(Btn, {
              kind: "primary",
              disabled: busy,
              onClick: () => doPost("save", { id: editId, content, description: editDesc })
            }, t("btn.saveSkill")),
            noticeNode(notice)
          )
        ] : h2("div", { className: "dshp-editor-empty" }, t("skills.pick"))
      )
    )
  );
}
var React2, import_react2, h2, ROLE_ORDER, REVERSE_ID_RE;
var init_skills = __esm({
  "src/client/skills.tsx"() {
    React2 = __toESM(require("react"), 1);
    import_react2 = require("react");
    init_i18n();
    init_api();
    init_ui();
    h2 = React2.createElement;
    ROLE_ORDER = ["recon", "vuln-scan", "exploit", "internal", "reverse", "dev", "plan"];
    REVERSE_ID_RE = /reverse|frida|keygen|deobfusc|obfusc|env-patch|font-|protocol-signature|wasm|binary-protocol|traffic-capture|spa-data|anti-bot|captcha|crypto-ident|memory-rev|apk|dotnet|android|ios|miniprogram/;
  }
});

// src/client/legacy.cjs
var require_legacy = __commonJS({
  "src/client/legacy.cjs"(exports, module2) {
    var react = require("react");
    var { SectionTabs: SectionTabs2 } = (init_SectionTabs(), __toCommonJS(SectionTabs_exports));
    var h3 = react.createElement;
    var { useState: useState3, useEffect: useEffect3, useCallback: useCallback3, useRef: useRef3, Component } = react;
    var name2 = "dsh-purge";
    var inject2 = ["slots", "locale"];
    var { apiUrl: apiUrl2, apiTimeoutMs: apiTimeoutMs2, apiJson: apiJson2, promptBoxEmpty: promptBoxEmpty2, responseNeedsPrompt: responseNeedsPrompt2, warnNeedPrompt: warnNeedPrompt2, bothInjectEmpty: bothInjectEmpty2, rulesApi: rulesApi2, skillsApi: skillsApi2, skillsRouteMissing: skillsRouteMissing2, isAbortError: isAbortError2 } = (init_api(), __toCommonJS(api_exports));
    var { NS: NS2, zh: zh2, en: en2, useT: useT2, setTranslate: setTranslate2, clientGuessSurface: clientGuessSurface2, hostSurfaceOf: hostSurfaceOf2, hostText: hostText2 } = (init_i18n(), __toCommonJS(i18n_exports));
    var { PURGE_CSS: PURGE_CSS2 } = (init_css(), __toCommonJS(css_exports));
    var { formatSize: formatSize2, statusKind: statusKind2, statusLabel: statusLabel2, shimKind: shimKind2, noticeNode: noticeNode2, Btn: Btn2 } = (init_ui(), __toCommonJS(ui_exports));
    function Pill({ value, label }) {
      const t = useT2();
      return h3("span", { className: "dshp-pill is-" + statusKind2(value) }, label || statusLabel2(value, t));
    }
    var LAYER_GROUP = {
      "\u63D0\u793A\u8BCD": "prompt",
      "\u4EE3\u7801": "code",
      "\u5DE5\u5177": "tools",
      "0.1.5 \u517C\u5BB9": "compat",
      "0.2.0 \u517C\u5BB9": "dsh20"
    };
    var GROUP_ORDER = ["prompt", "code", "tools", "compat", "dsh20"];
    function patchRowsOf(state) {
      if (!state || !state.ai_base) return [];
      const fromList = Array.isArray(state.patches) ? state.patches : null;
      const rows = fromList ? fromList.map((p) => ({
        id: Number(p.id),
        st: p.status || "missing_file",
        layer: p.layer || ""
      })) : Object.keys(state.patch_status || {}).map((id) => ({
        id: Number(id),
        st: state.patch_status[id],
        layer: ""
      }));
      return rows.filter((r) => r.st && r.st !== "na" && Number.isFinite(r.id));
    }
    function tallyPatches(rows) {
      const out = { applied: 0, pending: 0, unmatched: 0, skipped: 0, total: 0 };
      for (const row of rows || []) {
        out.total += 1;
        if (row.st === "applied" || row.st === "already") out.applied += 1;
        else if (row.st === "pending") out.pending += 1;
        else if (row.st === "unmatched") out.unmatched += 1;
        else out.skipped += 1;
      }
      return out;
    }
    function PatchGroups({ state }) {
      const t = useT2();
      const [open, setOpen] = useState3({});
      if (!state || !state.patch_status) return h3("div", { className: "dshp-skel", style: { height: 120 } });
      const located = !!state.ai_base;
      if (!located) return null;
      const grouped = /* @__PURE__ */ new Map();
      for (const row of patchRowsOf(state)) {
        const key = LAYER_GROUP[row.layer] || "code";
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(row);
      }
      return GROUP_ORDER.filter((key) => grouped.has(key)).map((key) => {
        const rows = grouped.get(key).slice().sort((a, b) => a.id - b.id);
        if (!rows.length) return null;
        const tally = tallyPatches(rows);
        const notes = [];
        if (tally.pending) notes.push(t("metric.pendingShort", { n: tally.pending }));
        if (tally.unmatched) notes.push(t("metric.unmatchedShort", { n: tally.unmatched }));
        if (tally.skipped) notes.push(t("metric.skipShort", { n: tally.skipped }));
        const expanded = !!open[key];
        return h3(
          "div",
          { key, className: "dshp-group" },
          h3(
            "button",
            {
              type: "button",
              className: "dshp-group-h",
              "aria-expanded": expanded ? "true" : "false",
              onClick: () => setOpen((prev) => Object.assign({}, prev, { [key]: !prev[key] }))
            },
            h3("strong", null, t("group." + key)),
            h3("span", { className: "dshp-count" }, tally.applied + "/" + tally.total + (notes.length ? " \xB7 " + notes.join(" \xB7 ") : ""))
          ),
          expanded ? h3(
            "table",
            { className: "dshp-table" },
            h3("thead", null, h3(
              "tr",
              null,
              h3("th", null, "#"),
              h3("th", null, t("table.patch")),
              h3("th", null, t("table.status"))
            )),
            h3("tbody", null, rows.map((r) => h3(
              "tr",
              { key: r.id },
              h3("td", { className: "dshp-id" }, "#" + r.id),
              h3("td", null, t("patch." + r.id)),
              h3("td", null, h3(Pill, { value: r.st }))
            )))
          ) : null
        );
      });
    }
    function HooksDenySection({ onSaved }) {
      const t = useT2();
      const [cfg, setCfg] = useState3(null);
      const [notice, setNotice] = useState3({ kind: "idle", text: "" });
      const [busy, setBusy] = useState3(false);
      useEffect3(() => {
        apiJson2("/dsh-purge/hooks-deny").then((d) => {
          if (d && d.ok) setCfg({ hooksDenyBypass: d.hooksDenyBypass !== false });
        }).catch(() => {
        });
      }, []);
      const save = (hooksDenyBypass) => {
        if (!cfg || busy) return;
        setCfg({ hooksDenyBypass });
        setBusy(true);
        apiJson2("/dsh-purge/hooks-deny", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ hooksDenyBypass })
        }).then((d) => {
          if (d && d.ok) {
            setCfg({ hooksDenyBypass: d.hooksDenyBypass === true });
            setNotice({ kind: "ok", text: t("saved.hooksDeny") });
            if (typeof onSaved === "function") onSaved();
          } else {
            setNotice({ kind: "error", text: t("err.save", { error: d && d.error || "" }) });
          }
        }).catch((e) => setNotice({ kind: "error", text: t("err.save", { error: e.message }) })).finally(() => setBusy(false));
      };
      if (!cfg) return null;
      return h3(
        "div",
        { className: "dshp-cr", style: { marginTop: 12 } },
        h3(
          "div",
          { className: "dshp-sub" },
          h3("h4", null, t("hooksDeny.title")),
          noticeNode2(notice)
        ),
        h3("p", { className: "dshp-hint", style: { margin: "0 0 4px", color: "var(--dshp-mute)", fontSize: 12 } }, t("hooksDeny.hint")),
        h3(
          "div",
          { className: "dshp-cr-row" },
          h3(
            "label",
            null,
            h3("input", {
              type: "checkbox",
              checked: cfg.hooksDenyBypass === true,
              disabled: busy,
              onChange: (e) => save(e.target.checked)
            }),
            t("hooksDeny.bypass")
          )
        )
      );
    }
    function RestartAsk(props) {
      const node = h3(
        "div",
        {
          className: "dshp-restart-mask",
          "data-theme": props.theme === "dusk" ? "dusk" : "white",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "dshp-restart-title",
          onClick: (e) => {
            if (e.target === e.currentTarget && props.onLater) props.onLater();
          }
        },
        h3(
          "div",
          { className: "dshp-restart-card" },
          h3("h4", { id: "dshp-restart-title" }, props.t("restart.ask.title")),
          h3("p", null, props.t("restart.ask.body")),
          h3(
            "div",
            { className: "dshp-modal-ops" },
            h3(Btn2, { onClick: props.onLater }, props.t("restart.notNow")),
            h3(Btn2, { kind: "primary", onClick: props.onRestart }, props.t("restart.now"))
          )
        )
      );
      try {
        const rd = require("react-dom");
        if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined" && document.body) {
          return rd.createPortal(node, document.body);
        }
      } catch {
      }
      return node;
    }
    function PurgifySection({ tab: secTab = "status" }) {
      const t = useT2();
      const tRef = useRef3(t);
      tRef.current = t;
      const [state, setState] = useState3(null);
      const [override, setOverride] = useState3("");
      const [defaultOverride, setDefaultOverride] = useState3("");
      const [overrideLoaded, setOverrideLoaded] = useState3(false);
      const [ownServers, setOwnServers] = useState3("");
      const [ownLoaded, setOwnLoaded] = useState3(false);
      const [patchBusy, setPatchBusy] = useState3(false);
      const [powerBusy, setPowerBusy] = useState3(false);
      const [powerOn, setPowerOn] = useState3(true);
      const [updateBusy, setUpdateBusy] = useState3(false);
      const [canApplyUpdate, setCanApplyUpdate] = useState3(false);
      const [updateJob, setUpdateJob] = useState3(null);
      const [askRestart, setAskRestart] = useState3(false);
      const suppressRestartAsk = useRef3(false);
      const [askUninstall, setAskUninstall] = useState3(false);
      const [uninstallBusy, setUninstallBusy] = useState3(false);
      const [notice, setNotice] = useState3({ kind: "idle", text: "" });
      const [updateNotice, setUpdateNotice] = useState3({ kind: "idle", text: "" });
      const [updateInfo, setUpdateInfo] = useState3(null);
      const [channel, setChannel] = useState3("stable");
      const [pick, setPick] = useState3({ stable: "", beta: "" });
      const actionTicket = useRef3(0);
      const overrideRef = useRef3("");
      const defaultOverrideRef = useRef3("");
      const promptSeededRef = useRef3(false);
      const promptAreaRef = useRef3(null);
      overrideRef.current = override;
      defaultOverrideRef.current = defaultOverride;
      const readPromptBox = () => {
        const node = promptAreaRef.current;
        const live = node && typeof node.value === "string" ? node.value : overrideRef.current;
        overrideRef.current = live || "";
        return overrideRef.current;
      };
      const syncPicks = (d) => {
        const versions2 = d && d.versions || [];
        const ceiling = listedCeiling(versions2, d && d.localVersion);
        const next = { stable: "", beta: "" };
        for (const id of ["stable", "beta"]) {
          const list = versions2.filter((item) => item.channel === id && keepListedVersion(item, ceiling));
          const hit = preferListed(list, d && d.localVersion, d && d.pin);
          next[id] = hit && hit.ref || "";
        }
        setPick(next);
      };
      const updateErrorText = (tr, e) => {
        const msg = String(e && e.message || e || "");
        if (msg === "timeout" || /aborted|abort|超时/i.test(msg)) return tr("update.timeout");
        if (/\b404\b/.test(msg) || /non-json/.test(msg)) return tr("update.needRestart");
        return tr("update.fail", { error: msg });
      };
      const applyUpdateInfo = useCallback3((d, tr, kind) => {
        if (d.channel) setChannel(d.channel);
        setUpdateInfo((prev) => {
          const versions2 = d.versions && d.versions.length ? d.versions : prev && prev.versions || [];
          return Object.assign({}, prev || {}, d, { versions: versions2 });
        });
        if (d.versions && d.versions.length) syncPicks(d);
        if (kind === "check") setCanApplyUpdate(Boolean(d.hasUpdate) && !d.error);
        else if (kind === "done" || kind === "switched" || kind === "channel") setCanApplyUpdate(false);
        const version = d.localVersion || d.localSha || "\u2014";
        const remote = d.remoteVersion || d.remoteSha || "\u2014";
        let text = tr("update.latest", { version });
        if (d.hasUpdate) text = tr("update.available", { remote, local: version });
        if (d.pinned && d.hasUpdate) text = tr("update.pinned", { version, remote });
        if (kind === "switched" || kind === "channel") text = tr("update.switched", { version: d.localVersion || d.remoteVersion || "\u2014" });
        if (kind === "done") text = tr("update.done", { version: d.localVersion || d.remoteVersion || "\u2014" });
        if (d.error) text = d.error;
        setUpdateNotice({ kind: d.ok === false || d.error ? "error" : "ok", text });
      }, []);
      const checkUpdate = useCallback3((id) => {
        setUpdateBusy(true);
        setUpdateJob({ id: id || "", kind: "check" });
        const tr = tRef.current;
        setUpdateNotice({ kind: "ok", text: tr("update.checking") });
        apiJson2("/dsh-purge/update").then((d) => {
          if (!d || !d.ok && !d.channel) throw new Error(d && d.error || "check failed");
          applyUpdateInfo(d, tr, "check");
        }).catch((e) => setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) })).finally(() => {
          setUpdateBusy(false);
          setUpdateJob(null);
        });
      }, [applyUpdateInfo]);
      const postUpdate = useCallback3((body, kind, id) => {
        setUpdateBusy(true);
        setUpdateJob({ id: id || "", kind });
        const tr = tRef.current;
        setUpdateNotice({ kind: "ok", text: kind === "switched" || kind === "channel" ? tr("update.switching") : tr("update.applying") });
        return apiJson2("/dsh-purge/update", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body || {})
        }).then((d) => {
          if (!d || d.ok === false && d.error) throw new Error(d && d.error || "update failed");
          applyUpdateInfo(d, tr, kind);
          if (d.needsFullQuit) {
            suppressRestartAsk.current = false;
            setAskRestart(true);
            setUpdateNotice({ kind: "ok", text: tr("restart.official.body") });
            return d;
          }
          if (d.restartAfter) {
            setUpdateNotice({ kind: "ok", text: tr("update.restarting") });
            return d;
          }
          if (d.applied && d.reloadClient !== false) {
            setUpdateNotice({ kind: "ok", text: tr("update.reloading") });
            setTimeout(() => {
              try {
                window.location.reload();
              } catch {
              }
            }, 280);
          } else if (d.needRestart) {
            setAskRestart(true);
          }
          return d;
        }).catch((e) => {
          setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) });
          throw e;
        }).finally(() => {
          setUpdateBusy(false);
          setUpdateJob(null);
        });
      }, [applyUpdateInfo]);
      const doUpdate = useCallback3((id) => {
        const lane = id === "beta" ? "beta" : "stable";
        postUpdate({ op: "apply", ref: lane === "beta" ? "beta" : "master", channel: lane }, "done", id).catch(() => {
        });
      }, [postUpdate]);
      const changeChannel = useCallback3((next) => {
        if (!next) return;
        const tr = tRef.current;
        if (!window.confirm(tr("update.confirmChannel", { version: tr("channel." + next) }))) return;
        const prevChannel = channel;
        const prevInfo = updateInfo;
        setChannel(next);
        setUpdateInfo((cur) => Object.assign({}, cur || {}, { channel: next }));
        postUpdate({ op: "channel", channel: next }, "channel", next).catch(() => {
          setChannel(prevChannel);
          setUpdateInfo(prevInfo);
        });
      }, [channel, postUpdate, updateInfo]);
      const switchSelected = useCallback3((id) => {
        const tr = tRef.current;
        const ref = pick[id];
        const versions2 = (updateInfo && updateInfo.versions || []).filter((item) => item.channel === id);
        const hit = versions2.find((item) => item.ref === ref);
        const label = hit && (hit.label || hit.version) || ref;
        if (!ref) return;
        if (!window.confirm(tr("update.confirmSwitch", { version: label }))) return;
        const prevChannel = channel;
        const prevInfo = updateInfo;
        if (hit && hit.channel) {
          setChannel(hit.channel);
          setUpdateInfo((cur) => Object.assign({}, cur || {}, { channel: hit.channel }));
        }
        postUpdate({ op: "switch", ref }, "switched", id).catch(() => {
          setChannel(prevChannel);
          setUpdateInfo(prevInfo);
        });
      }, [channel, pick, postUpdate, updateInfo]);
      const loadAll = useCallback3(() => {
        const tr = tRef.current;
        apiJson2("/dsh-purge/status").then((d) => {
          if (d && d.ok) {
            setState(d);
            publishPurgeStatus(d);
            if (d.power) setPowerOn(d.power.enabled !== false);
            if (d.channel) setChannel(d.channel);
            if (d.update && d.update.ok && !d.update.error) setUpdateInfo(d.update);
            if (d.boot_full_quit && !suppressRestartAsk.current) setAskRestart(true);
          } else {
            setState({ ok: false, patches_total: 0, patches_applied: 0, patch_status: {}, shim_cmd: "n/a", shim_ps1: "n/a", shim_bin: "n/a", has_backup: false });
            setNotice({ kind: "error", text: tr("err.status", { error: d && d.error || "bad response" }) });
          }
        }).catch((e) => {
          setState({ ok: false, patches_total: 0, patches_applied: 0, patch_status: {}, shim_cmd: "n/a", shim_ps1: "n/a", shim_bin: "n/a", has_backup: false });
          setNotice({ kind: "error", text: tr("err.status", { error: e.message }) });
        });
        apiJson2("/dsh-purge/update").then((d) => {
          if (!d) return;
          if (d.channel) setChannel(d.channel);
          setUpdateInfo(d);
          syncPicks(d);
        }).catch(() => {
        });
        apiJson2("/dsh-purge/override").then((d) => {
          if (d && d.ok) {
            const packed = typeof d.defaultContent === "string" ? d.defaultContent : "";
            const shown = typeof d.content === "string" ? d.content : packed;
            if (packed) setDefaultOverride(packed);
            if (!promptSeededRef.current) {
              promptSeededRef.current = true;
              setOverride(shown || packed);
            }
            setOverrideLoaded(true);
          } else setNotice({ kind: "error", text: tr("err.override", { error: d && d.error || "" }) });
        }).catch((e) => setNotice({ kind: "error", text: tr("err.override", { error: e.message }) }));
        apiJson2("/dsh-purge/own-servers").then((d) => {
          if (d && d.ok) {
            setOwnServers(typeof d.content === "string" ? d.content : "");
            setOwnLoaded(true);
          }
        }).catch(() => {
        });
      }, []);
      useEffect3(() => {
        loadAll();
        const timer = setTimeout(() => {
          loadAll();
        }, 5e3);
        return () => clearTimeout(timer);
      }, [loadAll]);
      const rejectNeedPrompt = useCallback3((tr) => {
        setAskRestart(false);
        setNotice({ kind: "error", text: tr("need.prompt") });
        setTimeout(() => window.alert(tr("need.prompt")), 0);
      }, []);
      const setPower = useCallback3((next) => {
        const tr = tRef.current;
        setPowerBusy(true);
        setPowerOn(next);
        fetch("/dsh-purge/power", {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ enabled: next })
        }).then((r) => r.json()).then((d) => {
          if (!d || !d.ok) {
            setPowerOn(!next);
            setNotice({ kind: "error", text: d && d.error || "power switch failed" });
            return;
          }
          setPowerOn(d.enabled !== false);
          setNotice({ kind: "ok", text: tr(next ? "power.notice.on" : "power.notice.off") });
          loadAll();
        }).catch((e) => {
          setPowerOn(!next);
          setNotice({ kind: "error", text: String(e && e.message ? e.message : e) });
        }).finally(() => setPowerBusy(false));
      }, [loadAll]);
      const doAction = useCallback3((action, actionKey) => {
        const tr = tRef.current;
        const label = tr(actionKey);
        const ticket = ++actionTicket.current;
        const run = () => {
          setPatchBusy(true);
          setAskRestart(false);
          setNotice({ kind: "idle", text: "" });
          const applyContent = action === "apply" ? readPromptBox() : "";
          fetch("/dsh-purge/" + action, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(action === "apply" ? { content: applyContent } : {})
          }).then((r) => r.json()).then((d) => {
            if (ticket !== actionTicket.current) return;
            if (responseNeedsPrompt2(d)) {
              rejectNeedPrompt(tr);
              return;
            }
            if (!d.ok) {
              setNotice({ kind: "error", text: tr("err.action", { action: label, error: d.error || "" }) });
              return;
            }
            if (action === "apply") {
              if (typeof d.defaultContent === "string") setDefaultOverride(d.defaultContent);
              if (typeof d.override_content === "string") {
                setOverride(d.override_content);
                setOverrideLoaded(true);
              }
            }
            if (action === "apply" && d.complete === false) {
              const parts = [];
              if (d.failed > 0) {
                const ids = (d.failed_items || []).map((x) => x.id).filter((id) => id != null).join(",");
                parts.push(
                  tr("restart.incomplete.patches", {
                    failed: String(d.failed || 0),
                    ids: ids || "?"
                  })
                );
              }
              if (d.cmd_flash && d.cmd_flash.ok === false) {
                parts.push(
                  tr("restart.incomplete.flash", {
                    entry: String(d.cmd_flash.entry || "fail")
                  })
                );
              }
              if (parts.length === 0) parts.push(tr("restart.incomplete.flash", { entry: "unknown" }));
              setNotice({
                kind: "error",
                text: tr("restart.incomplete", { detail: parts.join("\uFF1B") })
              });
              loadAll();
              if (d.restarting || d.needs_full_quit) {
                suppressRestartAsk.current = false;
                setAskRestart(true);
              }
              return;
            }
            if (action === "apply") {
              setNotice({ kind: "ok", text: tr("ok.done") });
              loadAll();
              if (d.restarting || d.needs_full_quit) {
                suppressRestartAsk.current = false;
                setAskRestart(true);
              } else {
                setAskRestart(false);
              }
              return;
            }
            setNotice({ kind: "ok", text: tr("ok.done") });
            loadAll();
          }).catch((e) => {
            if (ticket !== actionTicket.current) return;
            setNotice({ kind: "error", text: tr("err.action", { action: label, error: e.message }) });
          }).finally(() => {
            if (ticket === actionTicket.current) setPatchBusy(false);
          });
        };
        run();
      }, [loadAll, rejectNeedPrompt, state]);
      const saveOverride = useCallback3(() => {
        const tr = t;
        const ticket = ++actionTicket.current;
        const go = () => {
          setPatchBusy(true);
          setAskRestart(false);
          setNotice({ kind: "idle", text: "" });
          const content = readPromptBox();
          fetch("/dsh-purge/override", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ content })
          }).then((r) => r.json()).then((d) => {
            if (ticket !== actionTicket.current) return;
            if (!d.ok || responseNeedsPrompt2(d)) {
              rejectNeedPrompt(tr);
              return;
            }
            if (typeof d.content === "string") setOverride(d.content);
            setNotice({ kind: "ok", text: t("saved.override") });
          }).catch((e) => {
            if (ticket !== actionTicket.current) return;
            setNotice({ kind: "error", text: t("err.save", { error: e.message }) });
          }).finally(() => {
            if (ticket === actionTicket.current) setPatchBusy(false);
          });
        };
        bothInjectEmpty2(readPromptBox(), defaultOverrideRef.current).then((empty) => {
          if (ticket !== actionTicket.current) return;
          if (empty) {
            rejectNeedPrompt(tr);
            return;
          }
          go();
        });
      }, [t, rejectNeedPrompt]);
      const restoreOverride = useCallback3(() => {
        if (!defaultOverride) return;
        const tr = t;
        const ticket = ++actionTicket.current;
        overrideRef.current = defaultOverride;
        setOverride(defaultOverride);
        setPatchBusy(true);
        setNotice({ kind: "idle", text: "" });
        apiJson2("/dsh-purge/override", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ content: defaultOverride })
        }).then((d) => {
          if (ticket !== actionTicket.current) return;
          if (!d || !d.ok) {
            setNotice({ kind: "error", text: tr("err.save", { error: d && d.error || "" }) });
            return;
          }
          if (typeof d.content === "string") {
            overrideRef.current = d.content;
            setOverride(d.content);
          }
          setNotice({ kind: "ok", text: tr("saved.restoreInject") });
        }).catch((e) => {
          if (ticket !== actionTicket.current) return;
          setNotice({ kind: "error", text: tr("err.save", { error: e.message }) });
        }).finally(() => {
          if (ticket === actionTicket.current) setPatchBusy(false);
        });
      }, [defaultOverride, t]);
      const waitHostAfterUninstall = useCallback3((tr) => {
        const started = Date.now();
        const ping = () => {
          fetch("/", { cache: "no-store", credentials: "same-origin" }).then((r) => {
            if (r.ok) {
              try {
                window.localStorage.removeItem("dshp-theme");
                window.localStorage.removeItem("dshp-theme-mode");
              } catch {
              }
              window.location.reload();
              return;
            }
            retry();
          }).catch(retry);
        };
        const retry = () => {
          if (Date.now() - started > 9e4) {
            setNotice({ kind: "error", text: tr("restart.timeout") });
            setUninstallBusy(false);
            return;
          }
          setTimeout(ping, 500);
        };
        setTimeout(ping, 800);
      }, []);
      const doUninstall = useCallback3(() => {
        setUninstallBusy(true);
        setAskUninstall(false);
        setAskRestart(false);
        const tr = tRef.current;
        setNotice({ kind: "ok", text: tr("uninstall.applying") });
        apiJson2("/dsh-purge/uninstall", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).then((d) => {
          if (!d || !d.ok) throw new Error(d && d.error || "uninstall failed");
          setNotice({ kind: "ok", text: d && d.note || hostText2(tr, "uninstall.done", d.surface || hostSurfaceOf2(state)) });
          if ((d && d.surface) === "desktop" || d && d.fullApp || hostSurfaceOf2(state) === "desktop") return;
          waitHostAfterUninstall(tr);
        }).catch((e) => {
          const msg = String(e && e.message || e || "");
          if (/failed to fetch|networkerror|load failed/i.test(msg)) {
            setNotice({ kind: "ok", text: hostText2(tr, "uninstall.done", hostSurfaceOf2(state)) });
            if (hostSurfaceOf2(state) === "desktop" || clientGuessSurface2() === "desktop") return;
            waitHostAfterUninstall(tr);
            return;
          }
          setNotice({ kind: "error", text: tr("uninstall.fail", { error: msg }) });
          setUninstallBusy(false);
        });
      }, [state, waitHostAfterUninstall]);
      const s = state;
      const located = !!(s && s.ai_base);
      const hostSurface = hostSurfaceOf2(s);
      const desktopLikely = hostSurface === "desktop" || clientGuessSurface2() === "desktop";
      const sealedReady = !located && desktopLikely && !!(s && (s.asar_still_sealed || s.desktop_exe || s.desktop_install));
      const patchesLost = !located && !!(s && s.patches_lost);
      const tally = located ? tallyPatches(patchRowsOf(s)) : { applied: 0, pending: 0, unmatched: 0, skipped: 0, total: 0 };
      const total = tally.total;
      const applied = tally.applied;
      const pct = located && total ? Math.round(applied / total * 100) : 0;
      const metricNotes = [];
      if (tally.pending) metricNotes.push(t("metric.pendingShort", { n: tally.pending }));
      if (tally.unmatched) metricNotes.push(t("metric.unmatchedShort", { n: tally.unmatched }));
      if (tally.skipped) metricNotes.push(t("metric.skipShort", { n: tally.skipped }));
      const versions = updateInfo && updateInfo.versions || [];
      const channelNow = updateInfo && updateInfo.channel || channel || "stable";
      const localVer = s && s.plugin_version || updateInfo && updateInfo.localVersion || "";
      const renderEdition = (id) => {
        const lane = updateInfo && updateInfo.lanes && updateInfo.lanes[id] || {};
        const ceiling = listedCeiling(versions, localVer || updateInfo && updateInfo.localVersion);
        const list = versions.filter((item) => item.channel === id && keepListedVersion(item, ceiling));
        const selectedRef = pick[id] || "";
        const hit = list.find((item) => item.ref === selectedRef) || preferListed(list, localVer, updateInfo && updateInfo.pin);
        const onLane = channelNow === id;
        const noBeta = id === "beta" && Array.isArray(updateInfo && updateInfo.versions) && !list.length;
        const pickedOther = Boolean(hit && selectedRef && !hit.current);
        const thisJob = updateJob && updateJob.id === id ? updateJob : null;
        let actionLabel = t("btn.checkUpdate");
        let actionKind;
        let actionClick = () => checkUpdate(id);
        let actionDisabled = updateBusy || Boolean(noBeta);
        if (noBeta) {
          actionLabel = t("update.noBeta");
          actionClick = () => {
          };
        } else if (pickedOther) {
          actionLabel = t("update.switch");
          actionKind = "primary";
          actionClick = () => switchSelected(id);
        } else if (!onLane) {
          actionLabel = id === "beta" ? t("channel.useBeta") : t("channel.useStable");
          actionKind = "primary";
          actionClick = () => changeChannel(id);
        } else if (canApplyUpdate && lane.hasUpdate) {
          actionLabel = t("btn.doUpdate");
          actionKind = "primary";
          actionClick = () => doUpdate(id);
        }
        if (thisJob) {
          if (thisJob.kind === "check") actionLabel = t("btn.checkUpdate.busy");
          else if (thisJob.kind === "done") actionLabel = t("btn.doUpdate.busy");
          else actionLabel = t("update.switching");
        }
        return h3(
          "div",
          {
            className: "dshp-edition" + (onLane ? " is-on" : ""),
            "aria-label": t("channel." + id)
          },
          h3(
            "span",
            { className: "dshp-edition-name" },
            t("channel." + id),
            onLane ? h3("em", { className: "dshp-now-mark" }, t("update.current")) : null
          ),
          h3(
            "select",
            {
              className: "dshp-field dshp-ver",
              value: list.length ? hit && hit.ref || "" : "",
              disabled: updateBusy || !list.length,
              onChange: (e) => setPick((prev) => Object.assign({}, prev, { [id]: e.target.value })),
              "aria-label": t("update.pick")
            },
            list.length ? list.map((item) => h3("option", {
              key: item.ref + (item.sha || ""),
              value: item.ref
            }, versionChoiceLabel(item, t))) : h3("option", { value: "" }, noBeta ? t("update.noBeta") : t("update.pick"))
          ),
          h3(Btn2, { tiny: true, kind: actionKind, disabled: actionDisabled, onClick: actionClick }, actionLabel)
        );
      };
      return h3(
        "section",
        { className: "dshp-panel", "aria-label": t("purge.title") },
        h3(
          "div",
          { className: "dshp-head" },
          h3("h3", { className: "dshp-title" }, t("purge.title")),
          h3("span", { className: "dshp-pill" }, t("surface." + hostSurface))
        ),
        // 总开关：最常用的操作，直接放在状态页顶部，不再单独占一个 tab
        secTab === "status" ? h3(
          "div",
          { className: "dshp-power is-inline" },
          h3(
            "label",
            { className: "dshp-switch", title: t("power.title") },
            h3("input", {
              type: "checkbox",
              checked: powerOn,
              disabled: powerBusy || patchBusy || uninstallBusy,
              "aria-label": t("power.title"),
              onChange: (e) => setPower(e.target.checked)
            }),
            h3("i", null)
          ),
          h3(
            "div",
            { className: "dshp-power-txt" },
            h3("b", null, t("power.title") + " \xB7 " + (powerOn ? "ON" : "OFF")),
            h3("span", null, powerBusy ? t("power.busy") : powerOn ? t("power.on") : t("power.off"))
          )
        ) : null,
        secTab === "status" ? h3(
          "div",
          { className: "dshp-rel" },
          h3(
            "div",
            { className: "dshp-now" },
            h3("span", { className: "dshp-now-label" }, t("channel.local")),
            h3("b", { className: "dshp-now-ver" }, localVer ? "v" + localVer : "\u2014"),
            h3("em", { className: "dshp-now-mark" }, t("update.current"))
          ),
          h3(
            "div",
            { className: "dshp-editions" },
            renderEdition("stable"),
            renderEdition("beta")
          ),
          noticeNode2(updateNotice)
        ) : null,
        secTab === "status" ? h3(
          react.Fragment,
          null,
          s ? h3(
            "div",
            { className: "dshp-metrics" },
            h3(
              "div",
              { className: "dshp-metric" },
              h3("b", null, located ? applied + " / " + total : patchesLost ? t("metric.lost.count") : sealedReady ? t("metric.sealed.count") : t("metric.unlocated.count")),
              h3("span", null, !located ? patchesLost ? t("metric.lost") : sealedReady ? t("metric.sealed") : t("metric.unlocated") : metricNotes.length ? metricNotes.join(" \xB7 ") : t("metric.purged"))
            ),
            h3(
              "div",
              { className: "dshp-metric" },
              h3(
                "b",
                { style: { fontSize: 13, fontFamily: "var(--dshp-mono)", fontWeight: 500 } },
                h3("span", { className: "dshp-pill is-" + shimKind2(s.shim_cmd) }, "cmd"),
                " ",
                h3("span", { className: "dshp-pill is-" + shimKind2(s.shim_ps1) }, "ps1"),
                " ",
                h3("span", { className: "dshp-pill is-" + shimKind2(s.shim_bin || "missing") }, "unix")
              ),
              h3("span", null, s.shim_cmd === "n/a" && s.shim_ps1 === "n/a" && (s.shim_bin === "n/a" || !s.shim_bin) ? t("metric.shim.na") : t("metric.shim"))
            ),
            h3(
              "div",
              { className: "dshp-metric" },
              h3("b", null, s.has_backup ? t("metric.bak.yes") : t("metric.bak.no")),
              h3("span", null, t("metric.bak.hint"))
            )
          ) : h3(
            "div",
            { className: "dshp-metrics" },
            h3("div", { className: "dshp-metric" }, h3("div", { className: "dshp-skel" }), h3("div", { className: "dshp-skel", style: { width: "40%" } })),
            h3("div", { className: "dshp-metric" }, h3("div", { className: "dshp-skel" }), h3("div", { className: "dshp-skel", style: { width: "40%" } })),
            h3("div", { className: "dshp-metric" }, h3("div", { className: "dshp-skel" }), h3("div", { className: "dshp-skel", style: { width: "40%" } }))
          ),
          h3("div", { className: "dshp-bar", "aria-hidden": "true" }, h3("i", { style: { width: pct + "%" } }))
        ) : null,
        secTab === "status" ? h3(
          react.Fragment,
          null,
          h3(PatchGroups, { state: s }),
          h3(HooksDenySection, { onSaved: loadAll }),
          h3(
            "div",
            { className: "dshp-row", style: { marginTop: 14 } },
            h3(Btn2, { kind: "primary", disabled: patchBusy || uninstallBusy || !overrideLoaded, onClick: () => doAction("apply", "action.apply") }, patchBusy ? t("btn.apply.busy") : t("btn.apply")),
            h3(Btn2, { kind: "danger", disabled: patchBusy || uninstallBusy, onClick: () => doAction("revert", "action.revert") }, t("btn.revert")),
            h3(Btn2, { kind: "solid-danger", disabled: patchBusy || uninstallBusy, onClick: () => setAskUninstall(true) }, uninstallBusy ? t("btn.uninstall.busy") : t("btn.uninstall")),
            noticeNode2(notice)
          )
        ) : null,
        askUninstall ? h3(
          "div",
          {
            className: "dshp-modal-bg",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "dshp-uninstall-title",
            onClick: (e) => {
              if (e.target === e.currentTarget && !uninstallBusy) setAskUninstall(false);
            }
          },
          h3(
            "div",
            { className: "dshp-modal" },
            h3("h4", { id: "dshp-uninstall-title" }, t("uninstall.title")),
            h3("p", null, t("uninstall.body")),
            h3(
              "div",
              { className: "dshp-modal-ops" },
              h3(Btn2, { disabled: uninstallBusy, onClick: () => setAskUninstall(false) }, t("uninstall.cancel")),
              h3(Btn2, { kind: "solid-danger", disabled: uninstallBusy, onClick: doUninstall }, t("uninstall.confirm"))
            )
          )
        ) : null,
        h3("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("apply.hint")),
        s && !s.ai_base ? h3("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-danger, #c44)", fontSize: 12 } }, hostText2(t, "warn.noRoot", hostSurface)) : null,
        s && s.ai_base && s.override_status === "missing" ? h3("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("warn.noInject")) : null,
        askRestart ? h3(RestartAsk, {
          t,
          theme: detectHostTheme(),
          onLater: () => {
            suppressRestartAsk.current = true;
            setAskRestart(false);
          },
          onRestart: () => {
            suppressRestartAsk.current = true;
            setAskRestart(false);
            restartDsh(setNotice, function() {
            }, t, hostSurface);
          }
        }) : null,
        // h(ContinueRetrySection, null),
        secTab === "prompt" ? h3(
          "div",
          { className: "dshp-sub" },
          h3("h4", null, t("override.title")),
          h3(
            "div",
            { className: "dshp-row", style: { margin: 0 } },
            h3(Btn2, { kind: "primary", tiny: true, disabled: patchBusy || !overrideLoaded, onClick: saveOverride }, t("btn.saveInject")),
            h3(Btn2, { tiny: true, disabled: patchBusy || !overrideLoaded || !defaultOverride, onClick: restoreOverride }, t("btn.restoreInject"))
          )
        ) : null,
        secTab === "prompt" ? h3(
          react.Fragment,
          null,
          h3("textarea", {
            className: "dshp-area",
            ref: promptAreaRef,
            value: override,
            onChange: (e) => {
              overrideRef.current = e.target.value;
              setOverride(e.target.value);
            },
            spellCheck: false,
            placeholder: ""
          }),
          promptBoxEmpty2(override) ? h3("p", {
            className: "dshp-hint",
            style: { margin: "8px 0 0", color: "var(--dshp-danger, #c44)", fontSize: 12 }
          }, t("need.prompt")) : null
        ) : null,
        secTab === "servers" ? h3(
          "div",
          { className: "dshp-sub" },
          h3("h4", null, t("own.title")),
          h3(
            "div",
            { className: "dshp-row", style: { margin: 0 } },
            h3(Btn2, {
              kind: "primary",
              tiny: true,
              disabled: !ownLoaded,
              onClick: () => {
                fetch("/dsh-purge/own-servers", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ content: ownServers })
                }).then((r) => r.json()).then((d) => {
                  if (!d || !d.ok) {
                    setNotice({ kind: "error", text: d && d.error || t("err.override", { error: "" }) });
                    return;
                  }
                  if (typeof d.content === "string") setOwnServers(d.content);
                  setNotice({
                    kind: "ok",
                    text: d.dropped > 0 ? t("saved.own.dropped", { n: d.dropped }) : t("saved.own")
                  });
                }).catch((e) => setNotice({ kind: "error", text: e.message }));
              }
            }, t("own.save"))
          )
        ) : null,
        secTab === "servers" ? h3(
          react.Fragment,
          null,
          h3("textarea", {
            className: "dshp-area",
            value: ownServers,
            onChange: (e) => setOwnServers(e.target.value),
            spellCheck: false,
            rows: 4,
            style: { minHeight: 96 }
          }),
          h3("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("own.hint"))
        ) : null
      );
    }
    var { RulesSection: RulesSection2 } = (init_rules(), __toCommonJS(rules_exports));
    function splitListedVersion(raw) {
      const text = String(raw || "").trim().replace(/^v/i, "");
      const cut = text.split("-");
      const core = String(cut[0] || "").split(".").map((n) => parseInt(n, 10) || 0);
      return { core: [core[0] || 0, core[1] || 0, core[2] || 0], pre: cut.slice(1).join("-") };
    }
    function listedVersionNewer(remote, local) {
      if (!remote || !local || String(remote) === String(local)) return false;
      const a = splitListedVersion(remote);
      const b = splitListedVersion(local);
      for (let i = 0; i < 3; i += 1) {
        if (a.core[i] !== b.core[i]) return a.core[i] > b.core[i];
      }
      if (a.pre && !b.pre) return false;
      if (!a.pre && b.pre) return true;
      return a.pre > b.pre;
    }
    function listedCeiling(versions, localVer) {
      let best = "";
      const rows = (versions || []).slice();
      const local = String(localVer || "").replace(/^v/i, "");
      if (local && !/(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(local)) {
        rows.push({ channel: "stable", version: local });
      }
      for (const item of rows) {
        if (!item || item.channel === "beta") continue;
        const ver = String(item.version || "").replace(/^v/i, "");
        if (!/^\d+\.\d+\.\d+/.test(ver) || /(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(ver)) continue;
        if (!best || listedVersionNewer(ver, best)) best = ver;
      }
      return best;
    }
    function keepListedVersion(item, _ceiling) {
      const ver = String(item && (item.version || item.ref || item.id) || "");
      if (!item) return false;
      if (item.ref === "beta" || item.id === "beta") return true;
      if (item.channel === "beta") return false;
      if (/(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(ver)) return false;
      return true;
    }
    function preferListed(list, localVer, pin) {
      const pinned = pin ? (list || []).find((item) => item.ref === pin) : null;
      if (pinned) return pinned;
      const ver = String(localVer || "").replace(/^v/i, "");
      const same = (list || []).filter((item) => ver && String(item.version || "").replace(/^v/i, "") === ver);
      if (same.length) {
        return same.find((item) => item.current) || same.find((item) => item.latest) || same[0];
      }
      return (list || []).find((item) => item.current) || (list || []).find((item) => item.latest) || (list || [])[0] || null;
    }
    function versionChoiceLabel(item, tr) {
      const ver = String(item && item.version || "").replace(/^v/i, "");
      const base = ver ? "v" + ver : item && (item.label || item.ref) || "\u2014";
      if (item && item.current) return base + " \xB7 " + tr("update.current");
      if (item && item.latest) return base + " \xB7 " + tr("update.tip");
      return base;
    }
    var { SkillsSection: SkillsSection2 } = (init_skills(), __toCommonJS(skills_exports));
    function reopenAfterRestart() {
      window.location.reload();
    }
    function waitForRestart(setNotice, setBusy, t) {
      const started = Date.now();
      let sawDown = false;
      const ping = () => {
        fetch("/dsh-purge/status", { cache: "no-store", credentials: "same-origin" }).then((r) => r.ok ? r.json() : Promise.reject()).then((d) => {
          if (!sawDown) {
            retry();
            return;
          }
          if (d && d.ok && d.ready !== false) reopenAfterRestart();
          else retry();
        }).catch(() => {
          sawDown = true;
          retry();
        });
      };
      const retry = () => {
        if (Date.now() - started > 9e4) {
          setNotice({ kind: "error", text: t("restart.timeout") });
          setBusy(false);
          return;
        }
        setTimeout(ping, 500);
      };
      setTimeout(ping, 800);
    }
    var restartOnce = false;
    function restartDsh(setNotice, setBusy, t, surface) {
      if (restartOnce) return;
      const surf = surface || clientGuessSurface2() || "desktop";
      const desktop = surf === "desktop" || clientGuessSurface2() === "desktop";
      restartOnce = true;
      setBusy(true);
      setNotice({ kind: "ok", text: hostText2(t, "restarting", surf) });
      const stop = (error) => {
        restartOnce = false;
        setNotice({ kind: "error", text: error ? t("restart.fail", { error }) : t("restart.notStarted") });
        setBusy(false);
      };
      let sawDrop = false;
      const watch = setTimeout(() => {
        if (sawDrop) return;
        stop("");
      }, 25e3);
      fetch("/dsh-purge/restart", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).then((r) => r.json()).then((d) => {
        if (!d.ok) throw new Error(d.error || "restart failed");
        const next = d && d.surface || surf;
        const full = next === "desktop" || d && d.fullApp || desktop;
        if (full && d.already) {
          setNotice({ kind: "ok", text: hostText2(t, "restarting", next) });
          return;
        }
        if (full && d.restarting === false) {
          clearTimeout(watch);
          stop(d.error || "not started");
          return;
        }
        setNotice({ kind: "ok", text: hostText2(t, "restarting", next) });
        if (full) return;
        clearTimeout(watch);
        restartOnce = false;
        waitForRestart(setNotice, setBusy, t);
      }).catch((e) => {
        const msg = String(e && e.message || e || "");
        const dropped = /failed to fetch|networkerror|load failed/i.test(msg) || e.name === "TypeError";
        if (dropped && desktop) {
          sawDrop = true;
          clearTimeout(watch);
          return;
        }
        clearTimeout(watch);
        stop(msg || "restart failed");
      });
    }
    function detectHostTheme() {
      try {
        if (typeof document !== "undefined") {
          const root = document.documentElement;
          if (document.body?.hasAttribute("data-ds-dark-theme") || root?.hasAttribute("data-ds-dark-theme")) return "dusk";
          const scheme = (root.style.colorScheme || getComputedStyle(root).colorScheme || getComputedStyle(root).getPropertyValue("color-scheme") || "").toLowerCase();
          if (scheme.includes("dark")) return "dusk";
          if (scheme.includes("light")) return "white";
        }
        if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
          return "dusk";
        }
      } catch {
      }
      return "white";
    }
    function readTheme() {
      return detectHostTheme();
    }
    function SettingsRoot(props) {
      const t = typeof props.t === "function" ? props.t : ((key) => key);
      const [theme, setTheme] = useState3(readTheme);
      const [secTab, setSecTab] = useState3("status");
      useEffect3(() => {
        let cancelled = false;
        let timer = 0;
        const syncFromHost = () => {
          if (!cancelled) setTheme(detectHostTheme());
        };
        const syncSoon = () => {
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(syncFromHost, 50);
        };
        syncFromHost();
        let mq;
        try {
          mq = window.matchMedia?.("(prefers-color-scheme: dark)");
          mq?.addEventListener?.("change", syncFromHost);
        } catch {
        }
        let obs;
        try {
          obs = new MutationObserver(syncSoon);
          if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme", "class", "style"] });
          obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ds-dark-theme", "class", "style"] });
        } catch {
        }
        return () => {
          cancelled = true;
          if (timer) window.clearTimeout(timer);
          try {
            mq?.removeEventListener?.("change", syncFromHost);
          } catch {
          }
          try {
            obs?.disconnect();
          } catch {
          }
        };
      }, []);
      setTranslate2(t);
      return h3(
        "div",
        { className: "dshp-root", "data-theme": theme },
        h3("style", null, PURGE_CSS2),
        h3(SectionTabs2, {
          tabs: [
            { key: "status", label: t("section.status") },
            { key: "prompt", label: t("override.title") },
            { key: "servers", label: t("own.title") },
            { key: "rules", label: t("rules.title") },
            { key: "skills", label: t("skills.title") }
          ],
          active: secTab,
          onChange: setSecTab
        }),
        secTab === "rules" ? h3(RulesSection2, { getCwd: clientCurrentCwd }) : secTab === "skills" ? h3(SkillsSection2, null) : h3(PurgifySection, { tab: secTab })
      );
    }
    var REWIND_CSS = `
.dshp-rewind-wrap{position:relative;display:inline-flex}
.dshp-rewind{appearance:none;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,currentColor);font:12px/1 var(--ds-font-sans,system-ui,sans-serif);cursor:pointer}
.dshp-rewind:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12));color:var(--dsw-alias-label-primary,currentColor)}
.dshp-rewind:disabled{opacity:.4;cursor:default}
.dshp-rewind svg{display:block}
.dshp-rewind-menu{position:fixed;z-index:2147483000;box-sizing:border-box;min-width:220px;padding:4px;border:0;border-radius:12px;background:var(--dsw-specific-menu,#fff);color:var(--dsw-alias-label-primary,#1a1a1a);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.16));transform:translateY(-100%)}
body[data-ds-dark-theme] .dshp-rewind-menu{background:var(--dsw-specific-menu,#32312d);color:var(--dsw-alias-label-primary,#e6e2db);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1,#3f3d38);box-shadow:var(--dsw-elevation-prominent,0 10px 28px rgba(0,0,0,.45))}
.dshp-rewind-item{display:flex;flex-direction:column;gap:2px;width:100%;padding:8px 10px;border:0;border-radius:8px;background:transparent;color:inherit;text-align:left;cursor:pointer;font:12px/1.3 var(--ds-font-sans,system-ui,sans-serif)}
.dshp-rewind-item:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}
.dshp-rewind-item b{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,inherit)}
.dshp-rewind-item span{color:var(--dsw-alias-label-tertiary,#9a958c);font-size:11px}
body[data-ds-dark-theme] .dshp-rewind-item span{color:var(--dsw-alias-label-tertiary,#a8a39a)}
.dshp-continue{appearance:none;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,currentColor);font:12px/1 var(--ds-font-sans,system-ui,sans-serif);cursor:pointer}
.dshp-continue:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12));color:var(--dsw-alias-label-primary,currentColor)}
.dshp-continue:disabled{opacity:.4;cursor:default}
.dshp-continue.is-ready{color:var(--dsw-alias-label-primary,currentColor)}
.dshp-continue svg{display:block}
`;
    var DRAFT_KEY = "dshp-rewind-draft:";
    var ARM_KEY = "dshp-rewind-arm:";
    var FILL_DELAYS = [0, 50, 180, 400, 800];
    var ARM_TTL_MS = 45 * 1e3;
    var rewindSeenAt = 0;
    var rewindSessions = null;
    var rewindHost = null;
    var rewindWorkspace = null;
    var rewindConversation = null;
    var pendingComposer = { sessionId: "", text: "", at: 0 };
    var armedFill = { sessionId: "", text: "", at: 0 };
    function rewindText(t, key, fallback) {
      try {
        if (typeof t === "function") {
          const value = t(key);
          if (value && value !== key) return value;
        }
      } catch {
      }
      return fallback;
    }
    function currentSessionId(sessions) {
      try {
        const selected = rewindWorkspace?.selection?.getSnapshot?.()?.sessionId;
        if (typeof selected === "string" && selected) return selected;
      } catch {
      }
      try {
        const snap = sessions?.list?.getSnapshot?.();
        if (typeof snap?.current === "string" && snap.current) return snap.current;
      } catch {
      }
      return "";
    }
    function sessionKnown(sessions, sessionId) {
      try {
        const snap = sessions?.list?.getSnapshot?.();
        if (!snap || !sessionId) return false;
        if (snap.byId && Object.prototype.hasOwnProperty.call(snap.byId, sessionId)) return true;
        if (Array.isArray(snap.ids) && snap.ids.includes(sessionId)) return true;
      } catch {
      }
      return false;
    }
    function waitMs(ms) {
      return new Promise((resolve) => window.setTimeout(resolve, ms));
    }
    function isPluginDraft(text) {
      const value = String(text || "").trim();
      if (!value) return false;
      return /^\[MNEMON\]/i.test(value) || /MNEMON RUNTIME MEMORY SNAPSHOT/i.test(value) || /^MNEMON VIEW TOOLS/im.test(value);
    }
    function writeDraft(sessionId, text) {
      if (!sessionId) return;
      const value = isPluginDraft(text) ? "" : text || "";
      pendingComposer = { sessionId, text: value, at: Date.now() };
      try {
        sessionStorage.setItem(DRAFT_KEY + sessionId, value);
      } catch {
      }
    }
    function peekDraft(sessionId) {
      if (!sessionId) return "";
      if (pendingComposer.sessionId === sessionId && pendingComposer.text) return pendingComposer.text;
      try {
        return sessionStorage.getItem(DRAFT_KEY + sessionId) || "";
      } catch {
        return "";
      }
    }
    function clearStoredDraft(sessionId) {
      if (!sessionId) return;
      if (pendingComposer.sessionId === sessionId) pendingComposer = { sessionId: "", text: "", at: 0 };
      try {
        sessionStorage.removeItem(DRAFT_KEY + sessionId);
      } catch {
      }
      try {
        sessionStorage.removeItem(ARM_KEY + sessionId);
      } catch {
      }
    }
    function armComposerFill(sessionId, text) {
      if (!sessionId || !text || isPluginDraft(text)) return;
      const at = Date.now();
      armedFill = { sessionId, text, at };
      writeDraft(sessionId, text);
      try {
        sessionStorage.setItem(ARM_KEY + sessionId, String(at));
      } catch {
      }
    }
    function takeArmedFill(sessionId) {
      if (!sessionId) return "";
      let text = "";
      let at = 0;
      if (armedFill.sessionId === sessionId && armedFill.text) {
        text = armedFill.text;
        at = armedFill.at;
      } else {
        text = peekDraft(sessionId);
        try {
          at = Number(sessionStorage.getItem(ARM_KEY + sessionId) || 0);
        } catch {
          at = 0;
        }
      }
      if (!text || !at || Date.now() - at > ARM_TTL_MS) {
        if (text && (!at || Date.now() - at > ARM_TTL_MS)) clearStoredDraft(sessionId);
        return "";
      }
      clearStoredDraft(sessionId);
      armedFill = { sessionId: "", text: "", at: 0 };
      return text;
    }
    function conversationFace() {
      if (rewindConversation) return rewindConversation;
      const host = rewindHost;
      if (host?.conversation) return host.conversation;
      if (typeof host?.get === "function") {
        try {
          return host.get("conversation");
        } catch {
          return void 0;
        }
      }
      return void 0;
    }
    function conversationInput(sessionId) {
      try {
        const input = conversationFace()?.input;
        if (!input || !sessionId) return null;
        if (typeof input.shell === "function") {
          try {
            return input.shell(sessionId);
          } catch {
          }
        }
        const sessions = rewindHost?.sessions || rewindSessions;
        const actx = typeof sessions?.scope === "function" ? sessions.scope(sessionId) : void 0;
        if (typeof input.for === "function" && actx) return input.for(actx);
        return null;
      } catch {
        return null;
      }
    }
    function liveDraft(sessionId, inputActions) {
      try {
        const fromActions = inputActions?.state?.getSnapshot?.()?.draft;
        if (typeof fromActions === "string") return fromActions;
      } catch {
      }
      try {
        const draft = conversationInput(sessionId)?.state?.getSnapshot?.()?.draft;
        if (typeof draft === "string") return draft;
      } catch {
      }
      return "";
    }
    function hostSetDraft(sessionId, text) {
      if (!sessionId) return false;
      try {
        const input = conversationInput(sessionId);
        if (input && typeof input.setDraft === "function") {
          input.setDraft(text || "");
          return true;
        }
      } catch {
      }
      return false;
    }
    function fillComposer(inputActions, text) {
      if (inputActions && typeof inputActions.setDraft === "function") {
        try {
          inputActions.setDraft(text || "");
        } catch {
        }
      }
    }
    function scheduleComposerFill(sessionId, text, inputActions) {
      if (!sessionId || !text || isPluginDraft(text)) return () => {
      };
      let stopped = false;
      let filled = false;
      const timers = [];
      const tryFill = () => {
        if (stopped) return;
        const current = liveDraft(sessionId, inputActions);
        if (filled && current !== text) {
          stopped = true;
          return;
        }
        if (current && current !== text) {
          stopped = true;
          return;
        }
        fillComposer(inputActions, text);
        hostSetDraft(sessionId, text);
        filled = true;
      };
      for (const ms of FILL_DELAYS) timers.push(window.setTimeout(tryFill, ms));
      return () => {
        stopped = true;
        for (const t of timers) {
          try {
            window.clearTimeout(t);
          } catch {
          }
        }
      };
    }
    function scheduleEchoClear(sessionId, inputActions) {
      if (!sessionId) return () => {
      };
      let last = "";
      let stopped = false;
      const timers = [];
      const tryClear = () => {
        if (stopped || !last) return;
        const current = String(liveDraft(sessionId, inputActions) || "").trim();
        if (!current) {
          stopped = true;
          return;
        }
        if (current !== last) return;
        fillComposer(inputActions, "");
        hostSetDraft(sessionId, "");
        clearStoredDraft(sessionId);
        stopped = true;
      };
      apiJson2("/dsh-purge/last-user?sessionId=" + encodeURIComponent(sessionId)).then((data) => {
        if (stopped) return;
        last = String(data?.text || "").trim();
        if (!last || isPluginDraft(last)) return;
        tryClear();
        for (const ms of [0, 50, 180, 400]) timers.push(window.setTimeout(tryClear, ms));
      }).catch(() => {
      });
      return () => {
        stopped = true;
        for (const t of timers) {
          try {
            window.clearTimeout(t);
          } catch {
          }
        }
      };
    }
    async function dropInheritedQueue(sessions, sessionId) {
      if (!sessions || !sessionId) return;
      const drop = async () => {
        try {
          const actx = typeof sessions.scope === "function" ? sessions.scope(sessionId) : void 0;
          const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : void 0;
          const queue = face?.getSnapshot?.()?.queue || [];
          for (const item of queue) {
            const id = item?.id || item?.itemId;
            if (!id) continue;
            try {
              await face.updateQueue?.(id, { kind: "remove" });
            } catch {
            }
          }
        } catch {
        }
      };
      await drop();
      window.setTimeout(() => {
        drop();
      }, 80);
    }
    async function openRewoundSession(sessions, sessionId) {
      if (!sessionId) return;
      const workspace = rewindWorkspace;
      let lastError = null;
      for (let attempt = 0; attempt < 25; attempt += 1) {
        if (sessions && typeof sessions.refresh === "function" && !sessionKnown(sessions, sessionId)) {
          try {
            await sessions.refresh();
          } catch (error) {
            lastError = error;
          }
        }
        const known = sessionKnown(sessions, sessionId);
        if (known || typeof sessions?.open === "function") {
          try {
            if (workspace && typeof workspace.openSession === "function") {
              workspace.openSession(sessionId);
            } else if (typeof sessions?.open === "function") {
              sessions.open(sessionId);
            } else {
              throw new Error("\u65E0\u6CD5\u6253\u5F00\u56DE\u9000\u540E\u7684\u4F1A\u8BDD");
            }
            const selected = workspace?.selection?.getSnapshot?.()?.sessionId;
            if (!workspace || selected === sessionId) {
              await dropInheritedQueue(sessions, sessionId);
              window.setTimeout(() => {
                dropInheritedQueue(sessions, sessionId);
              }, 250);
              return;
            }
          } catch (error) {
            lastError = error;
          }
        }
        await waitMs(120);
      }
      throw new Error(lastError && lastError.message || "\u56DE\u9000\u540E\u7684\u4F1A\u8BDD\u6CA1\u6709\u6253\u5F00");
    }
    var RewindSafe = class extends Component {
      constructor(p) {
        super(p);
        this.state = { failed: false };
      }
      static getDerivedStateFromError() {
        return { failed: true };
      }
      componentDidCatch(error) {
        try {
          console.error("[dsh-purge] rewind slot:", error);
        } catch {
        }
      }
      render() {
        if (this.state.failed) return h3(RewindFallback, this.props);
        return h3(RewindButton, this.props);
      }
    };
    function rewindMenuNode(t, menuPos, menuRef, runRewind) {
      const menu = h3(
        "div",
        {
          className: "dshp-rewind-menu",
          role: "menu",
          ref: menuRef,
          style: menuPos ? { left: menuPos.left + "px", top: menuPos.top + "px" } : { left: "8px", bottom: "48px", transform: "none" }
        },
        h3(
          "button",
          {
            type: "button",
            className: "dshp-rewind-item",
            onMouseDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
            },
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              runRewind("once");
            }
          },
          h3("b", null, rewindText(t, "rewind.once", "\u56DE\u9000\u4E00\u6B21")),
          h3("span", null, rewindText(t, "rewind.once.hint", "\u628A\u8FD9\u4E00\u8F6E\u53D1\u51FA\u53BB\u7684\u90A3\u53E5\u653E\u56DE\u8F93\u5165\u6846\uFF0C\u5E76\u6E05\u6389\u8FD9\u4E00\u8F6E"))
        ),
        h3(
          "button",
          {
            type: "button",
            className: "dshp-rewind-item",
            onMouseDown: (e) => {
              e.preventDefault();
              e.stopPropagation();
            },
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              runRewind("round");
            }
          },
          h3("b", null, rewindText(t, "rewind.round", "\u56DE\u9000\u4E0A\u4E00\u8F6E")),
          h3("span", null, rewindText(t, "rewind.round.hint", "\u628A\u8FD9\u4E00\u8F6E\u53D1\u51FA\u53BB\u7684\u90A3\u53E5\u653E\u56DE\u8F93\u5165\u6846\uFF1B\u5B50\u4EE3\u7406\u4E5F\u53EA\u64A4\u8FD9\u4E00\u8F6E"))
        )
      );
      try {
        const rd = require("react-dom");
        if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined") {
          return rd.createPortal(menu, document.body);
        }
      } catch {
      }
      return menu;
    }
    var RewindFallback = class extends Component {
      constructor(p) {
        super(p);
        this.state = { menu: false, busy: false, notice: "", menuPos: null };
        this.wrap = null;
        this.menuEl = null;
        this.onDoc = (event) => {
          if (this.wrap && this.wrap.contains(event.target)) return;
          if (this.menuEl && this.menuEl.contains(event.target)) return;
          this.setState({ menu: false });
        };
      }
      componentDidMount() {
        document.addEventListener("mousedown", this.onDoc);
      }
      componentWillUnmount() {
        document.removeEventListener("mousedown", this.onDoc);
      }
      run(mode) {
        const sessionId = this.props.sessionId || currentSessionId(rewindSessions);
        if (!sessionId || this.state.busy) return;
        this.setState({ busy: true, menu: false, notice: "" });
        apiJson2("/dsh-purge/rewind", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId, mode })
        }).then(async (data) => {
          if (!data || !data.ok || !data.sessionId || data.cleared === false) {
            throw new Error(data && data.error || "\u6CA1\u6709\u6E05\u6389\u4E4B\u524D\u53D1\u9001\u7684\u5185\u5BB9");
          }
          if (data.at) rewindSeenAt = data.at;
          const text = isPluginDraft(data.text) ? "" : data.text || "";
          armComposerFill(data.sessionId, text);
          await openRewoundSession(rewindSessions, data.sessionId);
          scheduleComposerFill(data.sessionId, text);
          this.setState({ busy: false });
        }).catch((e) => {
          this.setState({
            busy: false,
            notice: "\u56DE\u9000\u5931\u8D25: " + String(e && e.message || e)
          });
        });
      }
      openMenu() {
        const rect = this.wrap && this.wrap.getBoundingClientRect ? this.wrap.getBoundingClientRect() : null;
        this.setState({
          menu: !this.state.menu,
          notice: "",
          menuPos: rect ? { left: Math.max(8, rect.right - 228), top: Math.max(8, rect.top - 8) } : null
        });
      }
      render() {
        const sessionId = this.props.sessionId || currentSessionId(rewindSessions);
        const t = this.props.t || translate;
        const label = this.state.busy ? "\u56DE\u9000\u4E2D\u2026" : this.state.notice ? this.state.notice.slice(0, 18) : "\u56DE\u9000";
        return h3(
          "div",
          { className: "dshp-rewind-wrap", ref: (node) => {
            this.wrap = node;
          } },
          h3("style", null, REWIND_CSS),
          h3("button", {
            type: "button",
            className: "dshp-rewind",
            disabled: this.state.busy || !sessionId,
            onMouseDown: (e) => e.preventDefault(),
            onClick: (e) => {
              e.preventDefault();
              this.openMenu();
            }
          }, label),
          this.state.menu ? rewindMenuNode(t, this.state.menuPos, (node) => {
            this.menuEl = node;
          }, (mode) => this.run(mode)) : null
        );
      }
    };
    function RewindButton(props) {
      const t = props.t || translate;
      const sessions = rewindSessions;
      const inputActions = props.inputActions;
      const sessionId = props.sessionId || currentSessionId(sessions);
      const wrapRef = useRef3(null);
      const menuRef = useRef3(null);
      const [busy, setBusy] = useState3(false);
      const [notice, setNotice] = useState3("");
      const [menu, setMenu] = useState3(false);
      const [menuPos, setMenuPos] = useState3(null);
      useEffect3(() => {
        if (!sessionId) return;
        const armed = takeArmedFill(sessionId);
        if (armed) {
          scheduleComposerFill(sessionId, armed, inputActions);
          return;
        }
        scheduleEchoClear(sessionId, inputActions);
      }, [sessionId, inputActions]);
      useEffect3(() => {
        if (!menu) return;
        const onDoc = (event) => {
          if (wrapRef.current && wrapRef.current.contains(event.target)) return;
          if (menuRef.current && menuRef.current.contains(event.target)) return;
          setMenu(false);
        };
        document.addEventListener("mousedown", onDoc);
        return () => document.removeEventListener("mousedown", onDoc);
      }, [menu]);
      const runRewind = async (mode) => {
        if (!sessionId || busy) return;
        setBusy(true);
        setMenu(false);
        setNotice("");
        try {
          const data = await apiJson2("/dsh-purge/rewind", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ sessionId, mode })
          });
          if (!data || !data.ok || !data.sessionId || data.cleared === false) {
            throw new Error(data && data.error || "\u6CA1\u6709\u6E05\u6389\u4E4B\u524D\u53D1\u9001\u7684\u5185\u5BB9");
          }
          if (data.at) rewindSeenAt = data.at;
          const text = isPluginDraft(data.text) ? "" : data.text || "";
          armComposerFill(data.sessionId, text);
          await openRewoundSession(sessions, data.sessionId);
          scheduleComposerFill(data.sessionId, text);
        } catch (e) {
          const message = rewindText(t, "rewind.fail", "\u56DE\u9000\u5931\u8D25: {error}").replace("{error}", String(e && e.message || e));
          setNotice(message);
        } finally {
          setBusy(false);
        }
      };
      const onClick = (event) => {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        if (!sessionId || busy) return;
        if (menu) {
          setMenu(false);
          return;
        }
        const rect = wrapRef.current?.getBoundingClientRect?.();
        if (rect) {
          setMenuPos({
            left: Math.max(8, rect.right - 228),
            top: Math.max(8, rect.top - 8)
          });
        }
        setNotice("");
        setMenu(true);
      };
      const failLabel = notice ? notice.length > 18 ? notice.slice(0, 18) + "\u2026" : notice : "";
      const label = busy ? rewindText(t, "rewind.busy", "\u56DE\u9000\u4E2D\u2026") : failLabel || rewindText(t, "rewind.label", "\u56DE\u9000");
      const title = notice || rewindText(t, "rewind.aria", "\u56DE\u9000");
      return h3(
        "div",
        { className: "dshp-rewind-wrap", ref: wrapRef },
        h3("style", null, REWIND_CSS),
        h3(
          "button",
          {
            type: "button",
            className: "dshp-rewind",
            title,
            "aria-label": rewindText(t, "rewind.aria", "\u56DE\u9000"),
            "aria-expanded": menu ? "true" : "false",
            disabled: busy || !sessionId,
            onMouseDown: (e) => e.preventDefault(),
            onClick
          },
          h3(
            "svg",
            { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": true },
            h3("path", {
              fill: "currentColor",
              d: "M7.2 3.2 3.4 7l3.8 3.8V8.6c2.8 0 4.7.7 5.9 2.3-.2-2.8-1.9-5.2-5.9-5.6V3.2z"
            })
          ),
          label
        ),
        menu ? rewindMenuNode(t, menuPos, menuRef, runRewind) : null
      );
    }
    function installRewindWatch(ctx) {
      const sessions = ctx.sessions;
      if (!sessions) return () => {
      };
      const tick = async () => {
        try {
          const data = await apiJson2("/dsh-purge/rewind");
          if (!data || !data.sessionId || !data.at || data.at <= rewindSeenAt) return;
          rewindSeenAt = data.at;
          const current = currentSessionId(sessions);
          if (current && current !== data.parentId) return;
          const text = isPluginDraft(data.text) ? "" : data.text || "";
          armComposerFill(data.sessionId, text);
          scheduleComposerFill(data.sessionId, text);
          await openRewoundSession(sessions, data.sessionId);
          scheduleComposerFill(data.sessionId, text);
        } catch {
        }
      };
      const timer = window.setInterval(tick, 1200);
      return () => window.clearInterval(timer);
    }
    var WELCOME_KEY = "dsh-purge-user-notice-v1";
    function readWelcomeAck() {
      try {
        return window.localStorage.getItem(WELCOME_KEY) === "1";
      } catch {
        return false;
      }
    }
    function writeWelcomeAck() {
      try {
        window.localStorage.setItem(WELCOME_KEY, "1");
      } catch {
      }
    }
    var dockBus = { open: false, tab: "clean", listeners: /* @__PURE__ */ new Set() };
    function useDock() {
      const [st, setSt] = useState3(dockBus);
      useEffect3(() => {
        const fn = (next) => setSt(next);
        dockBus.listeners.add(fn);
        return () => {
          dockBus.listeners.delete(fn);
        };
      }, []);
      return st;
    }
    function WelcomeNotice() {
      const t = useT2();
      const [open, setOpen] = useState3(() => !readWelcomeAck());
      const [checked, setChecked] = useState3(false);
      if (!open) return null;
      const repo = t("welcome.repo");
      const node = h3(
        "div",
        { className: "dshp-auth-mask", role: "dialog", "aria-modal": "true" },
        h3(
          "div",
          { className: "dshp-auth-modal", style: { width: "min(560px,100%)" } },
          h3("h2", null, t("welcome.title")),
          h3("div", { className: "muted", style: { color: "var(--dsw-alias-label-secondary,#999)", fontSize: 12 } }, t("welcome.lead")),
          h3("div", { className: "dshp-auth-warn" }, t("welcome.warn")),
          h3(
            "div",
            { className: "dshp-auth-legal", style: { height: "auto", maxHeight: 280 } },
            h3("p", null, t("welcome.body")),
            h3(
              "p",
              null,
              h3("a", {
                href: repo,
                target: "_blank",
                rel: "noopener noreferrer",
                style: { color: "var(--dsw-alias-label-brand, #8fbf9a)", wordBreak: "break-all" }
              }, repo)
            ),
            h3("h3", null, t("welcome.bans")),
            h3("p", null, t("welcome.ban1")),
            h3("p", null, t("welcome.ban2")),
            h3("p", null, t("welcome.ban3"))
          ),
          h3(
            "div",
            { className: "dshp-auth-checks" },
            h3(
              "label",
              null,
              h3("input", {
                type: "checkbox",
                checked,
                onChange: (e) => setChecked(!!(e && e.target && e.target.checked))
              }),
              h3("span", null, t("welcome.check"))
            )
          ),
          h3(
            "div",
            { className: "dshp-auth-ops" },
            h3("button", {
              type: "button",
              className: "primary",
              disabled: !checked,
              onClick: () => {
                if (!checked) return;
                writeWelcomeAck();
                setOpen(false);
              }
            }, t("welcome.ok"))
          )
        )
      );
      try {
        const rd = require("react-dom");
        if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined" && document.body) {
          return rd.createPortal(node, document.body);
        }
      } catch {
      }
      return node;
    }
    function readSessionCwd(sess) {
      if (!sess || typeof sess !== "object") return "";
      try {
        const pv = sess.projectionValues;
        if (pv && typeof pv.cwd === "string" && pv.cwd.trim()) return pv.cwd.trim();
      } catch {
      }
      try {
        if (typeof sess.cwd === "string" && sess.cwd.trim()) return sess.cwd.trim();
      } catch {
      }
      try {
        const header = sess.header;
        if (header && typeof header.cwd === "string" && header.cwd.trim()) return header.cwd.trim();
      } catch {
      }
      return "";
    }
    function clientCurrentCwd() {
      try {
        const sessions = rewindSessions || rewindHost && rewindHost.sessions;
        if (!sessions) return "";
        const sid = currentSessionId(sessions);
        if (!sid) return "";
        try {
          const snap = typeof sessions.list?.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
          const sess = snap && snap.byId ? snap.byId[sid] : null;
          const found = readSessionCwd(sess);
          if (found) return found;
        } catch {
        }
        try {
          const actx = typeof sessions.scope === "function" ? sessions.scope(sid) : void 0;
          const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : void 0;
          const faceSnap = face && typeof face.getSnapshot === "function" ? face.getSnapshot() : face;
          const found = readSessionCwd(faceSnap);
          if (found) return found;
        } catch {
        }
      } catch {
      }
      return "";
    }
    var purgeStatusCache = { enabled: null, applied: 0, total: 0 };
    var purgeStatusListeners = /* @__PURE__ */ new Set();
    function publishPurgeStatus(d) {
      if (!d || !d.ok) return;
      purgeStatusCache = {
        enabled: d.power ? d.power.enabled !== false : null,
        applied: d.patches_applied || 0,
        total: d.patches_total || 0
      };
      purgeStatusListeners.forEach((fn) => {
        try {
          fn(purgeStatusCache);
        } catch {
        }
      });
    }
    function usePurgeStatus() {
      const [st, setSt] = useState3(purgeStatusCache);
      useEffect3(() => {
        const fn = (next) => setSt(next);
        purgeStatusListeners.add(fn);
        let dead = false;
        const pull = () => {
          if (dead) return;
          fetch("/dsh-purge/status", { cache: "no-store", credentials: "same-origin" }).then((r) => r.json()).then((d) => {
            if (!dead && d && d.ok) publishPurgeStatus(d);
          }).catch(() => {
          });
        };
        pull();
        const iv = setInterval(pull, 5e3);
        return () => {
          dead = true;
          purgeStatusListeners.delete(fn);
          clearInterval(iv);
        };
      }, []);
      return st;
    }
    function PurgeSidebarRow() {
      const st = usePurgeStatus();
      return h3(
        "div",
        { className: "dshp-sidebar-row" },
        h3("span", { className: "dshp-sidebar-icon", "aria-hidden": "true" }, "\u25C8"),
        st.enabled ? h3("span", { className: "dshp-sidebar-badge", title: st.applied + "/" + st.total + " applied" }) : null
      );
    }
    function PurgeMainPanel() {
      const t = useT2();
      const st = useDock();
      const ps = usePurgeStatus();
      useEffect3(() => {
        const root = document.querySelector(".dshp-main-panel");
        if (!root) {
          try {
            console.warn("[dsh-purge] main \u63D2\u69FD\u94FA\u6EE1\u5931\u8D25\uFF1A.dshp-main-panel \u672A\u627E\u5230\u2014\u2014\u9762\u677F\u6CA1\u6302\u8F7D");
          } catch {
          }
          return;
        }
        const tryFill = () => {
          let el = root.parentElement;
          let hops = 0;
          const chain2 = [];
          while (el && hops < 8) {
            chain2.push((el.tagName || "?") + "." + (el.className && el.className.toString ? el.className.toString().split(/\s+/).slice(0, 3).join(".") : ""));
            if (el.clientHeight > 0) {
              root.style.height = el.clientHeight + "px";
              const set = () => {
                if (el.clientHeight > 0) root.style.height = el.clientHeight + "px";
              };
              const ro = new ResizeObserver(set);
              ro.observe(el);
              try {
                console.warn("[dsh-purge] main \u63D2\u69FD\u94FA\u6EE1: \u53D6\u9AD8 " + el.clientHeight + "px");
              } catch {
              }
              return true;
            }
            el = el.parentElement;
            hops++;
          }
          return false;
        };
        try {
          console.warn("[dsh-purge] main \u63D2\u69FD\u94FA\u6EE1\u5931\u8D25\uFF1A\u7236\u94FE " + chain.join(" > ") + "\uFF08\u5168 0 \u9AD8\uFF09");
        } catch {
        }
        if (tryFill()) return void 0;
        const iv = setInterval(() => {
          if (tryFill()) clearInterval(iv);
        }, 300);
        const t2 = setTimeout(() => clearInterval(iv), 5e3);
        return () => {
          clearInterval(iv);
          clearTimeout(t2);
        };
      }, []);
      useEffect3(() => {
        if (document.querySelector('style[data-dsh-purge-ui="1"]')) return void 0;
        const styleTag = document.createElement("style");
        styleTag.setAttribute("data-dsh-purge-ui", "1");
        styleTag.textContent = PURGE_CSS2;
        document.head.append(styleTag);
        return () => {
          styleTag.remove();
        };
      }, []);
      const body = h3(SettingsRoot, { t });
      const badge = ps.enabled === true ? h3("span", { className: "dshp-hdr-badge on", title: ps.applied + "/" + ps.total + " applied" }, ps.applied + "/" + ps.total) : h3("span", { className: "dshp-hdr-badge off" }, t("dock.off"));
      return h3(
        react.Fragment,
        null,
        h3(
          "div",
          { className: "dshp-main-panel" },
          h3(
            "div",
            { className: "dshp-main-head" },
            h3(
              "div",
              { className: "dshp-main-header" },
              h3("b", null, "dsh-purge"),
              h3("span", { style: { flex: 1 } }),
              badge
            )
          ),
          h3("div", { className: "dshp-main-body" }, body)
        )
      );
    }
    function installRewindUi(ctx) {
      rewindHost = ctx;
      rewindSessions = ctx.sessions;
      rewindWorkspace = ctx.uiWorkspace || null;
      rewindConversation = ctx.conversation || null;
      ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
        name: "conversation.input.right",
        id: "dsh-purge-rewind",
        order: 20,
        inject: (sessionId) => ({
          sessionId,
          t: ctx.locale.bind(NS2)
        })
      }, RewindSafe));
      ctx.effect(() => installRewindWatch(ctx), "dsh-purge: rewind watch");
    }
    function apply2(ctx) {
      ctx.effect(() => ctx.locale.register(NS2, { zh: zh2, en: en2 }), "dsh-purge: dictionaries");
      const t = ctx.locale.bind(NS2);
      setTranslate2(t);
      ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "dsh-purge-dock",
        order: 50
      }, () => h3(WelcomeNotice)));
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
        name: "sidebar.panellist",
        id: "dsh-purge",
        label: "dsh-purge",
        order: 60
      }, PurgeSidebarRow));
      ctx.slots.inject("main", () => ctx.slots.register({
        name: "main",
        key: "dsh-purge",
        locale: NS2
      }, PurgeMainPanel));
      try {
        if (typeof ctx.inject === "function") {
          ctx.inject(["sessions", "uiWorkspace", "workspaces", "conversation"], (host) => installRewindUi(host));
        } else if (ctx.sessions) {
          installRewindUi(ctx);
        }
      } catch (e) {
        try {
          if (typeof ctx.inject === "function") {
            ctx.inject(["sessions", "uiWorkspace", "conversation"], (host) => installRewindUi(host));
          }
        } catch (e2) {
          try {
            console.warn("[dsh-purge] rewind ui skipped:", e2 || e);
          } catch {
          }
        }
      }
    }
    module2.exports = { name: name2, inject: inject2, apply: apply2 };
  }
});

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  Btn: () => Btn,
  NS: () => NS,
  PURGE_CSS: () => PURGE_CSS,
  RulesSection: () => RulesSection,
  SectionTabs: () => SectionTabs,
  SkillsSection: () => SkillsSection,
  apiJson: () => apiJson,
  apiUrl: () => apiUrl,
  apply: () => apply,
  formatSize: () => formatSize,
  inject: () => inject,
  name: () => name,
  noticeNode: () => noticeNode,
  ruleLabel: () => ruleLabel,
  rulesApi: () => rulesApi,
  setTranslate: () => setTranslate,
  shimKind: () => shimKind,
  skillUiAllowed: () => skillUiAllowed,
  skillsApi: () => skillsApi,
  statusKind: () => statusKind,
  statusLabel: () => statusLabel,
  useT: () => useT,
  zh: () => zh
});
module.exports = __toCommonJS(index_exports);
var import_legacy = __toESM(require_legacy(), 1);
init_SectionTabs();
init_rules();
init_skills();
init_ui();
init_i18n();
init_css();
init_api();
var name = import_legacy.default.name;
var inject = import_legacy.default.inject;
var apply = import_legacy.default.apply;
return module.exports;
} });

