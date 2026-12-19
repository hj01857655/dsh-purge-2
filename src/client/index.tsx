/**
 * dsh-purge 客户端插件入口。
 * 构建产物为 lib/client.js（window.__ModuleLoader__ 形态），由宿主加载。
 */
import legacy from './legacy.cjs'

export const name = legacy.name
export const inject = legacy.inject
export const apply = legacy.apply

export { SectionTabs } from './SectionTabs.tsx'
export type { SectionTabItem, SectionTabsProps } from './SectionTabs.tsx'

export { RulesSection, ruleLabel } from './rules.tsx'
export type { RulesSectionProps } from './rules.tsx'

export { SkillsSection, skillUiAllowed } from './skills.tsx'

export { Btn, noticeNode, formatSize, statusKind, statusLabel, shimKind } from './ui.tsx'
export type { BtnProps, Notice, StatusKind } from './ui.tsx'

export { useT, setTranslate, NS, zh, en } from './i18n.ts'
export { PURGE_CSS } from './css.ts'
export { apiUrl, apiJson, rulesApi, skillsApi } from './api.ts'