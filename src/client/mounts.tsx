/**
 * 侧栏行与主面板的挂载点。
 *
 * 原还有 PurgeLauncher / HeroNewSessionMount / TabRowPurgeMount 三个组件，
 * 但 apply 从未注册它们（产物里出现 0 次，早已被 tree-shake），已删除。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useEffect } from 'react'
import { useT } from './i18n'
import { SettingsRoot } from './settings-root.tsx'
import { usePurgeStatus } from './purge-status.ts'
import { useDock } from './dock.tsx'
import { PURGE_CSS } from './css.ts'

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
