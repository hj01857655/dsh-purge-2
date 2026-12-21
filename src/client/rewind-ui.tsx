/**
 * 回退与继续按钮：把上一轮发出去的那句放回输入框，或异常停止后继续。
 *
 * 从 legacy.cjs 抽出。这些组件直接操作宿主 conversation 的输入框，
 * 逻辑与面板本身无关，只有 installRewindWatch 需要被 apply 调用。
 */
import * as React from 'react'
import { useState, useEffect, useRef, Component } from 'react'
import { useT } from './i18n'
import { apiJson } from './api'

/* 宿主对象（sessions / host / workspace / conversation / inputActions）没有类型包可依赖，
   与 §2.3 同一策略：在边界上按不透明句柄处理，逻辑代码里照旧点属性。 */
type HostHandle = any

/* 翻译函数：useT() 返回值的形状。 */
type Translate = (key: string, params?: Record<string, string>) => string

/* react-dom 由宿主注入，可能不存在 —— 下面用 try/catch 守卫加载，
   所以这里只声明 require 的形状，不改成静态 import（静态 import 缺失时会整包崩）。 */
declare const require: (id: string) => any

// 遗留 h() 调用，沿用原写法避免改动渲染结构
const h = React.createElement
const REWIND_CSS = `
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
const DRAFT_KEY = "dshp-rewind-draft:";
const ARM_KEY = "dshp-rewind-arm:";
const FILL_DELAYS = [0, 50, 180, 400, 800];
const ARM_TTL_MS = 45 * 1000;
let rewindSeenAt = 0;
let rewindSessions: HostHandle = null;
let rewindHost: HostHandle = null;
let rewindWorkspace: HostHandle = null;
let rewindConversation: HostHandle = null;
let pendingComposer = { sessionId: "", text: "", at: 0 };
let armedFill = { sessionId: "", text: "", at: 0 };

function rewindText(t: Translate | undefined, key: string, fallback: string): string {
	try {
		if (typeof t === "function") {
			const value = t(key);
			if (value && value !== key) return value;
		}
	} catch { /* ignore */ }
	return fallback;
}

export function currentSessionId(sessions: HostHandle): string {
	try {
		const selected = rewindWorkspace?.selection?.getSnapshot?.()?.sessionId;
		if (typeof selected === "string" && selected) return selected;
	} catch { /* ignore */ }
	try {
		const snap = sessions?.list?.getSnapshot?.();
		if (typeof snap?.current === "string" && snap.current) return snap.current;
	} catch { /* ignore */ }
	return "";
}

function sessionKnown(sessions: HostHandle, sessionId: string): boolean {
	try {
		const snap = sessions?.list?.getSnapshot?.();
		if (!snap || !sessionId) return false;
		if (snap.byId && Object.prototype.hasOwnProperty.call(snap.byId, sessionId)) return true;
		if (Array.isArray(snap.ids) && snap.ids.includes(sessionId)) return true;
	} catch { /* ignore */ }
	return false;
}

function waitMs(ms: number): Promise<void> {
	return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function isPluginDraft(text: string): boolean {
	const value = String(text || "").trim();
	if (!value) return false;
	return /^\[MNEMON\]/i.test(value)
		|| /MNEMON RUNTIME MEMORY SNAPSHOT/i.test(value)
		|| /^MNEMON VIEW TOOLS/im.test(value);
}

function writeDraft(sessionId: string, text: string) {
	if (!sessionId) return;
	const value = isPluginDraft(text) ? "" : (text || "");
	pendingComposer = { sessionId, text: value, at: Date.now() };
	try { sessionStorage.setItem(DRAFT_KEY + sessionId, value); } catch { /* ignore */ }
}

function peekDraft(sessionId: string) {
	if (!sessionId) return "";
	if (pendingComposer.sessionId === sessionId && pendingComposer.text) return pendingComposer.text;
	try { return sessionStorage.getItem(DRAFT_KEY + sessionId) || ""; } catch { return ""; }
}

function clearStoredDraft(sessionId: string) {
	if (!sessionId) return;
	if (pendingComposer.sessionId === sessionId) pendingComposer = { sessionId: "", text: "", at: 0 };
	try { sessionStorage.removeItem(DRAFT_KEY + sessionId); } catch { /* ignore */ }
	try { sessionStorage.removeItem(ARM_KEY + sessionId); } catch { /* ignore */ }
}

function armComposerFill(sessionId: string, text: string) {
	if (!sessionId || !text || isPluginDraft(text)) return;
	const at = Date.now();
	armedFill = { sessionId, text, at };
	writeDraft(sessionId, text);
	try { sessionStorage.setItem(ARM_KEY + sessionId, String(at)); } catch { /* ignore */ }
}

function takeArmedFill(sessionId: string) {
	if (!sessionId) return "";
	let text = "";
	let at = 0;
	if (armedFill.sessionId === sessionId && armedFill.text) {
		text = armedFill.text;
		at = armedFill.at;
	} else {
		text = peekDraft(sessionId);
		try { at = Number(sessionStorage.getItem(ARM_KEY + sessionId) || 0); } catch { at = 0; }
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
		try { return host.get("conversation"); } catch { return undefined; }
	}
	return undefined;
}

function conversationInput(sessionId: string) {
	try {
		const input = conversationFace()?.input;
		if (!input || !sessionId) return null;
		if (typeof input.shell === "function") {
			try { return input.shell(sessionId); } catch { /* session not retained yet */ }
		}
		const sessions = rewindHost?.sessions || rewindSessions;
		const actx = typeof sessions?.scope === "function" ? sessions.scope(sessionId) : undefined;
		if (typeof input.for === "function" && actx) return input.for(actx);
		return null;
	} catch {
		return null;
	}
}

function liveDraft(sessionId: string, inputActions: HostHandle) {
	try {
		const fromActions = inputActions?.state?.getSnapshot?.()?.draft;
		if (typeof fromActions === "string") return fromActions;
	} catch { /* ignore */ }
	try {
		const draft = conversationInput(sessionId)?.state?.getSnapshot?.()?.draft;
		if (typeof draft === "string") return draft;
	} catch { /* ignore */ }
	return "";
}

function hostSetDraft(sessionId: string, text: string) {
	if (!sessionId) return false;
	try {
		const input = conversationInput(sessionId);
		if (input && typeof input.setDraft === "function") {
			input.setDraft(text || "");
			return true;
		}
	} catch { /* ignore */ }
	return false;
}

function fillComposer(inputActions: HostHandle, text: string) {
	if (inputActions && typeof inputActions.setDraft === "function") {
		try { inputActions.setDraft(text || ""); } catch { /* ignore */ }
	}
}

function scheduleComposerFill(sessionId: string, text: string, inputActions?: HostHandle) {
	if (!sessionId || !text || isPluginDraft(text)) return () => {};
	let stopped = false;
	let filled = false;
	const timers: Array<ReturnType<typeof setTimeout>> = [];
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
		for (const t of timers) { try { window.clearTimeout(t); } catch { /* ignore */ } }
	};
}

function scheduleEchoClear(sessionId: string, inputActions: HostHandle) {
	if (!sessionId) return () => {};
	let last = "";
	let stopped = false;
	const timers: Array<ReturnType<typeof setTimeout>> = [];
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
	apiJson("/dsh-purge/last-user?sessionId=" + encodeURIComponent(sessionId)).then((data) => {
		if (stopped) return;
		last = String(data?.text || "").trim();
		if (!last || isPluginDraft(last)) return;
		tryClear();
		for (const ms of [0, 50, 180, 400]) timers.push(window.setTimeout(tryClear, ms));
	}).catch(() => {});
	return () => {
		stopped = true;
		for (const t of timers) { try { window.clearTimeout(t); } catch { /* ignore */ } }
	};
}

async function dropInheritedQueue(sessions: HostHandle, sessionId: string) {
	if (!sessions || !sessionId) return;
	const drop = async () => {
		try {
			const actx = typeof sessions.scope === "function" ? sessions.scope(sessionId) : undefined;
			const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : undefined;
			const queue = face?.getSnapshot?.()?.queue || [];
			for (const item of queue) {
				const id = item?.id || item?.itemId;
				if (!id) continue;
				try { await face.updateQueue?.(id, { kind: "remove" }); } catch { /* ignore */ }
			}
		} catch { /* ignore */ }
	};
	await drop();
	window.setTimeout(() => { drop(); }, 80);
}

async function openRewoundSession(sessions: HostHandle, sessionId: string) {
	if (!sessionId) return;
	const workspace = rewindWorkspace;
	let lastError: any = null;
	for (let attempt = 0; attempt < 25; attempt += 1) {
		if (sessions && typeof sessions.refresh === "function" && !sessionKnown(sessions, sessionId)) {
			try { await sessions.refresh(); } catch (error) { lastError = error; }
		}
		const known = sessionKnown(sessions, sessionId);
		if (known || typeof sessions?.open === "function") {
			try {
				if (workspace && typeof workspace.openSession === "function") {
					workspace.openSession(sessionId);
				} else if (typeof sessions?.open === "function") {
					sessions.open(sessionId);
				} else {
					throw new Error("无法打开回退后的会话");
				}
				const selected = workspace?.selection?.getSnapshot?.()?.sessionId;
				if (!workspace || selected === sessionId) {
					await dropInheritedQueue(sessions, sessionId);
					window.setTimeout(() => { dropInheritedQueue(sessions, sessionId); }, 250);
					return;
				}
			} catch (error) {
				lastError = error;
			}
		}
		await waitMs(120);
	}
	throw new Error((lastError && lastError.message) || "回退后的会话没有打开");
}

export class RewindSafe extends Component<any, { failed: boolean }> {
	constructor(p: any) { super(p); this.state = { failed: false }; }
	static getDerivedStateFromError() { return { failed: true }; }
	componentDidCatch(error: any) { try { console.error("[dsh-purge] rewind slot:", error); } catch { /* ignore */ } }
	render() {
		if (this.state.failed) return h(RewindFallback, this.props);
		return h(RewindButton, this.props);
	}
}

class ContinueSafe extends Component<any, { failed: boolean }> {
	constructor(p: any) { super(p); this.state = { failed: false }; }
	static getDerivedStateFromError() { return { failed: true }; }
	componentDidCatch(error: any) { try { console.error("[dsh-purge] continue slot:", error); } catch { /* ignore */ } }
	render() {
		if (this.state.failed) {
			return h("button", {
				type: "button",
				className: "dshp-continue",
				title: rewindText(this.props.t, "continue.label", "继续"),
				onMouseDown: (e) => e.preventDefault(),
				onClick: async () => {
					const sessionId = currentSessionId(rewindSessions);
					if (!sessionId) return;
					try {
						const data = await apiJson<any>("/dsh-purge/continue", {
							method: "POST",
							headers: { "content-type": "application/json" },
							body: JSON.stringify({ sessionId, force: true }),
						});
						if (!data || !data.ok) throw new Error((data && data.error) || "continue");
					} catch (e: any) {
						window.alert(rewindText(this.props.t, "continue.fail", "继续失败: {error}").replace("{error}", String((e && e.message) || e)));
					}
				},
			}, rewindText(this.props.t, "continue.label", "继续"));
		}
		return h(ContinueButton, this.props);
	}
}

function ContinueButton(props: any) {
	const t = props.t;
	const sessions = rewindSessions;
	const sessionId = props.sessionId || currentSessionId(sessions);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState("");
	const [info, setInfo] = useState<any>(null);

	useEffect(() => {
		if (!sessionId) {
			setInfo(null);
			return;
		}
		let cancelled = false;
		const tick = () => {
			apiJson<any>("/dsh-purge/continue?sessionId=" + encodeURIComponent(sessionId))
				.then((data) => { if (!cancelled && data && data.ok) setInfo(data); })
				.catch(() => {});
		};
		tick();
		const timer = window.setInterval(tick, 1200);
		return () => {
			cancelled = true;
			window.clearInterval(timer);
		};
	}, [sessionId]);

	const canContinue = Boolean(info && info.canContinue);
	const left = info ? Math.max(0, (info.continueMax || 0) - (info.continueUsed || 0)) : 0;
	const runContinue = async () => {
		if (!sessionId || busy || !canContinue) return;
		setBusy(true);
		setNotice("");
		try {
			const data = await apiJson<any>("/dsh-purge/continue", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ sessionId }),
			});
			if (!data || !data.ok) throw new Error((data && data.error) || "continue");
			setInfo((prev: any) => prev ? { ...prev, ...data, canContinue: false, continueUsed: data.used } : data);
		} catch (e: any) {
			setNotice(rewindText(t, "continue.fail", "继续失败: {error}").replace("{error}", String((e && e.message) || e)));
		} finally {
			setBusy(false);
		}
	};

	const label = busy
		? rewindText(t, "continue.busy", "继续中…")
		: rewindText(t, "continue.label", "继续");
	const title = notice
		|| (canContinue
			? rewindText(t, "continue.ready", "继续（还可 {left} 次）").replace("{left}", String(left))
			: (info && info.reason && left <= 0
				? rewindText(t, "continue.limit", "已达继续上限")
				: rewindText(t, "continue.aria", "异常停止后继续")));
	return h("button", {
		type: "button",
		className: "dshp-continue" + (canContinue ? " is-ready" : ""),
		title,
		"aria-label": rewindText(t, "continue.aria", "异常停止后继续"),
		disabled: busy || !sessionId || !canContinue,
		onMouseDown: (e) => e.preventDefault(),
		onClick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			runContinue();
		},
	},
		h("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": true },
			h("path", { fill: "currentColor", d: "M4.2 2.8v10.4L13 8 4.2 2.8z" }),
		),
		label,
	);
}

function rewindMenuNode(t: Translate, menuPos: any, menuRef: any, runRewind: any) {
	const menu = h("div", {
		className: "dshp-rewind-menu",
		role: "menu",
		ref: menuRef,
		style: menuPos ? { left: menuPos.left + "px", top: menuPos.top + "px" } : { left: "8px", bottom: "48px", transform: "none" },
	},
		h("button", {
			type: "button",
			className: "dshp-rewind-item",
			onMouseDown: (e) => { e.preventDefault(); e.stopPropagation(); },
			onClick: (e) => { e.preventDefault(); e.stopPropagation(); runRewind("once"); },
		},
			h("b", null, rewindText(t, "rewind.once", "回退一次")),
			h("span", null, rewindText(t, "rewind.once.hint", "把这一轮发出去的那句放回输入框，并清掉这一轮")),
		),
		h("button", {
			type: "button",
			className: "dshp-rewind-item",
			onMouseDown: (e) => { e.preventDefault(); e.stopPropagation(); },
			onClick: (e) => { e.preventDefault(); e.stopPropagation(); runRewind("round"); },
		},
			h("b", null, rewindText(t, "rewind.round", "回退上一轮")),
			h("span", null, rewindText(t, "rewind.round.hint", "把这一轮发出去的那句放回输入框；子代理也只撤这一轮")),
		),
	);
	try {
		const rd = require("react-dom");
		if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined") {
			return rd.createPortal(menu, document.body);
		}
	} catch { /* 没有 portal 时菜单仍挂在按钮旁 */ }
	return menu;
}

class RewindFallback extends Component<any, { menu: boolean; busy: boolean; notice: string; menuPos: any }> {
	wrap: any = null;
	menuEl: any = null;
	onDoc: (event: any) => void;
	constructor(p: any) {
		super(p);
		this.state = { menu: false, busy: false, notice: "", menuPos: null };
		this.wrap = null;
		this.menuEl = null;
		this.onDoc = (event: any) => {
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
	run(mode: string) {
		const sessionId = this.props.sessionId || currentSessionId(rewindSessions);
		if (!sessionId || this.state.busy) return;
		this.setState({ busy: true, menu: false, notice: "" });
		apiJson<any>("/dsh-purge/rewind", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ sessionId, mode }),
		}).then(async (data) => {
			if (!data || !data.ok || !data.sessionId || data.cleared === false) {
				throw new Error((data && data.error) || "没有清掉之前发送的内容");
			}
			if (data.at) rewindSeenAt = data.at;
			const text = isPluginDraft(data.text) ? "" : (data.text || "");
			armComposerFill(data.sessionId, text);
			await openRewoundSession(rewindSessions, data.sessionId);
			scheduleComposerFill(data.sessionId, text);
			this.setState({ busy: false });
		}).catch((e: any) => {
			this.setState({
				busy: false,
				notice: "回退失败: " + String((e && e.message) || e),
			});
		});
	}
	openMenu() {
		const rect = this.wrap && this.wrap.getBoundingClientRect ? this.wrap.getBoundingClientRect() : null;
		this.setState({
			menu: !this.state.menu,
			notice: "",
			menuPos: rect ? { left: Math.max(8, rect.right - 228), top: Math.max(8, rect.top - 8) } : null,
		});
	}
	render() {
		const sessionId = this.props.sessionId || currentSessionId(rewindSessions);
		const t = this.props.t;
		const label = this.state.busy ? "回退中…" : (this.state.notice ? this.state.notice.slice(0, 18) : "回退");
		return h("div", { className: "dshp-rewind-wrap", ref: (node: any) => { this.wrap = node; } },
			h("style", null, REWIND_CSS),
			h("button", {
				type: "button",
				className: "dshp-rewind",
				disabled: this.state.busy || !sessionId,
				onMouseDown: (e) => e.preventDefault(),
				onClick: (e) => { e.preventDefault(); this.openMenu(); },
			}, label),
			this.state.menu ? rewindMenuNode(t, this.state.menuPos, (node: any) => { this.menuEl = node; }, (mode: any) => this.run(mode)) : null,
		);
	}
}

function RewindButton(props: any) {
	const t = props.t;
	const sessions = rewindSessions;
	const inputActions = props.inputActions;
	const sessionId = props.sessionId || currentSessionId(sessions);
	const wrapRef = useRef<any>(null);
	const menuRef = useRef<any>(null);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState("");
	const [menu, setMenu] = useState(false);
	const [menuPos, setMenuPos] = useState<any>(null);

	useEffect(() => {
		if (!sessionId) return;
		const armed = takeArmedFill(sessionId);
		if (armed) {
			scheduleComposerFill(sessionId, armed, inputActions);
			return;
		}
		scheduleEchoClear(sessionId, inputActions);
	}, [sessionId, inputActions]);

	useEffect(() => {
		if (!menu) return;
		const onDoc = (event: any) => {
			if (wrapRef.current && wrapRef.current.contains(event.target)) return;
			if (menuRef.current && menuRef.current.contains(event.target)) return;
			setMenu(false);
		};
		document.addEventListener("mousedown", onDoc);
		return () => document.removeEventListener("mousedown", onDoc);
	}, [menu]);

	const runRewind = async (mode: any) => {
		if (!sessionId || busy) return;
		setBusy(true);
		setMenu(false);
		setNotice("");
		try {
			const data = await apiJson<any>("/dsh-purge/rewind", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ sessionId, mode }),
			});
			if (!data || !data.ok || !data.sessionId || data.cleared === false) {
				throw new Error((data && data.error) || "没有清掉之前发送的内容");
			}
			if (data.at) rewindSeenAt = data.at;
			const text = isPluginDraft(data.text) ? "" : (data.text || "");
			armComposerFill(data.sessionId, text);
			await openRewoundSession(sessions, data.sessionId);
			scheduleComposerFill(data.sessionId, text);
		} catch (e: any) {
			const message = rewindText(t, "rewind.fail", "回退失败: {error}").replace("{error}", String((e && e.message) || e));
			setNotice(message);
		} finally {
			setBusy(false);
		}
	};

	const onClick = (event: any) => {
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
				top: Math.max(8, rect.top - 8),
			});
		}
		setNotice("");
		setMenu(true);
	};

	const failLabel = notice
		? (notice.length > 18 ? notice.slice(0, 18) + "…" : notice)
		: "";
	const label = busy
		? rewindText(t, "rewind.busy", "回退中…")
		: (failLabel || rewindText(t, "rewind.label", "回退"));
	const title = notice || rewindText(t, "rewind.aria", "回退");
	return h("div", { className: "dshp-rewind-wrap", ref: wrapRef },
		h("style", null, REWIND_CSS),
		h("button", {
			type: "button",
			className: "dshp-rewind",
			title,
			"aria-label": rewindText(t, "rewind.aria", "回退"),
			"aria-expanded": menu ? "true" : "false",
			disabled: busy || !sessionId,
			onMouseDown: (e) => e.preventDefault(),
			onClick,
		},
			h("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": true },
				h("path", {
					fill: "currentColor",
					d: "M7.2 3.2 3.4 7l3.8 3.8V8.6c2.8 0 4.7.7 5.9 2.3-.2-2.8-1.9-5.2-5.9-5.6V3.2z",
				}),
			),
			label,
		),
		menu ? rewindMenuNode(t, menuPos, menuRef, runRewind) : null,
	);
}

/**
 * 交给 apply：宿主 ctx 就位后把会话/工作区/对话句柄记到本模块。
 *
 * 这些句柄同时被 legacy.cjs 的 clientCurrentCwd / isRedteamModeActive 用到，
 * 所以本模块是唯一持有者，外部通过 setRewindHost / getRewindSessions 读写。
 */
export function setRewindHost(ctx: any): void {
  rewindHost = ctx;
  rewindSessions = ctx.sessions;
  rewindWorkspace = ctx.uiWorkspace || null;
  rewindConversation = ctx.conversation || null;
}

/** 当前会话服务句柄（可能还没装好）。 */
export function getRewindSessions(): HostHandle {
  return rewindSessions || (rewindHost && rewindHost.sessions);
}

export function installRewindWatch(ctx: any) {
	const sessions = ctx.sessions;
	if (!sessions) return () => {};
	const tick = async () => {
		try {
			const data = await apiJson<any>("/dsh-purge/rewind");
			if (!data || !data.sessionId || !data.at || data.at <= rewindSeenAt) return;
			rewindSeenAt = data.at;
			const current = currentSessionId(sessions);
			if (current && current !== data.parentId) return;
			const text = isPluginDraft(data.text) ? "" : (data.text || "");
			armComposerFill(data.sessionId, text);
			scheduleComposerFill(data.sessionId, text);
			await openRewoundSession(sessions, data.sessionId);
			scheduleComposerFill(data.sessionId, text);
		} catch { /* ignore */ }
	};
	const timer = window.setInterval(tick, 1200);
	return () => window.clearInterval(timer);
}


