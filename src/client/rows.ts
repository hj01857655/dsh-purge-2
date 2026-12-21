/**
 * 补丁行的纯数据处理：状态胶囊、层分组、行提取与计数。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useT, NS } from './i18n'
import { statusKind, statusLabel } from './ui.tsx'

const h = React.createElement

export function Pill({ value, label }: { value: any; label?: string }): any {
	const t = useT();
	return h("span", { className: "dshp-pill is-" + statusKind(value) }, label || statusLabel(value, t));
}

export const LAYER_GROUP = {
	"提示词": "prompt",
	"代码": "code",
	"工具": "tools",
	"0.1.5 兼容": "compat",
	"0.2.0 兼容": "dsh20",
};
export const GROUP_ORDER = ["prompt", "code", "tools", "compat", "dsh20"];

export function patchRowsOf(state: any): any[] {
	if (!state || !state.ai_base) return [];
	const fromList = Array.isArray(state.patches) ? state.patches : null;
	const rows = fromList
		? fromList.map((p: any) => ({
			id: Number(p.id),
			st: p.status || "missing_file",
			layer: p.layer || "",
		}))
		: Object.keys(state.patch_status || {}).map((id) => ({
			id: Number(id),
			st: state.patch_status[id],
			layer: "",
		}));
	return rows.filter((r: any) => r.st && r.st !== "na" && Number.isFinite(r.id));
}

export function tallyPatches(rows: any[]): any {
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

