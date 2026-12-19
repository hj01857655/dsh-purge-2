import * as React from 'react'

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

/** 清洗页内的 section 分页条（状态 / 总开关 / 提示词 / 服务器）。 */
export function SectionTabs({ tabs, active, onChange }: SectionTabsProps) {
  return (
    <div className="dshp-section-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={'dshp-section-tab' + (active === tab.key ? ' on' : '')}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}