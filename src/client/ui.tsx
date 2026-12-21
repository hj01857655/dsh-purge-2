import * as React from 'react'

/** 字节数转可读大小。 */
export function formatSize(bytes?: number): string {
  if (typeof bytes !== 'number' || !isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return bytes + ' B'
  const kb = bytes / 1024
  return (kb >= 100 ? Math.round(kb) : kb.toFixed(1)) + ' KB'
}

export type StatusKind = 'ok' | 'wait' | 'bad' | 'miss'

export function statusKind(st: string): StatusKind {
  if (st === 'applied' || st === 'already') return 'ok'
  if (st === 'pending') return 'wait'
  if (st === 'unmatched') return 'bad'
  if (st === 'na') return 'ok'
  if (st === 'missing_file' || st === 'skipped' || st === 'unlocated' || st === 'off') return 'miss'
  return 'bad'
}

export function statusLabel(st: string, t: (key: string) => string): string {
  if (st === 'applied' || st === 'already') return t('status.applied')
  if (st === 'off') return t('status.skipped')
  if (st === 'pending') return t('status.pending')
  if (st === 'unmatched') return t('status.unmatched')
  if (st === 'skipped') return t('status.skipped')
  if (st === 'missing_file') return t('skip')
  if (st === 'unlocated') return t('status.unlocated')
  if (st === 'na') return t('status.na')
  return st || t('unknown')
}

export function shimKind(v: string): StatusKind {
  if (v === 'patched' || v === 'n/a') return 'ok'
  if (v === 'original') return 'wait'
  if (v === 'missing' || !v) return 'miss'
  return 'bad'
}

export interface Notice { kind: string; text: string }

/** 操作结果提示行；idle 或空文本不渲染。 */
export function noticeNode(notice?: Notice | null) {
  if (!notice || notice.kind === 'idle' || !notice.text) return null
  return <span className={'dshp-notice ' + (notice.kind === 'error' ? 'is-bad' : 'is-ok')}>{notice.text}</span>
}

export interface BtnProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  kind?: 'primary' | 'danger' | 'solid-danger'
  tiny?: boolean
  type?: 'button' | 'submit' | 'reset'
}

/** 通用按钮：ghost 默认，primary/danger 强调。 */
export function Btn({ kind, tiny, children, className, type, ...rest }: BtnProps) {
  const cls = ['dshp-btn', kind ? 'dshp-btn-' + kind : 'dshp-btn-ghost', tiny ? 'dshp-btn-tiny' : '', className || '']
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type || 'button'} className={cls} {...rest}>
      {children}
    </button>
  )
}