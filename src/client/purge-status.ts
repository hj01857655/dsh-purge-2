/**
 * 面板状态缓存：publish 写入、usePurgeStatus 订阅并 5s 轮询兜底。
 *
 * 从 legacy.cjs 抽出。
 */
import { useState, useEffect } from 'react'

let purgeStatusCache: { enabled: boolean | null; applied: number; total: number } = { enabled: null, applied: 0, total: 0 };
const purgeStatusListeners = new Set();
export function publishPurgeStatus(d: any) {
	if (!d || !d.ok) return;
	purgeStatusCache = {
		enabled: d.power ? d.power.enabled !== false : null,
		applied: d.patches_applied || 0,
		total: d.patches_total || 0,
	};
	purgeStatusListeners.forEach((fn: any) => { try { fn(purgeStatusCache); } catch { /* ignore */ } });
}
export function usePurgeStatus() {
	const [st, setSt] = useState(purgeStatusCache);
	useEffect(() => {
		const fn = (next: any) => setSt(next);
		purgeStatusListeners.add(fn);
		let dead = false;
		const pull = () => {
			if (dead) return;
			fetch("/dsh-purge/status", { cache: "no-store", credentials: "same-origin" })
				.then((r) => r.json())
				.then((d) => { if (!dead && d && d.ok) publishPurgeStatus(d); })
				.catch(() => {});
		};
		pull();
		const iv = setInterval(pull, 5000);
		return () => { dead = true; purgeStatusListeners.delete(fn); clearInterval(iv); };
	}, []);
	return st;
}
