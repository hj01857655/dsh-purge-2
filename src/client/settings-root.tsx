/**
 * 设置页根组件：五个 tab 的外壳与 locale 注入。
 *
 * 从 legacy.cjs 抽出。
 */
import * as React from 'react'
import { useState, useEffect } from 'react'
import { setTranslate } from './i18n'
import { PURGE_CSS } from './css.ts'
import { SectionTabs } from './SectionTabs.tsx'
import { readTheme, detectHostTheme } from './restart.ts'
import { clientCurrentCwd } from './session.ts'
import { RulesSection } from './rules.tsx'
import { SkillsSection } from './skills.tsx'
import { PurgifySection } from './purgify-section.tsx'

const h = React.createElement

export function SettingsRoot(props: any) {
	const t = typeof props.t === "function" ? props.t : ((key: any) => key);
	const [theme, setTheme] = useState(readTheme);
	const TAB_KEY = "dshp:settings-tab";
	const readTab = (): string => {
		try {
			const saved = window.localStorage.getItem(TAB_KEY);
			if (saved && ["status", "prompt", "servers", "rules", "skills"].includes(saved)) return saved;
		} catch { /* ignore */ }
		return "status";
	};
	// 面板分页：status/prompt/servers/rules/skills，覆盖全部区块；记住上次停留的 tab
	const [secTab, setSecTabState] = useState(readTab);
	const setSecTab = (key: string) => {
		setSecTabState(key);
		try { window.localStorage.setItem(TAB_KEY, key); } catch { /* ignore */ }
	};
	useEffect(() => {
		let cancelled = false;
		let timer = 0;
		const syncFromHost = () => {
			if (!cancelled) setTheme(detectHostTheme());
		};
		const syncSoon = () => {
			if (timer) window.clearTimeout(timer);
			timer = window.setTimeout(syncFromHost, 50);
		};
		syncFromHost();
		let mq: any;
		try {
			mq = window.matchMedia?.("(prefers-color-scheme: dark)");
			mq?.addEventListener?.("change", syncFromHost);
		} catch { /* ignore */ }
		let obs: any;
		try {
			obs = new MutationObserver(syncSoon);
			if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme", "class", "style"] });
			obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ds-dark-theme", "class", "style"] });
		} catch { /* ignore */ }
		return () => {
			cancelled = true;
			if (timer) window.clearTimeout(timer);
			try { mq?.removeEventListener?.("change", syncFromHost); } catch { /* ignore */ }
			try { obs?.disconnect(); } catch { /* ignore */ }
		};
	}, []);
	useEffect(() => { setTranslate(t); }, [t]);
	return h("div", { className: "dshp-root", "data-theme": theme },
		h("style", null, PURGE_CSS),
		h(SectionTabs, {
			tabs: [
				{ key: "status", label: t("section.status") },
				{ key: "prompt", label: t("override.title") },
				{ key: "servers", label: t("own.title") },
				{ key: "rules", label: t("rules.title") },
				{ key: "skills", label: t("skills.title") },
			],
			active: secTab,
			onChange: setSecTab,
		}),
		secTab === "rules" ? h(RulesSection, { getCwd: clientCurrentCwd })
			: secTab === "skills" ? h(SkillsSection, null)
			: h(PurgifySection, { tab: secTab }),
	);
}
