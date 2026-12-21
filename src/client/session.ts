/**
 * 会话与宿主环境探测：当前 cwd、红队模式判定、env-adapt 状态、发送控件识别。
 *
 * 从 legacy.cjs 抽出。
 */
import { useEffect } from 'react'
import { Btn } from './ui.tsx'
import { NS } from './i18n'
import { getRewindSessions, currentSessionId } from './rewind-ui.tsx'

function isRedteamPresetId(value: any): boolean {
	const text = String(value || "").trim();
	if (!text) return false;
	if (text === "redteam") return true;
	if (/^red[\s_-]*team$/i.test(text)) return true;
	const label = text.replace(/不是红队/g, "").replace(/非红队/g, "");
	if (/红队/.test(label)) return true;
	return false;
}

function readSessionAgentPreset(sess: any) {
	if (!sess || typeof sess !== "object") return "";
	try {
		const pv = sess.projectionValues;
		if (pv && typeof pv.agentPreset === "string") return pv.agentPreset;
	} catch { /* ignore */ }
	try {
		if (typeof sess.agentPreset === "string") return sess.agentPreset;
	} catch { /* ignore */ }
	try {
		const header = sess.header;
		if (header && typeof header.agentPreset === "string") return header.agentPreset;
	} catch { /* ignore */ }
	return "";
}

function readSessionCwd(sess: any): string {
	if (!sess || typeof sess !== "object") return "";
	try {
		const pv = sess.projectionValues;
		if (pv && typeof pv.cwd === "string" && pv.cwd.trim()) return pv.cwd.trim();
	} catch { /* ignore */ }
	try {
		if (typeof sess.cwd === "string" && sess.cwd.trim()) return sess.cwd.trim();
	} catch { /* ignore */ }
	try {
		const header = sess.header;
		if (header && typeof header.cwd === "string" && header.cwd.trim()) return header.cwd.trim();
	} catch { /* ignore */ }
	return "";
}

export function clientCurrentCwd() {
	try {
		const sessions = getRewindSessions();
		if (!sessions) return "";
		const sid = currentSessionId(sessions);
		if (!sid) return "";
		try {
			const snap = typeof sessions.list?.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
			const sess = snap && snap.byId ? snap.byId[sid] : null;
			const found = readSessionCwd(sess);
			if (found) return found;
		} catch { /* ignore */ }
		try {
			const actx = typeof sessions.scope === "function" ? sessions.scope(sid) : undefined;
			const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : undefined;
			const faceSnap = face && typeof face.getSnapshot === "function" ? face.getSnapshot() : face;
			const found = readSessionCwd(faceSnap);
			if (found) return found;
		} catch { /* ignore */ }
	} catch { /* ignore */ }
	return "";
}

function isRedteamModeActive() {
	try {
		const sessions = getRewindSessions();
		const sid = currentSessionId(sessions);
		if (sid && sessions) {
			try {
				const snap = typeof sessions.list?.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
				const sess = snap && snap.byId ? snap.byId[sid] : null;
				if (isRedteamPresetId(readSessionAgentPreset(sess))) return true;
			} catch { /* ignore */ }
			try {
				const actx = typeof sessions.scope === "function" ? sessions.scope(sid) : undefined;
				const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : undefined;
				const faceSnap = face && typeof face.getSnapshot === "function" ? face.getSnapshot() : face;
				if (isRedteamPresetId(readSessionAgentPreset(faceSnap))) return true;
			} catch { /* ignore */ }
		}
	} catch { /* ignore */ }
	/* 新会话：模式下拉里的「红队模式」chip（选好但还没写入 session）
	 * 优先走语义化 data-* 挂点,其次 class 子串模糊匹配 + 文本兜底;
	 * 不写死 CSS Module 哈希(HKgFRW_seat 这种每次构建都会变)。 */
	try {
		const semantic = document.querySelector(
			"[data-agent-preset='redteam'], [data-preset-id='redteam'], [data-mode='redteam']"
		);
		if (semantic) return true;
		const nodes = document.querySelectorAll(
			"[class*='seat' i][class*='label' i], [class*='seatLabel' i], button[class*='seat' i], [role='button'][class*='seat' i]"
		);
		for (const el of nodes) {
			const text = String(el.textContent || "").replace(/\s+/g, " ").trim();
			if (/红队模式/.test(text) || /^RedTeam\b/i.test(text)) return true;
		}
	} catch { /* ignore */ }
	try {
		const labels = document.querySelectorAll(
			"[class*='label' i][class*='preset' i], [class*='presetLabel' i], [title*='红队'], [title*='RedTeam']"
		);
		for (const el of labels) {
			const text = String(el.textContent || "").trim();
			if (/红队模式/.test(text) || /^RedTeam\b/i.test(text)) return true;
			if (isRedteamPresetId(text)) return true;
		}
	} catch { /* ignore */ }
	return false;
}

function looksLikeSendControl(el: any): boolean {
	if (!el || el.nodeType !== 1) return false;
	const btn = el.closest("button, [role='button']");
	if (!btn) return false;
	if (btn.closest(".dshp-dock, .dshp-auth-mask, .rt-dock, .dshp-env-gate")) return false;
	const label = [
		btn.getAttribute("aria-label"),
		btn.getAttribute("title"),
		btn.getAttribute("data-testid"),
		btn.textContent,
	].filter(Boolean).join(" ");
	if (/停止|Stop/i.test(label) && !/发送|Send/i.test(label)) return false;
	if (/发送|Submit|Send(?!\s*feedback)/i.test(label)) return true;
	/* composer 主按钮：data-composer-card 内的 primary */
	try {
		const card = btn.closest("[data-composer-card], [data-composer-seat]");
		if (card) {
			const cls = String(btn.className || "");
			if (/primary/i.test(cls) && btn.querySelector("svg")) return true;
		}
	} catch { /* ignore */ }
	if (btn.type === "submit") {
		const form = btn.closest("form");
		if (form && form.querySelector("textarea, [contenteditable='true']")) return true;
	}
	return false;
}

function fetchEnvAdaptStatus() {
	return fetch("/redteam/api", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ op: "platformEnvAdaptStatus" }),
	}).then((r) => r.json()).catch(() => null);
}

/** 同步探测的占位：不再做同步 XHR（会卡 UI 主线程、Chrome 已逐步弃用）。
 * 调用方 mustBlockSubmit 在 cache 过期/缺失时按"未知→保守 block"处理,
 * 同时 EnvAdaptSendGate 的 useEffect 轮询会异步 refresh,下次调用即可放行。 */
function fetchEnvAdaptStatusSync() { return null; }

// 侧栏入口（2026-12-20）：sidebar.panellist 行 + main keyed 面板
// 行组件由宿主侧栏包进行按钮，本组件只出图标+标签；选择驱动，不自定义 onClick。
// 共享状态（2026-12-20 UI 优化）：侧栏徽标 + 面板头部用。SettingsRoot 拉状态后 publish，这里订阅 + 5s 轮询兜底。
