/** 与 dsh-purge 后端通信：超时策略、JSON 请求、rules/skills 专用封装。 */

/** 后端各 op 的响应字段不同，调用方按需断言。 */
export type ApiResponse = Record<string, unknown>

type ErrorLike = { name?: unknown; message?: unknown } | null | undefined

/** 从任意失败值里取可读消息：Error、字符串、其它值都覆盖。 */
function errorText(e: unknown): string {
	const err = e as ErrorLike
	return String((err && err.message) || e || "")
}

export function apiUrl(p: string): string {
			try { return new URL(p, window.location.origin).toString(); } catch { return p; }
		}
export function apiTimeoutMs(p: string, init?: RequestInit): number {
			const path = String(p || "");
			const method = String((init && init.method) || "GET").toUpperCase();
			if (path.indexOf("/dsh-purge/update") !== -1) return method === "POST" ? 180000 : 45000;
			if (path.indexOf("/dsh-purge/uninstall") !== -1) return 90000;
			if (path.indexOf("/dsh-purge/skill") !== -1) return method === "POST" ? 120000 : 20000;
			// status 会在"应用"期间被后端的同步落盘阻塞，默认 20s 必然被 abort，界面只会显示"读取失败: timeout"。
			if (path.indexOf("/dsh-purge/status") !== -1) return 60000;
			if (path.indexOf("/dsh-purge/apply") !== -1) return 240000;
			if (path.indexOf("/dsh-purge/revert") !== -1) return 120000;
			if (path.indexOf("/dsh-purge/restart") !== -1) return 60000;
			return 20000;
		}
export function isAbortError(e: unknown): boolean {
			const err = e as ErrorLike;
			return Boolean(err && err.name === "AbortError") || /aborted|abort/i.test(errorText(e));
		}
export async function apiJson<T = ApiResponse>(p: string, init?: RequestInit): Promise<T> {
			const ctrl = new AbortController();
			const timer = setTimeout(() => ctrl.abort(), apiTimeoutMs(p, init));
			try {
				const r = await fetch(apiUrl(p), Object.assign({ cache: "no-store", credentials: "same-origin", signal: ctrl.signal }, init || {}) as RequestInit);
				const text = await r.text();
				let data: unknown;
				try { data = text ? JSON.parse(text) : null; } catch {
					throw new Error(r.status + " non-json: " + text.slice(0, 120));
				}
				if (!r.ok) {
					const d = data as { error?: unknown; message?: unknown } | null;
					throw new Error(String((d && (d.error || d.message)) || (r.status + " " + r.statusText)));
				}
				return data as T;
			} catch (e) {
				if (isAbortError(e)) throw new Error("timeout");
				const msg = errorText(e);
				if (/failed to fetch|networkerror|load failed/i.test(msg)) {
					throw new Error("连不上接口，请确认 dsh 还在跑后 Ctrl+F5");
				}
				throw e;
			} finally { clearTimeout(timer); }
		}
export function promptBoxEmpty(text: unknown): boolean {
			return !String(text || "").trim();
		}
export function responseNeedsPrompt(d: unknown): boolean {
			const r = d as { needPrompt?: unknown; injectSource?: unknown } | null | undefined;
			return Boolean(r && (r.needPrompt || r.injectSource === "none"));
		}
export function warnNeedPrompt(d: unknown, tr: (key: string) => string): boolean {
			if (!responseNeedsPrompt(d)) return false;
			window.alert(tr("need.prompt"));
			return true;
		}
export async function bothInjectEmpty(overrideText: unknown, defaultText: unknown): Promise<boolean> {
			if (!promptBoxEmpty(overrideText)) return false;
			if (!promptBoxEmpty(defaultText)) return false;
			return true;
		}
export function rulesApi<T = ApiResponse>(op: string, extra?: Record<string, unknown>): Promise<T> {
			return apiJson<T>("/dsh-purge/rules", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(Object.assign({ op: op }, extra || {})),
			});
		}
export function skillsRouteMissing(e: unknown): boolean {
			return /\b404\b|\b405\b|non-json/i.test(errorText(e));
		}
export function skillsApi<T = ApiResponse>(op: string, extra?: Record<string, unknown>): Promise<T> {
			const init = {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(Object.assign({ op: op }, extra || {})),
			};
			return apiJson<T>("/dsh-purge/skills", init).catch((e: unknown) => {
				if (!skillsRouteMissing(e)) throw e;
				return apiJson<T>("/dsh-purge/skill", init);
			});
		}
