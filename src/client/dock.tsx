/**
 * 停靠面板：开合状态总线、几何持久化、首次安装的用户须知弹窗。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useState, useEffect } from 'react'
import { useT, NS } from './i18n'

const h = React.createElement
declare const require: (id: string) => any

const WELCOME_KEY = "dsh-purge-user-notice-v1";

function readWelcomeAck(): boolean {
	try { return window.localStorage.getItem(WELCOME_KEY) === "1"; } catch { return false; }
}
function writeWelcomeAck(): void {
	try { window.localStorage.setItem(WELCOME_KEY, "1"); } catch { /* ignore */ }
}

let dockBus = { open: false, tab: "clean", listeners: new Set() };
function getDock(): any { return dockBus; }
function setDock(patch: any) {
	dockBus = Object.assign({}, dockBus, patch);
	(dockBus.listeners as Set<any>).forEach((fn: any) => { try { fn(dockBus); } catch { /* ignore */ } });
}
export function useDock(): any {
	const [st, setSt] = useState(dockBus);
	useEffect(() => {
		const fn = (next: any) => setSt(next);
		dockBus.listeners.add(fn);
		return () => { dockBus.listeners.delete(fn); };
	}, []);
	return st;
}

function openDockClean(): void {
	setDock({ open: true, tab: "clean" });
}
export function toggleDock(): void {
	if (dockBus.open) setDock({ open: false });
	else openDockClean();
}

const DOCK_GEOM_KEY = "dsh-purge-dock-geom-v4";
/* 默认停在右上，底边留在输入框上面。拖动之后停在用户松开的位置，只保证不拖出窗口。 */
const DOCK_COMPOSER_CLEAR = 172;
function defaultDockGeom(): any {
	const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
	const vh = typeof window !== "undefined" ? window.innerHeight : 800;
	const w = Math.min(620, Math.max(380, vw - 16));
	const y = 48;
	const h = Math.max(240, Math.min(640, vh - y - DOCK_COMPOSER_CLEAR));
	return { x: Math.max(8, vw - w - 8), y: y, w: w, h: h };
}
function clampDockGeom(g: any): any {
	const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
	const vh = typeof window !== "undefined" ? window.innerHeight : 800;
	const w = Math.min(Math.max(380, Number(g && g.w) || 620), Math.max(380, vw - 16));
	const h = Math.min(Math.max(240, Number(g && g.h) || 520), Math.max(240, vh - 16));
	const x = Math.min(Math.max(8, Number(g && g.x) || 8), Math.max(8, vw - w - 8));
	const y = Math.min(Math.max(8, Number(g && g.y) || 8), Math.max(8, vh - Math.min(h, vh - 16) - 8));
	return { x: x, y: y, w: w, h: h };
}
function loadDockGeom(): any {
	try {
		const raw = JSON.parse(window.localStorage.getItem(DOCK_GEOM_KEY) || "null");
		if (raw && typeof raw === "object") return clampDockGeom(raw);
	} catch { /* ignore */ }
	return clampDockGeom(defaultDockGeom());
}
function saveDockGeom(g: any): void {
	try { window.localStorage.setItem(DOCK_GEOM_KEY, JSON.stringify(clampDockGeom(g))); } catch { /* ignore */ }
}

export function WelcomeNotice(): any {
	const t = useT();
	const [open, setOpen] = useState(() => !readWelcomeAck());
	const [checked, setChecked] = useState(false);
	if (!open) return null;
	const repo = t("welcome.repo");
	const node = h("div", { className: "dshp-auth-mask", role: "dialog", "aria-modal": "true" },
		h("div", { className: "dshp-auth-modal", style: { width: "min(560px,100%)" } },
			h("h2", null, t("welcome.title")),
			h("div", { className: "muted", style: { color: "var(--dsw-alias-label-secondary,#999)", fontSize: 12 } }, t("welcome.lead")),
			h("div", { className: "dshp-auth-warn" }, t("welcome.warn")),
			h("div", { className: "dshp-auth-legal", style: { height: "auto", maxHeight: 280 } },
				h("p", null, t("welcome.body")),
				h("p", null,
					h("a", {
						href: repo,
						target: "_blank",
						rel: "noopener noreferrer",
						style: { color: "var(--dsw-alias-label-brand, #8fbf9a)", wordBreak: "break-all" },
					}, repo),
				),
				h("h3", null, t("welcome.bans")),
				h("p", null, t("welcome.ban1")),
				h("p", null, t("welcome.ban2")),
				h("p", null, t("welcome.ban3")),
			),
			h("div", { className: "dshp-auth-checks" },
				h("label", null,
					h("input", {
						type: "checkbox",
						checked: checked,
						onChange: (e) => setChecked(!!(e && e.target && e.target.checked)),
					}),
					h("span", null, t("welcome.check")),
				),
			),
			h("div", { className: "dshp-auth-ops" },
				h("button", {
					type: "button",
					className: "primary",
					disabled: !checked,
					onClick: () => {
						if (!checked) return;
						writeWelcomeAck();
						setOpen(false);
					},
				}, t("welcome.ok")),
			),
		),
	);
	try {
		const rd = require("react-dom");
		if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined" && document.body) {
			return rd.createPortal(node, document.body);
		}
	} catch { /* ignore */ }
	return node;
}

