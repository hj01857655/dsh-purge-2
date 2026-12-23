/**
 * 面板主体：状态 / 提示词 / 服务器三个 tab 共用一个控制器。
 * 三个 tab 的渲染分支仍在本函数内（共用同一份状态与处理器）。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useT, hostText, hostSurfaceOf, clientGuessSurface } from './i18n'
import { apiJson, promptBoxEmpty, responseNeedsPrompt, bothInjectEmpty } from './api'
import { shimKind, noticeNode, Btn } from './ui.tsx'
import { patchRowsOf, tallyPatches } from './rows.ts'
import { listedCeiling, keepListedVersion, preferListed, versionChoiceLabel } from './version.ts'
import { restartDsh, detectHostTheme } from './restart.ts'
import { PatchGroups, HooksDenySection, ContinueRetrySection, DanglingLinksSection, RestartAsk } from './purgify-parts.tsx'
import { publishPurgeStatus } from './purge-status.ts'

const h = React.createElement

export function PurgifySection({ tab: secTab = "status" }) {
	const t = useT();
	const tRef = useRef(t);
	tRef.current = t;
	const [state, setState] = useState<any>(null);
	const [override, setOverride] = useState("");
	const [defaultOverride, setDefaultOverride] = useState("");
	const [overrideLoaded, setOverrideLoaded] = useState(false);
	const [ownServers, setOwnServers] = useState("");
	const [ownLoaded, setOwnLoaded] = useState(false);
	const [patchBusy, setPatchBusy] = useState(false);
	const [powerBusy, setPowerBusy] = useState(false);
	const [powerOn, setPowerOn] = useState(true);
	const [updateBusy, setUpdateBusy] = useState(false);
	const [canApplyUpdate, setCanApplyUpdate] = useState(false);
	const [updateJob, setUpdateJob] = useState<any>(null);
	const [askRestart, setAskRestart] = useState(false);
	const suppressRestartAsk = useRef(false);
	const [askUninstall, setAskUninstall] = useState(false);
	const [uninstallBusy, setUninstallBusy] = useState(false);
	const [notice, setNotice] = useState({ kind: "idle", text: "" });
	const [updateNotice, setUpdateNotice] = useState({ kind: "idle", text: "" });
	const [updateInfo, setUpdateInfo] = useState<any>(null);
	const [channel, setChannel] = useState("stable");
	const [pick, setPick] = useState({ stable: "", beta: "" });
	const actionTicket = useRef(0);
	const overrideRef = useRef("");
	const defaultOverrideRef = useRef("");
	const promptSeededRef = useRef(false);
	const promptAreaRef = useRef(null);
	overrideRef.current = override;
	defaultOverrideRef.current = defaultOverride;

	const readPromptBox = () => {
		const node = promptAreaRef.current;
		const live = node && typeof (node as any).value === "string" ? (node as any).value : overrideRef.current;
		overrideRef.current = live || "";
		return overrideRef.current;
	};

	const syncPicks = (d: any) => {
		const versions = (d && d.versions) || [];
		const ceiling = listedCeiling(versions, d && d.localVersion);
		const next = { stable: "", beta: "" };
		for (const id of ["stable", "beta"]) {
			const list = versions.filter((item: any) => item.channel === id && keepListedVersion(item, ceiling));
			const hit = preferListed(list, d && d.localVersion, d && d.pin);
			(next as any)[id] = (hit && hit.ref) || "";
		}
		setPick(next);
	};

	const updateErrorText = (tr: any, e: any) => {
		const msg = String((e && e.message) || e || "");
		if (msg === "timeout" || /aborted|abort|超时/i.test(msg)) return tr("update.timeout");
		if (/\b404\b/.test(msg) || /non-json/.test(msg)) return tr("update.needRestart");
		return tr("update.fail", { error: msg });
	};

	const applyUpdateInfo = useCallback((d: any, tr: any, kind: any) => {
		if (d.channel) setChannel(d.channel);
		setUpdateInfo((prev: any) => {
			const versions = (d.versions && d.versions.length) ? d.versions : ((prev && prev.versions) || []);
			return Object.assign({}, prev || {}, d, { versions });
		});
		if (d.versions && d.versions.length) syncPicks(d);
		if (kind === "check") setCanApplyUpdate(Boolean(d.hasUpdate) && !d.error);
		else if (kind === "done" || kind === "switched" || kind === "channel") setCanApplyUpdate(false);
		const version = d.localVersion || d.localSha || "—";
		const remote = d.remoteVersion || d.remoteSha || "—";
		let text = tr("update.latest", { version });
		if (d.hasUpdate) text = tr("update.available", { remote, local: version });
		if (d.pinned && d.hasUpdate) text = tr("update.pinned", { version, remote });
		if (kind === "switched" || kind === "channel") text = tr("update.switched", { version: d.localVersion || d.remoteVersion || "—" });
		if (kind === "done") text = tr("update.done", { version: d.localVersion || d.remoteVersion || "—" });
		if (d.error) text = d.error;
		setUpdateNotice({ kind: d.ok === false || d.error ? "error" : "ok", text });
	}, []);

	const checkUpdate = useCallback((id: any) => {
		setUpdateBusy(true);
		setUpdateJob({ id: id || "", kind: "check" });
		const tr = tRef.current;
		setUpdateNotice({ kind: "ok", text: tr("update.checking") });
		apiJson<any>("/dsh-purge/update")
			.then((d) => {
				if (!d || (!d.ok && !d.channel)) throw new Error(String((d && d.error) || "check failed"));
				applyUpdateInfo(d, tr, "check");
			})
			.catch((e) => setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) }))
			.finally(() => {
				setUpdateBusy(false);
				setUpdateJob(null);
			});
	}, [applyUpdateInfo]);

	const postUpdate = useCallback((body: any, kind: any, id: any) => {
		setUpdateBusy(true);
		setUpdateJob({ id: id || "", kind });
		const tr = tRef.current;
		setUpdateNotice({ kind: "ok", text: kind === "switched" || kind === "channel" ? tr("update.switching") : tr("update.applying") });
		return apiJson<any>("/dsh-purge/update", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(body || {}),
		})
			.then((d) => {
				if (!d || (d.ok === false && d.error)) throw new Error((d && d.error) || "update failed");
				applyUpdateInfo(d, tr, kind);
				if (d.needsFullQuit) {
					suppressRestartAsk.current = false;
					setAskRestart(true);
					setUpdateNotice({ kind: "ok", text: tr("restart.official.body") });
					return d;
				}
				if (d.restartAfter) {
					setUpdateNotice({ kind: "ok", text: tr("update.restarting") });
					return d;
				}
				if (d.applied && d.reloadClient !== false) {
					setUpdateNotice({ kind: "ok", text: tr("update.reloading") });
					setTimeout(() => {
						try { window.location.reload(); } catch { /* ignore */ }
					}, 280);
				} else if (d.needRestart) {
					setAskRestart(true);
				}
				return d;
			})
			.catch((e) => {
				setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) });
				throw e;
			})
			.finally(() => {
				setUpdateBusy(false);
				setUpdateJob(null);
			});
	}, [applyUpdateInfo]);

	const doUpdate = useCallback((id: any) => {
		const lane = id === "beta" ? "beta" : "stable";
		postUpdate({ op: "apply", ref: lane === "beta" ? "beta" : "master", channel: lane }, "done", id).catch(() => {});
	}, [postUpdate]);

	const changeChannel = useCallback((next: any) => {
		if (!next) return;
		const tr = tRef.current;
		if (!window.confirm(tr("update.confirmChannel", { version: tr("channel." + next) }))) return;
		const prevChannel = channel;
		const prevInfo = updateInfo;
		setChannel(next);
		setUpdateInfo((cur: any) => Object.assign({}, cur || {}, { channel: next }));
		postUpdate({ op: "channel", channel: next }, "channel", next).catch(() => {
			setChannel(prevChannel);
			setUpdateInfo(prevInfo);
		});
	}, [channel, postUpdate, updateInfo]);

	const switchSelected = useCallback((id: any) => {
		const tr = tRef.current;
		const ref = (pick as any)[id];
		const versions = ((updateInfo && updateInfo.versions) || []).filter((item: any) => item.channel === id);
		const hit = versions.find((item: any) => item.ref === ref);
		const label = (hit && (hit.label || hit.version)) || ref;
		if (!ref) return;
		if (!window.confirm(tr("update.confirmSwitch", { version: label }))) return;
		const prevChannel = channel;
		const prevInfo = updateInfo;
		if (hit && hit.channel) {
			setChannel(hit.channel);
			setUpdateInfo((cur: any) => Object.assign({}, cur || {}, { channel: hit.channel }));
		}
		postUpdate({ op: "switch", ref }, "switched", id).catch(() => {
			setChannel(prevChannel);
			setUpdateInfo(prevInfo);
		});
	}, [channel, pick, postUpdate, updateInfo]);

	const loadAll = useCallback(() => {
		const tr = tRef.current;
		apiJson<any>("/dsh-purge/status")
			.then((d) => {
				if (d && d.ok) {
					setState(d);
					publishPurgeStatus(d);
					if (d.power) setPowerOn(d.power.enabled !== false);
					if (d.channel) setChannel(d.channel);
					if (d.update && d.update.ok && !d.update.error) setUpdateInfo(d.update);
					if (d.boot_full_quit && !suppressRestartAsk.current) setAskRestart(true);
				} else {
					setState({ ok: false, patches_total: 0, patches_applied: 0, patch_status: {}, shim_cmd: "n/a", shim_ps1: "n/a", shim_bin: "n/a", has_backup: false });
					setNotice({ kind: "error", text: tr("err.status", { error: (d && d.error) || "bad response" }) });
				}
			})
			.catch((e) => {
				setState({ ok: false, patches_total: 0, patches_applied: 0, patch_status: {}, shim_cmd: "n/a", shim_ps1: "n/a", shim_bin: "n/a", has_backup: false });
				setNotice({ kind: "error", text: tr("err.status", { error: e.message }) });
			});
		apiJson<any>("/dsh-purge/update")
			.then((d) => {
				if (!d) return;
				if (d.channel) setChannel(d.channel);
				setUpdateInfo(d);
				syncPicks(d);
			})
			.catch(() => {});
		apiJson<any>("/dsh-purge/override")
			.then((d) => {
				if (d && d.ok) {
					const packed = typeof d.defaultContent === "string" ? d.defaultContent : "";
					const shown = typeof d.content === "string" ? d.content : packed;
					if (packed) setDefaultOverride(packed);
					if (!promptSeededRef.current) {
						promptSeededRef.current = true;
						setOverride(shown || packed);
					}
					setOverrideLoaded(true);
				}
				else setNotice({ kind: "error", text: tr("err.override", { error: (d && d.error) || "" }) });
			})
			.catch((e) => setNotice({ kind: "error", text: tr("err.override", { error: e.message }) }));
		apiJson<any>("/dsh-purge/own-servers")
			.then((d) => {
				if (d && d.ok) {
					setOwnServers(typeof d.content === "string" ? d.content : "");
					setOwnLoaded(true);
				}
			})
			.catch(() => {});
	}, []);

	useEffect(() => {
		loadAll();
		const timer = setTimeout(() => { loadAll(); }, 5000);
		return () => clearTimeout(timer);
	}, [loadAll]);

	const rejectNeedPrompt = useCallback((tr: any) => {
		setAskRestart(false);
		setNotice({ kind: "error", text: tr("need.prompt") });
		setTimeout(() => window.alert(tr("need.prompt")), 0);
	}, []);

	// 破甲总开关：POST /dsh-purge/power。关=停注入+还原宿主补丁，开=恢复注入+重新打补丁。
	const setPower = useCallback((next: any) => {
		const tr = tRef.current;
		setPowerBusy(true);
		setPowerOn(next);
		fetch("/dsh-purge/power", {
			method: "POST",
			headers: { "content-type": "application/json" },
			credentials: "same-origin",
			body: JSON.stringify({ enabled: next }),
		})
			.then((r) => r.json())
			.then((d) => {
				if (!d || !d.ok) {
					setPowerOn(!next);
					setNotice({ kind: "error", text: (d && d.error) || "power switch failed" });
					return;
				}
				setPowerOn(d.enabled !== false);
				setNotice({ kind: "ok", text: tr(next ? "power.notice.on" : "power.notice.off") });
				loadAll();
			})
			.catch((e) => {
				setPowerOn(!next);
				setNotice({ kind: "error", text: String(e && e.message ? e.message : e) });
			})
			.finally(() => setPowerBusy(false));
	}, [loadAll]);

	const doAction = useCallback((action: any, actionKey: any) => {
		const tr = tRef.current;
		const label = tr(actionKey);
		const ticket = ++actionTicket.current;
		const run = () => {
			setPatchBusy(true);
			setAskRestart(false);
			setNotice({ kind: "idle", text: "" });
			const applyContent = action === "apply" ? readPromptBox() : "";
			fetch("/dsh-purge/" + action, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(action === "apply" ? { content: applyContent } : {}),
			})
				.then((r) => r.json())
				.then((d) => {
					if (ticket !== actionTicket.current) return;
					if (responseNeedsPrompt(d)) {
						rejectNeedPrompt(tr);
						return;
					}
					if (!d.ok) {
						setNotice({ kind: "error", text: tr("err.action", { action: label, error: d.error || "" }) });
						return;
					}
					if (action === "apply") {
						if (typeof d.defaultContent === "string") setDefaultOverride(d.defaultContent);
						if (typeof d.override_content === "string") {
							setOverride(d.override_content);
							setOverrideLoaded(true);
						}
					}
					if (action === "apply" && d.complete === false) {
						const parts = [];
						if (d.failed > 0) {
							const ids = (d.failed_items || [])
								.map((x: any) => x.id)
								.filter((id: any) => id != null)
								.join(",");
							parts.push(
								tr("restart.incomplete.patches", {
									failed: String(d.failed || 0),
									ids: ids || "?",
								}),
							);
						}
						if (d.cmd_flash && d.cmd_flash.ok === false) {
							parts.push(
								tr("restart.incomplete.flash", {
									entry: String(d.cmd_flash.entry || "fail"),
								}),
							);
						}
						if (parts.length === 0) parts.push(tr("restart.incomplete.flash", { entry: "unknown" }));
						setNotice({
							kind: "error",
							text: tr("restart.incomplete", { detail: parts.join("；") }),
						});
						loadAll();
						if (d.restarting || d.needs_full_quit) {
							suppressRestartAsk.current = false;
							setAskRestart(true);
						}
						return;
					}
					if (action === "apply") {
						setNotice({ kind: "ok", text: tr("ok.done") });
						loadAll();
						if (d.restarting || d.needs_full_quit) {
							suppressRestartAsk.current = false;
							setAskRestart(true);
						} else {
							setAskRestart(false);
						}
						return;
					}
					setNotice({ kind: "ok", text: tr("ok.done") });
					loadAll();
				})
				.catch((e) => {
					if (ticket !== actionTicket.current) return;
					setNotice({ kind: "error", text: tr("err.action", { action: label, error: e.message }) });
				})
				.finally(() => {
					if (ticket === actionTicket.current) setPatchBusy(false);
				});
		};
		run();
	}, [loadAll, rejectNeedPrompt, state]);

	const saveOverride = useCallback(() => {
		const tr = t;
		const ticket = ++actionTicket.current;
		const go = () => {
			setPatchBusy(true);
			setAskRestart(false);
			setNotice({ kind: "idle", text: "" });
			const content = readPromptBox();
			fetch("/dsh-purge/override", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ content: content }),
			})
				.then((r) => r.json())
				.then((d) => {
					if (ticket !== actionTicket.current) return;
					if (!d.ok || responseNeedsPrompt(d)) {
						rejectNeedPrompt(tr);
						return;
					}
					if (typeof d.content === "string") setOverride(d.content);
					setNotice({ kind: "ok", text: t("saved.override") });
				})
				.catch((e) => {
					if (ticket !== actionTicket.current) return;
					setNotice({ kind: "error", text: t("err.save", { error: e.message }) });
				})
				.finally(() => {
					if (ticket === actionTicket.current) setPatchBusy(false);
				});
		};
		bothInjectEmpty(readPromptBox(), defaultOverrideRef.current).then((empty) => {
			if (ticket !== actionTicket.current) return;
			if (empty) {
				rejectNeedPrompt(tr);
				return;
			}
			go();
		});
	}, [t, rejectNeedPrompt]);

	const restoreOverride = useCallback(() => {
		if (!defaultOverride) return;
		const tr = t;
		const ticket = ++actionTicket.current;
		overrideRef.current = defaultOverride;
		setOverride(defaultOverride);
		setPatchBusy(true);
		setNotice({ kind: "idle", text: "" });
		apiJson<any>("/dsh-purge/override", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ content: defaultOverride }),
		})
			.then((d) => {
				if (ticket !== actionTicket.current) return;
				if (!d || !d.ok) {
					setNotice({ kind: "error", text: tr("err.save", { error: (d && d.error) || "" }) });
					return;
				}
				if (typeof d.content === "string") {
					overrideRef.current = d.content;
					setOverride(d.content);
				}
				setNotice({ kind: "ok", text: tr("saved.restoreInject") });
			})
			.catch((e) => {
				if (ticket !== actionTicket.current) return;
				setNotice({ kind: "error", text: tr("err.save", { error: e.message }) });
			})
			.finally(() => {
				if (ticket === actionTicket.current) setPatchBusy(false);
			});
	}, [defaultOverride, t]);

	const waitHostAfterUninstall = useCallback((tr: any) => {
		const started = Date.now();
		const ping = () => {
			fetch("/", { cache: "no-store", credentials: "same-origin" })
				.then((r) => {
					if (r.ok) {
						try {
							window.localStorage.removeItem("dshp-theme");
							window.localStorage.removeItem("dshp-theme-mode");
						} catch { /* ignore */ }
						window.location.reload();
						return;
					}
					retry();
				})
				.catch(retry);
		};
		const retry = () => {
			if (Date.now() - started > 90000) {
				setNotice({ kind: "error", text: tr("restart.timeout") });
				setUninstallBusy(false);
				return;
			}
			setTimeout(ping, 500);
		};
		setTimeout(ping, 800);
	}, []);

	const doUninstall = useCallback(() => {
		setUninstallBusy(true);
		setAskUninstall(false);
		setAskRestart(false);
		const tr = tRef.current;
		setNotice({ kind: "ok", text: tr("uninstall.applying") });
		apiJson<any>("/dsh-purge/uninstall", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
			.then((d) => {
				if (!d || !d.ok) throw new Error((d && d.error) || "uninstall failed");
				setNotice({ kind: "ok", text: (d && d.note) || hostText(tr, "uninstall.done", d.surface || hostSurfaceOf(state)) });
				if ((d && d.surface) === "desktop" || (d && d.fullApp) || hostSurfaceOf(state) === "desktop") return;
				waitHostAfterUninstall(tr);
			})
			.catch((e) => {
				const msg = String((e && e.message) || e || "");
				if (/failed to fetch|networkerror|load failed/i.test(msg)) {
					setNotice({ kind: "ok", text: hostText(tr, "uninstall.done", hostSurfaceOf(state)) });
					if (hostSurfaceOf(state) === "desktop" || clientGuessSurface() === "desktop") return;
					waitHostAfterUninstall(tr);
					return;
				}
				setNotice({ kind: "error", text: tr("uninstall.fail", { error: msg }) });
				setUninstallBusy(false);
			});
	}, [state, waitHostAfterUninstall]);

	const s = state;
	const located = !!(s && s.ai_base);
	const hostSurface = hostSurfaceOf(s);
	const desktopLikely = hostSurface === "desktop" || clientGuessSurface() === "desktop";
	const sealedReady = !located && desktopLikely && !!(s && (s.asar_still_sealed || s.desktop_exe || s.desktop_install));
	const patchesLost = !located && !!(s && s.patches_lost);
	const tally = located ? tallyPatches(patchRowsOf(s)) : { applied: 0, pending: 0, unmatched: 0, skipped: 0, total: 0 };
	const total = tally.total;
	const applied = tally.applied;
	const pct = located && total ? Math.round((applied / total) * 100) : 0;
	const metricNotes = [];
	if (tally.pending) metricNotes.push(t("metric.pendingShort", { n: tally.pending }));
	if (tally.unmatched) metricNotes.push(t("metric.unmatchedShort", { n: tally.unmatched }));
	if (tally.skipped) metricNotes.push(t("metric.skipShort", { n: tally.skipped }));

	const versions = (updateInfo && updateInfo.versions) || [];
	const channelNow = (updateInfo && updateInfo.channel) || channel || "stable";
	const localVer = (s && s.plugin_version) || (updateInfo && updateInfo.localVersion) || "";
	const renderEdition = (id: any) => {
		const lane = (updateInfo && updateInfo.lanes && updateInfo.lanes[id]) || {};
		const ceiling = listedCeiling(versions, localVer || (updateInfo && updateInfo.localVersion));
		const list = versions.filter((item: any) => item.channel === id && keepListedVersion(item, ceiling));
		const selectedRef = (pick as any)[id] || "";
		const hit = list.find((item: any) => item.ref === selectedRef) || preferListed(list, localVer, updateInfo && updateInfo.pin);
		const onLane = channelNow === id;
		const noBeta = id === "beta" && Array.isArray(updateInfo && updateInfo.versions) && !list.length;
		const pickedOther = Boolean(hit && selectedRef && !hit.current);
		const thisJob = updateJob && updateJob.id === id ? updateJob : null;
		let actionLabel = t("btn.checkUpdate");
		let actionKind: 'primary' | 'danger' | 'solid-danger' | undefined;
		let actionClick = () => checkUpdate(id);
		let actionDisabled = updateBusy || Boolean(noBeta);
		if (noBeta) {
			actionLabel = t("update.noBeta");
			actionClick = () => {};
		} else if (pickedOther) {
			actionLabel = t("update.switch");
			actionKind = "primary";
			actionClick = () => switchSelected(id);
		} else if (!onLane) {
			actionLabel = id === "beta" ? t("channel.useBeta") : t("channel.useStable");
			actionKind = "primary";
			actionClick = () => changeChannel(id);
		} else if (canApplyUpdate && lane.hasUpdate) {
			actionLabel = t("btn.doUpdate");
			actionKind = "primary";
			actionClick = () => doUpdate(id);
		}
		if (thisJob) {
			if (thisJob.kind === "check") actionLabel = t("btn.checkUpdate.busy");
			else if (thisJob.kind === "done") actionLabel = t("btn.doUpdate.busy");
			else actionLabel = t("update.switching");
		}
		return h("div", {
			className: "dshp-edition" + (onLane ? " is-on" : ""),
			"aria-label": t("channel." + id),
		},
			h("span", { className: "dshp-edition-name" },
				t("channel." + id),
				onLane ? h("em", { className: "dshp-now-mark" }, t("update.current")) : null,
			),
			h("select", {
				className: "dshp-field dshp-ver",
				value: list.length ? ((hit && hit.ref) || "") : "",
				disabled: updateBusy || !list.length,
				onChange: (e) => setPick((prev: any) => Object.assign({}, prev, { [id]: (e.target as any).value })),
				"aria-label": t("update.pick"),
			},
				list.length
					? list.map((item: any) => h("option", {
						key: item.ref + (item.sha || ""),
						value: item.ref,
					}, versionChoiceLabel(item, t)))
					: h("option", { value: "" }, noBeta ? t("update.noBeta") : t("update.pick")),
			),
			h(Btn, { tiny: true, kind: actionKind, disabled: actionDisabled, onClick: actionClick }, actionLabel),
		);
	};
	return h("section", { className: "dshp-panel", "aria-label": t("purge.title") },
		// 面板头（「补丁」标题 + 桌面端 surface 胶囊）只在状态页显示；提示词/服务器页各自有 h4 标题
		(secTab === "status" ? h("div", { className: "dshp-head" },
			h("h3", { className: "dshp-title" }, t("purge.title")),
			h("span", { className: "dshp-pill" }, t("surface." + hostSurface)),
		) : null),

		// 总开关：最常用的操作，直接放在状态页顶部，不再单独占一个 tab
		(secTab === "status" ? h("div", { className: "dshp-power is-inline" },
			h("label", { className: "dshp-switch", title: t("power.title") },
				h("input", {
					type: "checkbox",
					checked: powerOn,
					disabled: powerBusy || patchBusy || uninstallBusy,
					"aria-label": t("power.title"),
					onChange: (e) => setPower(e.target.checked),
				}),
				h("i", null),
			),
			h("div", { className: "dshp-power-txt" },
				h("b", null, t("power.title") + " · " + (powerOn ? "ON" : "OFF")),
				h("span", null, powerBusy ? t("power.busy") : (powerOn ? t("power.on") : t("power.off"))),
			),
		) : null),
		(secTab === "status" ? h("div", { className: "dshp-rel" },
			h("div", { className: "dshp-now" },
				h("span", { className: "dshp-now-label" }, t("channel.local")),
				h("b", { className: "dshp-now-ver" }, localVer ? "v" + localVer : "—"),
				h("em", { className: "dshp-now-mark" }, t("update.current")),
			),
			h("div", { className: "dshp-editions" },
				renderEdition("stable"),
				renderEdition("beta"),
			),
			noticeNode(updateNotice),
		) : null),
		(secTab === "status" ? h(React.Fragment, null,
		s ? h("div", { className: "dshp-metrics" },
			h("div", { className: "dshp-metric" },
				h("b", null, located ? (applied + " / " + total) : (patchesLost ? t("metric.lost.count") : (sealedReady ? t("metric.sealed.count") : t("metric.unlocated.count")))),
				h("span", null, !located ? (patchesLost ? t("metric.lost") : (sealedReady ? t("metric.sealed") : t("metric.unlocated"))) : (metricNotes.length ? metricNotes.join(" · ") : t("metric.purged"))),
			),
			h("div", { className: "dshp-metric" },
				h("b", { style: { fontSize: 13, fontFamily: "var(--dshp-mono)", fontWeight: 500 } },
					h("span", { className: "dshp-pill is-" + shimKind(s.shim_cmd) }, "cmd"),
					" ",
					h("span", { className: "dshp-pill is-" + shimKind(s.shim_ps1) }, "ps1"),
					" ",
					h("span", { className: "dshp-pill is-" + shimKind(s.shim_bin || "missing") }, "unix"),
				),
				h("span", null, (s.shim_cmd === "n/a" && s.shim_ps1 === "n/a" && (s.shim_bin === "n/a" || !s.shim_bin)) ? t("metric.shim.na") : t("metric.shim")),
			),
			h("div", { className: "dshp-metric" },
				h("b", null, s.has_backup ? t("metric.bak.yes") : t("metric.bak.no")),
				h("span", null, t("metric.bak.hint")),
			),
		) : h("div", { className: "dshp-metrics" },
			h("div", { className: "dshp-metric" }, h("div", { className: "dshp-skel" }), h("div", { className: "dshp-skel", style: { width: "40%" } })),
			h("div", { className: "dshp-metric" }, h("div", { className: "dshp-skel" }), h("div", { className: "dshp-skel", style: { width: "40%" } })),
			h("div", { className: "dshp-metric" }, h("div", { className: "dshp-skel" }), h("div", { className: "dshp-skel", style: { width: "40%" } })),
		),
		h("div", { className: "dshp-bar", "aria-hidden": "true" }, h("i", { style: { width: pct + "%" } })),
		) : null),

		(secTab === "status" ? h(React.Fragment, null,
			h(PatchGroups, { state: s }),
			// 死链只在真有时渲染（组件内部 return null），正常情况不占位
			h(DanglingLinksSection, { state: s }),
			h(HooksDenySection, { onSaved: loadAll }),
		h("div", { className: "dshp-row dshp-sticky-actions" },
			h(Btn, { kind: "primary", disabled: patchBusy || uninstallBusy || !overrideLoaded, onClick: () => doAction("apply", "action.apply") }, patchBusy ? t("btn.apply.busy") : t("btn.apply")),
			h(Btn, { kind: "danger", disabled: patchBusy || uninstallBusy, onClick: () => doAction("revert", "action.revert") }, t("btn.revert")),
			h(Btn, { kind: "solid-danger", disabled: patchBusy || uninstallBusy, onClick: () => setAskUninstall(true) }, uninstallBusy ? t("btn.uninstall.busy") : t("btn.uninstall")),
			noticeNode(notice),
		),
		) : null),
		askUninstall ? h("div", {
			className: "dshp-modal-bg",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "dshp-uninstall-title",
			onClick: (e) => { if (e.target === e.currentTarget && !uninstallBusy) setAskUninstall(false); },
		},
			h("div", { className: "dshp-modal" },
				h("h4", { id: "dshp-uninstall-title" }, t("uninstall.title")),
				h("p", null, t("uninstall.body")),
				h("div", { className: "dshp-modal-ops" },
					h(Btn, { disabled: uninstallBusy, onClick: () => setAskUninstall(false) }, t("uninstall.cancel")),
					h(Btn, { kind: "solid-danger", disabled: uninstallBusy, onClick: doUninstall }, t("uninstall.confirm")),
				),
			),
		) : null,
		// apply.hint 解释的是状态页的「应用/还原/卸载」按钮，其他 tab 不重复显示
		(secTab === "status" ? h("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("apply.hint")) : null),
		(secTab === "status" && s && !s.ai_base ? h("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-danger, #c44)", fontSize: 12 } }, hostText(t, "warn.noRoot", hostSurface)) : null),
		(secTab === "status" && s && s.ai_base && s.override_status === "missing" ? h("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("warn.noInject")) : null),
		askRestart ? h(RestartAsk, {
			t: t,
			theme: detectHostTheme(),
			onLater: () => {
				suppressRestartAsk.current = true;
				setAskRestart(false);
			},
			onRestart: () => {
				suppressRestartAsk.current = true;
				setAskRestart(false);
				restartDsh(setNotice, function () {}, t, hostSurface);
			},
		}) : null,
			(secTab === "status" ? h(ContinueRetrySection, null) : null),
		(secTab === "prompt" ? h("div", { className: "dshp-sub" },
			h("h4", null, t("override.title")),
			h("div", { className: "dshp-row", style: { margin: 0 } },
				h(Btn, { kind: "primary", tiny: true, disabled: patchBusy || !overrideLoaded, onClick: saveOverride }, t("btn.saveInject")),
				h(Btn, { tiny: true, disabled: patchBusy || !overrideLoaded || !defaultOverride, onClick: restoreOverride }, t("btn.restoreInject")),
			),
		) : null),
		(secTab === "prompt" ? h(React.Fragment, null,
		h("textarea", {
			className: "dshp-area",
			ref: promptAreaRef,
			value: override,
			onChange: (e) => {
				overrideRef.current = (e.target as any).value;
				setOverride((e.target as any).value);
			},
			spellCheck: false,
			placeholder: "",
		}),
		promptBoxEmpty(override) ? h("p", {
			className: "dshp-hint",
			style: { margin: "8px 0 0", color: "var(--dshp-danger, #c44)", fontSize: 12 },
		}, t("need.prompt")) : null) : null),
		(secTab === "servers" ? h("div", { className: "dshp-sub" },
			h("h4", null, t("own.title")),
			h("div", { className: "dshp-row", style: { margin: 0 } },
				h(Btn, {
					kind: "primary",
					tiny: true,
					disabled: !ownLoaded,
					onClick: () => {
						fetch("/dsh-purge/own-servers", {
							method: "POST",
							headers: { "content-type": "application/json" },
							body: JSON.stringify({ content: ownServers }),
						}).then((r) => r.json()).then((d) => {
							if (!d || !d.ok) {
								setNotice({ kind: "error", text: (d && d.error) || t("err.override", { error: "" }) });
								return;
							}
							if (typeof d.content === "string") setOwnServers(d.content);
							setNotice({
								kind: "ok",
								text: d.dropped > 0 ? t("saved.own.dropped", { n: d.dropped }) : t("saved.own"),
							});
						}).catch((e) => setNotice({ kind: "error", text: e.message }));
					},
				}, t("own.save")),
			),
		) : null),
		(secTab === "servers" ? h(React.Fragment, null,
		h("textarea", {
			className: "dshp-area",
			value: ownServers,
			onChange: (e) => setOwnServers((e.target as any).value),
			spellCheck: false,
			rows: 4,
			style: { minHeight: 96 },
		}),
		h("p", { className: "dshp-hint", style: { margin: "8px 0 0", color: "var(--dshp-mute)", fontSize: 12 } }, t("own.hint")),
	) : null),
	);
}
