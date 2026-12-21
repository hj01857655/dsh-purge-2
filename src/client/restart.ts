/**
 * 重启宿主：网页走 reload，桌面走宿主动作；以及宿主主题探测。
 *
 * 从 legacy.cjs 抽出。
 */
import { hostText, clientGuessSurface, NS } from './i18n'

function reopenAfterRestart(): void {
	window.location.reload();
}

function waitForRestart(setNotice: any, setBusy: any, t: any): void {
	const started = Date.now();
	// 必须先看到旧进程掉线，再等新进程就绪；否则同进程立刻 200 会被当成「重启成功」又弹重启。
	let sawDown = false;
	const ping = () => {
		fetch("/dsh-purge/status", { cache: "no-store", credentials: "same-origin" })
			.then((r) => (r.ok ? r.json() : Promise.reject()))
			.then((d) => {
				if (!sawDown) {
					retry();
					return;
				}
				if (d && d.ok && d.ready !== false) reopenAfterRestart();
				else retry();
			})
			.catch(() => {
				sawDown = true;
				retry();
			});
	};
	const retry = () => {
		if (Date.now() - started > 90000) {
			setNotice({ kind: "error", text: t("restart.timeout") });
			setBusy(false);
			return;
		}
		setTimeout(ping, 500);
	};
	setTimeout(ping, 800);
}

let restartOnce = false;

export function restartDsh(setNotice: any, setBusy: any, t: any, surface?: string) {
	if (restartOnce) return;
	const surf = surface || clientGuessSurface() || "desktop";
	const desktop = surf === "desktop" || clientGuessSurface() === "desktop";
	restartOnce = true;
	setBusy(true);
	setNotice({ kind: "ok", text: hostText(t, "restarting", surf) });
	const stop = (error: any) => {
		restartOnce = false;
		setNotice({ kind: "error", text: error ? t("restart.fail", { error }) : t("restart.notStarted") });
		setBusy(false);
	};
	let sawDrop = false;
	const watch = setTimeout(() => {
		if (sawDrop) return;
		stop("");
	}, 25000);
	fetch("/dsh-purge/restart", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
		.then((r) => r.json())
		.then((d) => {
			if (!d.ok) throw new Error(d.error || "restart failed");
			const next = (d && d.surface) || surf;
			const full = next === "desktop" || (d && d.fullApp) || desktop;
			if (full && d.already) {
				setNotice({ kind: "ok", text: hostText(t, "restarting", next) });
				return;
			}
			if (full && d.restarting === false) {
				clearTimeout(watch);
				stop(d.error || "not started");
				return;
			}
			setNotice({ kind: "ok", text: hostText(t, "restarting", next) });
			if (full) return;
			clearTimeout(watch);
			restartOnce = false;
			waitForRestart(setNotice, setBusy, t);
		})
		.catch((e) => {
			const msg = String((e && e.message) || e || "");
			const dropped = /failed to fetch|networkerror|load failed/i.test(msg) || e.name === "TypeError";
			if (dropped && desktop) {
				sawDrop = true;
				clearTimeout(watch);
				return;
			}
			clearTimeout(watch);
			stop(msg || "restart failed");
		});
}

export function detectHostTheme() {
	try {
		if (typeof document !== "undefined") {
			const root = document.documentElement;
			if (document.body?.hasAttribute("data-ds-dark-theme") || root?.hasAttribute("data-ds-dark-theme")) return "dusk";
			const scheme = (root.style.colorScheme || getComputedStyle(root).colorScheme || getComputedStyle(root).getPropertyValue("color-scheme") || "").toLowerCase();
			if (scheme.includes("dark")) return "dusk";
			if (scheme.includes("light")) return "white";
		}
		if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
			return "dusk";
		}
	} catch { /* ignore */ }
	return "white";
}

export function readTheme() {
	return detectHostTheme();
}

