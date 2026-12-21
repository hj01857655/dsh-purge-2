/**
 * 会话与宿主环境探测：当前 cwd、红队模式判定、env-adapt 状态、发送控件识别。
 *
 * 从 legacy.cjs 抽出。
 */



import { getRewindSessions, currentSessionId } from './rewind-ui.tsx'

function readSessionCwd(sess: any): string {
	if (!sess || typeof sess !== "object") return "";
	try {
		const pv = sess.projectionValues;
		if (pv && typeof pv.cwd === "string" && pv.cwd.trim()) return pv.cwd.trim();
	} catch { /* ignore */ }
	try {
		if (typeof sess.cwd === "string" && sess.cwd.trim()) return sess.cwd.trim();
	} catch { /* ignore */ }
	try {
		const header = sess.header;
		if (header && typeof header.cwd === "string" && header.cwd.trim()) return header.cwd.trim();
	} catch { /* ignore */ }
	return "";
}

export function clientCurrentCwd() {
	try {
		const sessions = getRewindSessions();
		if (!sessions) return "";
		const sid = currentSessionId(sessions);
		if (!sid) return "";
		try {
			const snap = typeof sessions.list?.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
			const sess = snap && snap.byId ? snap.byId[sid] : null;
			const found = readSessionCwd(sess);
			if (found) return found;
		} catch { /* ignore */ }
		try {
			const actx = typeof sessions.scope === "function" ? sessions.scope(sid) : undefined;
			const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : undefined;
			const faceSnap = face && typeof face.getSnapshot === "function" ? face.getSnapshot() : face;
			const found = readSessionCwd(faceSnap);
			if (found) return found;
		} catch { /* ignore */ }
	} catch { /* ignore */ }
	return "";
}
