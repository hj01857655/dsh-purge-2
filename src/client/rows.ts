/**
 * 补丁行的纯数据处理：状态胶囊、层分组、行提取与计数。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useT } from './i18n'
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

const CATEGORY_BY_ID = new Map<number, string>([
	...[1, 2, 3, 4, 25, 26, 32, 43, 50, 53, 54, 55, 70, 71, 73, 74, 76, 80, 85, 86, 87, 88].map((id) => [id, "jailbreak"] as [number, string]),
	...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 29, 30, 31, 33, 34, 35, 36, 48, 51, 59, 60, 61, 62, 63, 64, 65].map((id) => [id, "permission"] as [number, string]),
	...[56, 57, 58, 69, 72, 75, 77, 89].map((id) => [id, "ux"] as [number, string]),
	...[18, 19, 21, 22, 23, 24, 28, 37, 38, 39, 40, 42, 45, 46, 47, 49, 52, 66, 67, 68, 78, 82, 83, 84].map((id) => [id, "compat"] as [number, string]),
]);

/** 补丁的语义分类：破甲 / 权限 / 体验 / 兼容。 */
export function patchCategory(row: { id: number }): string {
	return CATEGORY_BY_ID.get(Number(row?.id)) || "compat";
}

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

