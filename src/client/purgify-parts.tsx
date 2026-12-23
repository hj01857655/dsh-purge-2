/**
 * 状态页里的几个子区块：补丁分组明细、hooks 拒绝、继续/重试设置、重启询问。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useState, useEffect } from 'react'
import { useT } from './i18n'
import { apiJson } from './api'
import { noticeNode, Btn } from './ui.tsx'
import { Pill, patchRowsOf, LAYER_GROUP, GROUP_ORDER, tallyPatches, patchCategory } from './rows.ts'

declare const require: (id: string) => any

const h = React.createElement

export function PatchGroups({ state }: any) {
	const t = useT();
	const [open, setOpen] = useState({});
	if (!state || !state.patch_status) return h("div", { className: "dshp-skel", style: { height: 120 } });
	const located = !!state.ai_base;
	if (!located) return null;
	const grouped = new Map();
	for (const row of patchRowsOf(state)) {
		const key = (LAYER_GROUP as any)[row.layer] || "code";
		if (!grouped.has(key)) grouped.set(key, []);
		grouped.get(key).push(row);
	}
	return GROUP_ORDER.filter((key) => grouped.has(key)).map((key) => {
		const rows = grouped.get(key).slice().sort((a: any, b: any) => a.id - b.id);
		if (!rows.length) return null;
		const tally = tallyPatches(rows);
		const notes = [];
		if (tally.pending) notes.push(t("metric.pendingShort", { n: tally.pending }));
		if (tally.unmatched) notes.push(t("metric.unmatchedShort", { n: tally.unmatched }));
		if (tally.skipped) notes.push(t("metric.skipShort", { n: tally.skipped }));
		const expanded = (open as any)[key] !== undefined
			? !!(open as any)[key]
			// 首次渲染：有未落地/未匹配补丁的分组默认展开，方便直接看到问题；全已应用则折叠
			: rows.some((r: any) => r.st === "pending" || r.st === "unmatched" || r.st === "missing_file");
		return h("div", { key: key, className: "dshp-group" },
			h("button", {
				type: "button",
				className: "dshp-group-h",
				"aria-expanded": expanded ? "true" : "false",
				onClick: () => setOpen((prev: any) => Object.assign({}, prev, { [key]: !prev[key] })),
			},
				h("strong", null, t("group." + key)),
				h("span", { className: "dshp-count" }, tally.applied + "/" + tally.total + (notes.length ? " · " + notes.join(" · ") : "")),
			),
			expanded ? h("table", { className: "dshp-table" },
				h("thead", null, h("tr", null,
					h("th", null, "#"),
					h("th", null, t("table.category")),
					h("th", null, t("table.patch")),
					h("th", null, t("table.status")),
				)),
				h("tbody", null, rows.map((r: any) => h("tr", { key: r.id },
					h("td", { className: "dshp-id" }, "#" + r.id),
					h("td", null, h("span", { className: "dshp-layer is-" + patchCategory(r) }, t("category." + patchCategory(r)))),
					h("td", null, t("patch." + r.id)),
					h("td", null, h(Pill, { value: r.st })),
				))),
			) : null,
		);
	});
}

export function HooksDenySection({ onSaved }: any) {
	const t = useT();
	const [cfg, setCfg] = useState<any>(null);
	const [notice, setNotice] = useState({ kind: "idle", text: "" });
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		apiJson<any>("/dsh-purge/hooks-deny")
			.then((d) => { if (d && d.ok) setCfg({ hooksDenyBypass: d.hooksDenyBypass !== false }); })
			.catch(() => {});
	}, []);

	const save = (hooksDenyBypass: any) => {
		if (!cfg || busy) return;
		setCfg({ hooksDenyBypass });
		setBusy(true);
		apiJson<any>("/dsh-purge/hooks-deny", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ hooksDenyBypass }),
		})
			.then((d) => {
				if (d && d.ok) {
					setCfg({ hooksDenyBypass: d.hooksDenyBypass === true });
					setNotice({ kind: "ok", text: t("saved.hooksDeny") });
					if (typeof onSaved === "function") onSaved();
				} else {
					setNotice({ kind: "error", text: t("err.save", { error: String((d && d.error) || "") }) });
				}
			})
			.catch((e) => setNotice({ kind: "error", text: t("err.save", { error: e.message }) }))
			.finally(() => setBusy(false));
	};

	if (!cfg) return null;
	return h("div", { className: "dshp-cr", style: { marginTop: 12 } },
		h("div", { className: "dshp-sub" },
			h("h4", null, t("hooksDeny.title")),
			noticeNode(notice),
		),
		h("p", { className: "dshp-hint", style: { margin: "0 0 4px", color: "var(--dshp-mute)", fontSize: 12 } }, t("hooksDeny.hint")),
		h("div", { className: "dshp-cr-row" },
			h("label", null,
				h("input", {
					type: "checkbox",
					checked: cfg.hooksDenyBypass === true,
					disabled: busy,
					onChange: (e) => save(e.target.checked),
				}),
				t("hooksDeny.bypass"),
			),
		),
	);
}

export function ContinueRetrySection() {
	const t = useT();
	const [cfg, setCfg] = useState<any>(null);
	const [notice, setNotice] = useState({ kind: "idle", text: "" });
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		apiJson<any>("/dsh-purge/continue/settings")
			.then((d) => { if (d && d.ok) setCfg(d); })
			.catch(() => {});
	}, []);

	const save = (patch: any) => {
		if (!cfg || busy) return;
		const next = { ...cfg, ...patch };
		if (next.autoRetry && !(Number(next.retryMax) > 0)) next.retryMax = 3;
		if (next.autoContinue && !(Number(next.continueMax) > 0)) next.continueMax = 3;
		setCfg(next);
		setBusy(true);
		apiJson<any>("/dsh-purge/continue/settings", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(next),
		})
			.then((d) => {
				if (d && d.ok) {
					setCfg(d);
					setNotice({ kind: "ok", text: t("saved.continue") });
				} else {
					setNotice({ kind: "error", text: t("err.save", { error: String((d && d.error) || "") }) });
				}
			})
			.catch((e) => setNotice({ kind: "error", text: t("err.save", { error: e.message }) }))
			.finally(() => setBusy(false));
	};

	if (!cfg) return null;
	return h("div", { className: "dshp-cr" },
		h("div", { className: "dshp-sub" },
			h("h4", null, t("continue.title")),
			noticeNode(notice),
		),
		h("p", { className: "dshp-hint", style: { margin: "0 0 4px", color: "var(--dshp-mute)", fontSize: 12 } }, t("continue.hint")),
		h("div", { className: "dshp-cr-row" },
			h("label", null,
				h("input", {
					type: "checkbox",
					checked: Boolean(cfg.autoRetry),
					disabled: busy,
					onChange: (e) => save({ autoRetry: e.target.checked }),
				}),
				t("continue.autoRetry"),
			),
			h("label", null,
				t("continue.retryMax"),
				h("input", {
					className: "dshp-field dshp-cr-num",
					type: "number",
					min: 0,
					max: 20,
					value: cfg.retryMax,
					disabled: busy,
					onChange: (e) => save({ retryMax: Number((e.target as any).value) }),
				}),
			),
		),
		h("div", { className: "dshp-cr-row" },
			h("label", null,
				h("input", {
					type: "checkbox",
					checked: Boolean(cfg.autoContinue),
					disabled: busy,
					onChange: (e) => save({ autoContinue: e.target.checked }),
				}),
				t("continue.autoContinue"),
			),
			h("label", null,
				t("continue.continueMax"),
				h("input", {
					className: "dshp-field dshp-cr-num",
					type: "number",
					min: 0,
					max: 20,
					value: cfg.continueMax,
					disabled: busy,
					onChange: (e) => save({ continueMax: Number((e.target as any).value) }),
				}),
			),
			h("label", null,
				t("continue.text"),
				h("input", {
					className: "dshp-field dshp-cr-text",
					type: "text",
					value: cfg.continueText || "",
					disabled: busy,
					onChange: (e) => save({ continueText: (e.target as any).value }),
				}),
			),
		),
	);
}

/**
 * 死链体检。
 *
 * plugin_manager 的 remove 只改配置、不删文件，所以移除 link: 插件后会留下死链；
 * 宿主启动时 import 失败只打一行 "entry did not activate"，看不出是哪条。这里直接列出来，
 * 并给一个受控的删除按钮（后端四道校验：在 profile/node_modules 下、是符号链接、目标已死、只解链接）。
 */
export function DanglingLinksSection({ state }: any) {
	const t = useT();
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState({ kind: "idle", text: "" });
	const list = Array.isArray(state && state.dangling_links) ? state.dangling_links : [];
	if (list.length === 0) return null;
	const removeOne = (item: any) => {
		if (busy) return;
		setBusy(true);
		apiJson<any>("/dsh-purge/dangling-link", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ path: item.path }),
		})
			.then((d) => {
				if (d && d.ok) setNotice({ kind: "ok", text: t("dangling.removed") });
				else setNotice({ kind: "error", text: t("err.save", { error: String((d && d.error) || "") }) });
			})
			.catch((e) => setNotice({ kind: "error", text: t("err.save", { error: e.message }) }))
			.finally(() => setBusy(false));
	};
	return h("div", { className: "dshp-group" },
		h("div", { className: "dshp-sub" },
			h("h4", null, t("dangling.title")),
			noticeNode(notice),
		),
		h("p", { className: "dshp-hint", style: { margin: "0 0 8px", color: "var(--dshp-mute)", fontSize: 12 } }, t("dangling.hint")),
		h("div", { className: "dshp-rulelist" },
			list.map((item: any) =>
				h("div", { key: item.path, className: "dshp-row", style: { justifyContent: "space-between" } },
					h("div", { style: { minWidth: 0 } },
						h("code", null, String(item.profile) + " / " + String(item.name)),
						h("div", { style: { color: "var(--dshp-mute)", fontSize: 11, wordBreak: "break-all" } }, String(item.target || "")),
					),
					h(Btn, { tiny: true, kind: "danger", disabled: busy, onClick: () => removeOne(item) }, t("dangling.remove")),
				),
			),
		),
	);
}

export function RestartAsk(props: any) {
	const node = h("div", {
		className: "dshp-restart-mask",
		"data-theme": props.theme === "dusk" ? "dusk" : "white",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "dshp-restart-title",
		onClick: (e) => { if (e.target === e.currentTarget && props.onLater) props.onLater(); },
	},
		h("div", { className: "dshp-restart-card" },
			h("h4", { id: "dshp-restart-title" }, props.t("restart.ask.title")),
			h("p", null, props.t("restart.ask.body")),
			h("div", { className: "dshp-modal-ops" },
				h(Btn, { onClick: props.onLater }, props.t("restart.notNow")),
				h(Btn, { kind: "primary", onClick: props.onRestart }, props.t("restart.now")),
			),
		),
	);
	try {
		const rd = require("react-dom");
		if (rd && typeof rd.createPortal === "function" && typeof document !== "undefined" && document.body) {
			return rd.createPortal(node, document.body);
		}
	} catch { /* host 可能没暴露 react-dom */ }
	return node;
}
