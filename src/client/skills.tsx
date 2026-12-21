import * as React from 'react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useT, hostText, hostSurfaceOf } from './i18n'
import { apiJson, skillsApi, skillsRouteMissing } from './api'
import { formatSize, noticeNode, Btn, type Notice } from './ui'

// 遗留 h() 调用，逐步改写为 JSX
const h = React.createElement

/** 技能分组顺序：先按 role，逆向类按 id 关键词单独成组。 */
const ROLE_ORDER = ["recon", "vuln-scan", "exploit", "internal", "reverse", "dev", "plan"]
const REVERSE_ID_RE = /reverse|frida|keygen|deobfusc|obfusc|env-patch|font-|protocol-signature|wasm|binary-protocol|traffic-capture|spa-data|anti-bot|captcha|crypto-ident|memory-rev|apk|dotnet|android|ios|miniprogram/

/** 技能列表里的一条。字段随后端版本增删，除 id 外一律可选。 */
export interface SkillEntry {
  id: string
  description?: string
  role?: string
  size?: number
  valid?: boolean
}

/** skills status 响应。 */
export interface SkillsStatus {
  ok?: boolean
  error?: unknown
  skills?: SkillEntry[]
  plugin_version?: string
  localVersion?: string
  imported?: unknown[]
  description?: unknown
  content?: unknown
}

/** 判定条目所属分组。 */
export function groupOf(item: unknown): string {
  const entry = item as { id?: unknown; role?: unknown } | null | undefined
  if (REVERSE_ID_RE.test(String((entry && entry.id) || ""))) return "reverse"
  const role = String((entry && entry.role) || "")
  return ROLE_ORDER.includes(role) ? role : "dev"
}

export function skillUiAllowed(d: unknown): boolean {
			if (!d) return false;
			const info = d as { plugin_version?: unknown; localVersion?: unknown };
			const ver = String(info.plugin_version || info.localVersion || "").replace(/^v/i, "");
			if (/^1\.1\.11(?:-|$)/.test(ver)) return false;
			const parts = ver.match(/^(\d+)\.(\d+)\.(\d+)/);
			if (!parts) return false;
			if (+parts[1] !== 1) return +parts[1] > 1;
			if (+parts[2] !== 1) return +parts[2] > 1;
			return +parts[3] >= 12;
		}

/** 技能：上传/导入、列表与编辑器。 */
export function SkillsSection() {
			const t = useT();
			const tRef = useRef(t);
			tRef.current = t;
			const [onBeta, setOnBeta] = useState(false);
			const [st, setSt] = useState<SkillsStatus | null>(null);
			const [editId, setEditId] = useState<string | null>(null);
			const [editDesc, setEditDesc] = useState("");
			const [content, setContent] = useState("");
			const [busy, setBusy] = useState(false);
			const [notice, setNotice] = useState<Notice>({ kind: "idle", text: "" });
			const zipRef = useRef<HTMLInputElement | null>(null);
			const folderRef = useRef<HTMLInputElement | null>(null);
			const areaRef = useRef<HTMLTextAreaElement | null>(null);
			// 技能多起来后靠搜索定位，避免一屏几十项滚动
			const [q, setQ] = useState("");
			// 角色筛选：空串表示全部
			const [roleFilter, setRoleFilter] = useState("");

			const loadStatus = useCallback(() => {
				const tr = tRef.current;
				const fail = (e: unknown) => {
					setSt({ ok: false, skills: [] });
					setNotice({
						kind: "error",
						text: skillsRouteMissing(e) ? tr("err.skills.needRestart") : tr("err.skills", { error: e instanceof Error ? e.message : String(e || "bad response") }),
					});
				};
				const apply = (d: SkillsStatus) => {
					if (d && d.ok) setSt({ ok: true, skills: d.skills || [] });
					else fail({ message: (d && d.error) || "bad response" });
				};
				apiJson<SkillsStatus>("/dsh-purge/status")
					.then((d) => {
						const allowed = skillUiAllowed(d);
						setOnBeta(allowed);
						if (!allowed) {
							setSt(null);
							return;
						}
						if (d.skills) {
							apply({ ok: true, skills: d.skills });
							return;
						}
						skillsApi<SkillsStatus>("status").then(apply).catch(fail);
					})
					.catch(() => {
						setOnBeta(false);
						setSt(null);
					});
			}, []);

			useEffect(() => { loadStatus(); }, [loadStatus]);

			const doPost = useCallback((action: string, payload?: Record<string, unknown>, after?: (d: SkillsStatus) => void) => {
				setBusy(true);
				setNotice({ kind: "idle", text: "" });
				skillsApi<SkillsStatus>(action, payload)
					.then((d) => {
						if (d && d.ok) {
							setNotice({ kind: "ok", text: t("ok.done") });
							loadStatus();
							if (after) after(d);
						} else {
							setNotice({ kind: "error", text: t("err.action", { error: String((d && d.error) || "") }) });
						}
					})
					.catch((e: unknown) => setNotice({
						kind: "error",
						text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e instanceof Error ? e.message : String(e) }),
					}))
					.finally(() => setBusy(false));
			}, [loadStatus, t]);

			const openSkill = useCallback((id: string) => {
				setBusy(true);
				setNotice({ kind: "idle", text: "" });
				skillsApi<SkillsStatus>("read", { id: id })
					.then((d) => {
						if (d.ok) {
							setEditId(id);
							setEditDesc(String(d.description || ""));
							setContent(typeof d.content === "string" ? d.content : "");
						} else setNotice({ kind: "error", text: t("err.read", { error: String(d.error || "") }) });
					})
					.catch((e: unknown) => setNotice({ kind: "error", text: t("err.read", { error: e instanceof Error ? e.message : String(e) }) }))
					.finally(() => setBusy(false));
			}, [t]);

			const clearEditor = () => {
				setEditId(null);
				setEditDesc("");
				setContent("");
				setNotice({ kind: "idle", text: "" });
			};

			useEffect(() => {
				if (!editId) return undefined;
				const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) clearEditor(); };
				window.addEventListener("keydown", onKey);
				const focus = window.setTimeout(() => { try { areaRef.current?.focus(); } catch { /* ignore */ } }, 0);
				return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(focus); };
			}, [editId, busy]);

			const readAsBase64 = (file: File): Promise<string> => new Promise<string>((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => {
					const text = String(reader.result || "");
					const at = text.indexOf(",");
					resolve(at >= 0 ? text.slice(at + 1) : text);
				};
				reader.onerror = () => reject(new Error(t("need.import")));
				reader.readAsDataURL(file);
			});

			const importZip = (file: File | null | undefined) => {
				if (!file) {
					setNotice({ kind: "error", text: t("need.import") });
					return;
				}
				setBusy(true);
				setNotice({ kind: "ok", text: t("skills.importing") });
				readAsBase64(file)
					.then((data) => skillsApi<SkillsStatus>("import", { data, name: file.name }))
					.then((d) => {
						if (!d || !d.ok) throw new Error(String((d && d.error) || ""));
						setNotice({ kind: "ok", text: t("saved.import", { count: String((d.imported || []).length || 1) }) });
						loadStatus();
					})
					.catch((e: unknown) => setNotice({
						kind: "error",
						text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e instanceof Error ? e.message : String(e) }),
					}))
					.finally(() => setBusy(false));
			};

			const keepFolderFile = (file: File): boolean => {
				const rel = String(file.webkitRelativePath || file.name || "").replace(/\\/g, "/");
				if (!rel || rel.includes("..")) return false;
				if (/(^|\/)(node_modules|\.git|__MACOSX|\.system)(\/|$)/i.test(rel)) return false;
				if (/(^|\/)\._/.test(rel) || /\/\.DS_Store$/i.test(rel)) return false;
				return true;
			};

			const importFolder = (list: FileList | File[] | null | undefined) => {
				const files = Array.from(list || []).filter(keepFolderFile);
				if (!files.length) {
					setNotice({ kind: "error", text: t("err.import.folder") });
					return;
				}
				setBusy(true);
				setNotice({ kind: "ok", text: t("skills.importing") });
				Promise.all(files.map((file) => readAsBase64(file).then((content) => ({
					path: file.webkitRelativePath || file.name,
					content,
					encoding: "base64",
				}))))
					.then((payload) => skillsApi<SkillsStatus>("import", {
						files: payload,
						name: String(payload[0] && payload[0].path || "").split("/")[0],
					}))
					.then((d) => {
						if (!d || !d.ok) throw new Error(String((d && d.error) || ""));
						setNotice({ kind: "ok", text: t("saved.import", { count: String((d.imported || []).length || 1) }) });
						loadStatus();
					})
					.catch((e: unknown) => setNotice({
						kind: "error",
						text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e instanceof Error ? e.message : String(e) }),
					}))
					.finally(() => setBusy(false));
			};

			if (!onBeta) return null;

			const all = (st && Array.isArray(st.skills)) ? st.skills : [];
			const kw = q.trim().toLowerCase();
			// 搜索先过一遍，再按角色筛，两个条件叠加
			const searched = kw
				? all.filter((it) => String(it.id).toLowerCase().includes(kw) || String(it.description || "").toLowerCase().includes(kw))
				: all;
			const shown = roleFilter ? searched.filter((it) => groupOf(it) === roleFilter) : searched;

			// 分桶：固定顺序，空组不渲染；组内有效优先、再按 id 排序
			const buckets = new Map<string, SkillEntry[]>();
			for (const it of shown) {
				const g = groupOf(it);
				if (!buckets.has(g)) buckets.set(g, []);
				buckets.get(g)!.push(it);
			}
			for (const bucket of buckets.values()) {
				bucket.sort((a, b) => Number(b.valid !== false) - Number(a.valid !== false) || String(a.id).localeCompare(String(b.id)));
			}
			// chips 计数基于搜索结果，不受当前筛选影响
			const chipCount = new Map<string, number>();
			for (const it of searched) {
				const g = groupOf(it);
				chipCount.set(g, (chipCount.get(g) || 0) + 1);
			}
			const groups = ROLE_ORDER.filter((g) => buckets.has(g));

			const renderItem = (item: SkillEntry) => {
					const isEdit = item.id === editId;
					return h("div", {
						key: item.id,
						className: "dshp-ruleitem" + (isEdit ? " is-edit" : ""),
						"data-role": groupOf(item),
						role: "button",
						tabIndex: 0,
						onClick: () => openSkill(item.id),
						onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSkill(item.id); } },
					},
						h("div", { className: "dshp-rule-main" },
							h("span", { className: "dshp-rule-name" },
								item.id,
								h("span", { className: "dshp-rule-meta", style: { margin: 0, marginLeft: "auto" } },
									formatSize(item.size)),
							),
							h("span", { className: "dshp-rule-meta dshp-rule-desc", title: item.valid ? (item.description || "") : "" },
								item.valid ? (item.description || "") : t("skills.invalid"),
							),
						),
						h("div", { className: "dshp-rule-ops" },
							h(Btn, {
								tiny: true,
								disabled: busy,
								onClick: (e: React.MouseEvent) => { e.stopPropagation(); openSkill(item.id); },
							}, t("skills.view")),
							h(Btn, {
								tiny: true,
								kind: "danger",
								disabled: busy,
								onClick: (e: React.MouseEvent) => {
									e.stopPropagation();
									if (!window.confirm(t("confirm.delete.skill", { id: item.id }))) return;
									if (editId === item.id) clearEditor();
									doPost("delete", { id: item.id });
								},
							}, t("delete")),
						),
					);
				};

			let list;
			if (!st) {
				list = h("div", { className: "dshp-skel", style: { height: 80, margin: 12 } });
			} else if (all.length === 0) {
				list = h("p", { className: "dshp-empty" }, t("skills.empty"));
			} else if (shown.length === 0) {
				list = h("div", { style: { textAlign: "center", padding: "20px 0" } },
					h("p", { className: "dshp-empty", style: { marginBottom: 8 } }, t("skills.noMatch")),
					h(Btn, { tiny: true, onClick: () => { setQ(""); setRoleFilter(""); } }, t("skills.clearFilters")),
				);
			} else {
				list = groups.map((g) => h(React.Fragment, { key: g },
					h("div", { className: "dshp-group-h", "data-role": g },
						t("skills.role." + g),
						h("em", null, buckets.get(g)!.length),
					),
					buckets.get(g)!.map(renderItem),
				));
			}

			return h("section", { className: "dshp-panel", "aria-label": t("skills.title") },
				h("div", { className: "dshp-head" },
					h("h3", { className: "dshp-title" }, t("skills.title")),
					h("div", { className: "dshp-row", style: { margin: 0 } }, noticeNode(notice)),
				),
				h("div", { className: "dshp-search" },
					h("input", {
						type: "search",
						placeholder: t("skills.search.placeholder"),
						"aria-label": t("skills.search.placeholder"),
						value: q,
						onChange: (e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value),
					}),
					h("em", null, shown.length + " / " + all.length),
					kw ? h(Btn, { tiny: true, onClick: () => setQ("") }, t("skills.clear")) : null,
				),
				// 角色筛选：点一次筛选，再点一次取消
				h("div", { className: "dshp-chips" },
					h("button", {
						type: "button",
						className: roleFilter === "" ? "on" : "",
						onClick: () => setRoleFilter(""),
					}, t("skills.role.all"), h("span", null, searched.length)),
					ROLE_ORDER.filter((g) => chipCount.has(g)).map((g) =>
						h("button", {
							key: g,
							type: "button",
							className: roleFilter === g ? "on" : "",
							onClick: () => setRoleFilter(roleFilter === g ? "" : g),
						}, t("skills.role." + g), h("span", null, chipCount.get(g)))),
				),
				h("p", { className: "dshp-hint", style: { margin: "0 0 10px", color: "var(--dshp-mute)", fontSize: 12 } }, hostText(t, "skills.hint", hostSurfaceOf())),
				h("div", { className: "dshp-rulelist" },
						h("div", { className: "dshp-rulebody" }, list),
						h("div", { className: "dshp-create" },
							h("div", { className: "dshp-create-row" },
								h("input", {
									ref: zipRef,
									type: "file",
									accept: ".zip,.tgz,.tar.gz,.tar,.skill",
									style: { display: "none" },
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
										const file = e.target.files && e.target.files[0];
										e.target.value = "";
										importZip(file);
									},
								}),
								h("input", {
									ref: (el: HTMLInputElement | null) => {
										folderRef.current = el;
										if (!el) return;
										el.setAttribute("webkitdirectory", "");
										el.setAttribute("directory", "");
										el.multiple = true;
									},
									type: "file",
									multiple: true,
									style: { display: "none" },
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
										const files = Array.from((e.target && e.target.files) || []);
										e.target.value = "";
										importFolder(files);
									},
								}),
								h(Btn, {
									kind: "primary",
									tiny: true,
									disabled: busy,
									onClick: () => zipRef.current && zipRef.current.click(),
								}, t("btn.importZip")),
								h(Btn, {
									tiny: true,
									disabled: busy,
									onClick: () => folderRef.current && folderRef.current.click(),
								}, t("btn.importFolder")),
							),
						),
					),
					editId ? h("div", {
						key: "skill-modal",
						className: "dshp-modal-bg",
						role: "dialog",
						"aria-modal": "true",
						"aria-label": editId,
						onClick: (e: React.MouseEvent) => { if (e.target === e.currentTarget && !busy) clearEditor(); },
					},
						h("div", { className: "dshp-modal", style: { width: "min(760px, 100%)", maxHeight: "min(82vh, 760px)", display: "flex", flexDirection: "column", gap: 12 } },
							h("h4", { style: { margin: 0, fontSize: 16, wordBreak: "break-all" } }, editId),
							h("div", { className: "dshp-row", style: { margin: 0 } },
								h("input", {
									className: "dshp-field",
									placeholder: t("ph.skill.desc"),
									value: editDesc,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEditDesc(e.target.value),
								}),
							),
							h("textarea", {
								ref: areaRef,
								className: "dshp-area",
								style: { flex: 1, minHeight: 320, overflow: "auto" },
								value: content,
								onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => setContent(e.target.value),
								spellCheck: false,
								placeholder: "",
							}),
							noticeNode(notice) ? h("div", { className: "dshp-row", style: { margin: 0 } }, noticeNode(notice)) : null,
							h("div", { className: "dshp-modal-ops", style: { justifyContent: "space-between", alignItems: "center" } },
								h("div", null,
									h(Btn, {
										tiny: true,
										kind: "danger",
										disabled: busy,
										onClick: () => {
											if (!window.confirm(t("confirm.delete.skill", { id: editId }))) return;
											clearEditor();
											doPost("delete", { id: editId });
										},
									}, t("delete")),
								),
								h("div", { style: { display: "flex", gap: 8 } },
									h(Btn, { disabled: busy, onClick: () => clearEditor() }, t("btn.cancel")),
									h(Btn, {
										kind: "primary",
										disabled: busy,
										onClick: () => doPost("save", { id: editId, content, description: editDesc }),
									}, t("btn.saveSkill")),
								),
							),
						),
					) : null,
				);
}
