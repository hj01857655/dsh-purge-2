/**
 * 各处挂载点：侧栏行、主面板、启动器、新会话页与 tab 行的注入。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useState, useEffect } from 'react'
import { useT, NS } from './i18n'
import { Btn } from './ui.tsx'
import { SettingsRoot } from './settings-root.tsx'
import { usePurgeStatus } from './purge-status.ts'
import { useDock, toggleDock, WelcomeNotice } from './dock.tsx'
import { PURGE_CSS } from './css.ts'
import { SectionTabs } from './SectionTabs.tsx'
import { detectHostTheme } from './restart.ts'
import { clientCurrentCwd } from './session.ts'

declare const require: (id: string) => any

const h = React.createElement
const react = React

export function PurgeSidebarRow() {
	const st = usePurgeStatus();
	return h("div", { className: "dshp-sidebar-row" },
		h("span", { className: "dshp-sidebar-icon", "aria-hidden": "true" }, "◈"),
		st.enabled ? h("span", { className: "dshp-sidebar-badge", title: st.applied + "/" + st.total + " applied" }) : null,
	);
}

// main keyed 面板：清洗主体（演练台已移除，不再有双 tab）。
export function PurgeMainPanel() {
	const t = useT();
	const st = useDock();
	const ps = usePurgeStatus();
	useEffect(() => {
		// 铺满：CSS 百分比链不可靠（宿主包装层不定高），JS 实测——向上找第一个有实际高度的祖先强设。
		// 挂载时布局可能未就绪（祖先 clientHeight 全 0）→ 300ms 轮询重试，成功即停，5s 兜底。
		const root = document.querySelector(".dshp-main-panel") as HTMLElement | null;
		if (!root) { try { console.warn("[dsh-purge] main 插槽铺满失败：.dshp-main-panel 未找到——面板没挂载"); } catch { /* ignore */ } return; }
		// chain 原本声明在 tryFill 内、却在外部使用（诊断日志一直 ReferenceError 被吞），此处提到外层
		const chain: string[] = [];
		const tryFill = () => {
			let el = root.parentElement;
			let hops = 0;
			while (el && hops < 8) {
				chain.push((el.tagName || "?") + "." + (el.className && el.className.toString ? el.className.toString().split(/\s+/).slice(0, 3).join(".") : ""));
				if (el.clientHeight > 0) {
					const hel = el as HTMLElement;
					root.style.height = hel.clientHeight + "px";
					const set = () => { if (hel.clientHeight > 0) root.style.height = hel.clientHeight + "px"; };
					const ro = new ResizeObserver(set);
					ro.observe(el);
					try { console.warn("[dsh-purge] main 插槽铺满: 取高 " + el.clientHeight + "px"); } catch { /* ignore */ }
					return true;
				}
				el = el.parentElement;
				hops++;
			}
			return false;
		};
		try { console.warn("[dsh-purge] main 插槽铺满失败：父链 " + chain.join(" > ") + "（全 0 高）"); } catch { /* ignore */ }
		if (tryFill()) return undefined;
		const iv = setInterval(() => { if (tryFill()) clearInterval(iv); }, 300);
		const t = setTimeout(() => clearInterval(iv), 5000);
		return () => { clearInterval(iv); clearTimeout(t); };
	}, []);
	// PURGE_CSS 注入：PurgeDock 删除时遗留的缺口——弹窗遮罩/面板布局/tab 样式全靠它，必须迁到活组件上
	useEffect(() => {
		if (document.querySelector('style[data-dsh-purge-ui="1"]')) return undefined;
		const styleTag = document.createElement("style");
		styleTag.setAttribute("data-dsh-purge-ui", "1");
		styleTag.textContent = PURGE_CSS;
		document.head.append(styleTag);
		return () => { styleTag.remove(); };
	}, []);
	const body = h(SettingsRoot, { t });
	const badge = ps.enabled === true
		? h("span", { className: "dshp-hdr-badge on", title: ps.applied + "/" + ps.total + " applied" }, ps.applied + "/" + ps.total)
		: h("span", { className: "dshp-hdr-badge off" }, t("dock.off"));
	return h(react.Fragment, null,
		h("div", { className: "dshp-main-panel" },
			h("div", { className: "dshp-main-head" },
			h("div", { className: "dshp-main-header" },
				h("b", null, "dsh-purge"),
				h("span", { style: { flex: 1 } }),
				badge,
			),
			),
			h("div", { className: "dshp-main-body" }, body),
		),
	);
}

function PurgeLauncher() {
	const t = useT();
	const st = useDock();
	return h("button", {
		type: "button",
		className: "dshp-launch",
		"data-open": st.open ? "1" : "0",
		"data-testid": "dsh-purge-launch",
		title: t("dock.newSession"),
		onClick: () => toggleDock(),
	}, t("dock.newSession"));
}

/** 首页：模式旁挂「dsh-purge」→ 打开插件。红队模式走模式下拉（registry 声明）。 */
function HeroNewSessionMount() {
	const t = useT();
	const st = useDock();
	const [host, setHost] = useState<any>(null);
	useEffect(() => {
		let dead = false;
		let warnedMiss = false;
		const ensure = () => {
			if (dead || typeof document === "undefined") return;
			/* 多路挂点兜底:语义化 data-* 优先,class 子串模糊匹配兜底(不绑定具体 CSS Module 哈希) */
			const row =
				document.querySelector('[data-dsh-hero-workspace-row]') ||
				document.querySelector('[data-conversation-hero]') ||
				document.querySelector('[class*="heroWorkspaceRow" i]') ||
				document.querySelector('[class*="hero" i][class*="workspace" i][class*="row" i]');
			if (!row) {
				if (!warnedMiss) {
					warnedMiss = true;
					try { console.warn("[dsh-purge] HeroNewSessionMount: anchor row missing (host 可能改版)"); } catch { /* ignore */ }
				}
				setHost((prev: any) => (prev ? null : prev));
				return;
			}
			warnedMiss = false;
			let el = row.querySelector(":scope > .dshp-hero-chip");
			if (!el) {
				el = document.createElement("div");
				el.className = "dshp-hero-chip";
				el.setAttribute("data-testid", "dsh-purge-hero-chip");
				row.appendChild(el);
			}
			setHost((prev: any) => (prev === el ? prev : el));
		};
		ensure();
		const obs = typeof MutationObserver !== "undefined"
			? new MutationObserver(() => ensure())
			: null;
		if (obs) obs.observe(document.body, { childList: true, subtree: true });
		const iv = setInterval(ensure, 1000);
		return () => {
			dead = true;
			if (obs) obs.disconnect();
			clearInterval(iv);
		};
	}, []);
	if (!host) return null;
	const btn = h("button", {
		type: "button",
		className: "dshp-hero-chip-btn" + (st.open ? " on" : ""),
		title: t("dock.newSession"),
		onClick: () => toggleDock(),
	},
		st.open ? h("span", { className: "dshp-live-dot", "aria-hidden": "true" }) : null,
		t("dock.newSession"),
	);
	try {
		const rd = require("react-dom");
		if (rd && typeof rd.createPortal === "function") return rd.createPortal(btn, host);
	} catch { /* host 可能没暴露 react-dom */ }
	return null;
}

/** 挂在「对话 / 轨迹 / 上下文」这一排，紧挨上下文。 */
function TabRowPurgeMount() {
	const t = useT();
	const st = useDock();
	const [host, setHost] = useState<any>(null);
	useEffect(() => {
		let dead = false;
		let warnedMiss = false;
		const ensure = () => {
			if (dead || typeof document === "undefined") return;
			/* 多路挂点兜底:data-* 优先,ARIA / class 子串兜底 */
			const row =
				document.querySelector("[data-conversation-tabs]") ||
				document.querySelector("[data-conversation-tabrow]") ||
				document.querySelector("[role='tablist'][aria-label*='对话' i]") ||
				document.querySelector("[class*='conversation' i][class*='tab' i][class*='row' i]");
			if (!row) {
				if (!warnedMiss) {
					warnedMiss = true;
					try { console.warn("[dsh-purge] TabRowPurgeMount: tab row anchor missing"); } catch { /* ignore */ }
				}
				setHost((prev: any) => (prev ? null : prev));
				return;
			}
			warnedMiss = false;
			let el = row.querySelector(":scope > .dshp-tab-chip");
			if (!el) {
				el = document.createElement("div");
				el.className = "dshp-tab-chip";
				el.setAttribute("data-testid", "dsh-purge-tab-chip");
				row.appendChild(el);
			}
			setHost((prev: any) => (prev === el ? prev : el));
		};
		ensure();
		const obs = typeof MutationObserver !== "undefined"
			? new MutationObserver(() => ensure())
			: null;
		if (obs) obs.observe(document.body, { childList: true, subtree: true });
		const iv = setInterval(ensure, 1000);
		return () => {
			dead = true;
			if (obs) obs.disconnect();
			clearInterval(iv);
		};
	}, []);
	if (!host) return null;
	const btn = h("button", {
		type: "button",
		className: "dshp-tab-btn" + (st.open ? " on" : ""),
		title: st.open ? (t("dock.inSession") + " · 已开启") : (t("dock.inSession") + " · 点击打开"),
		onClick: () => toggleDock(),
	}, t("dock.inSession"));
	try {
		const rd = require("react-dom");
		if (rd && typeof rd.createPortal === "function") return rd.createPortal(btn, host);
	} catch { /* host 可能没暴露 react-dom */ }
	return null;
}
