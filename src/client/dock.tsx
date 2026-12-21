/**
 * 首次安装的用户须知弹窗。
 *
 * 原还含停靠面板的开合总线与几何持久化；渲染它的 PurgeLauncher / TabRowPurgeMount
 * 从未被 apply 注册（产物里 0 次），总线因此没有任何写入者，一并删除。
 */
import * as React from 'react'
import { useState } from 'react'
import { useT } from './i18n'

const h = React.createElement
declare const require: (id: string) => any

const WELCOME_KEY = "dsh-purge-user-notice-v1";

function readWelcomeAck(): boolean {
	try { return window.localStorage.getItem(WELCOME_KEY) === "1"; } catch { return false; }
}
function writeWelcomeAck(): void {
	try { window.localStorage.setItem(WELCOME_KEY, "1"); } catch { /* ignore */ }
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

