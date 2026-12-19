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