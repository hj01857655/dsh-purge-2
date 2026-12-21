import type { KeyboardEvent } from 'react'

export interface SectionTabItem {
  /** 分页键，与 secTab 状态值一致 */
  key: string
  /** 展示文案（已本地化） */
  label: string
}

export interface SectionTabsProps {
  tabs: SectionTabItem[]
  active: string
  onChange: (key: string) => void
}

/** 清洗页内的 section 分页条（状态 / 提示词 / 服务器 / 规则 / 技能）。 */
export function SectionTabs({ tabs, active, onChange }: SectionTabsProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const idx = tabs.findIndex((tab) => tab.key === active)
    if (idx < 0) return
    e.preventDefault()
    const next = e.key === 'ArrowRight'
      ? (idx + 1) % tabs.length
      : (idx - 1 + tabs.length) % tabs.length
    onChange(tabs[next].key)
    const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons[next]?.focus()
  }
  return (
    <div className="dshp-section-tabs" role="tablist" aria-orientation="horizontal" onKeyDown={onKeyDown}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          tabIndex={active === tab.key ? 0 : -1}
          className={'dshp-section-tab' + (active === tab.key ? ' on' : '')}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}