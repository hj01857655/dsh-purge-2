/**
 * dsh-purge 客户端插件入口：注册 slots 与 locale，安装回退 UI。
 *
 * 原 legacy.cjs 的最后一块。宿主加载 lib/client.js 后调用这里的 apply(ctx)。
 */
import * as React from 'react'
import { NS, zh, en, setTranslate } from './i18n'
import { WelcomeNotice } from './dock.tsx'
import { PurgeSidebarRow, PurgeMainPanel } from './mounts.tsx'
import { installRewindWatch, setRewindHost, RewindSafe } from './rewind-ui.tsx'

const h = React.createElement

export const name = 'dsh-purge'
export const inject = ['slots', 'locale']

/** 回退/继续按钮挂在输入框右侧；需要会话/工作区服务就位后才装。 */
function installRewindUi(ctx: any): void {
  setRewindHost(ctx)
  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'dsh-purge-rewind',
    order: 20,
    inject: (sessionId: string) => ({
      sessionId,
      t: ctx.locale.bind(NS),
    }),
  }, RewindSafe))
  ctx.effect(() => installRewindWatch(ctx), 'dsh-purge: rewind watch')
}

export function apply(ctx: any): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-purge: dictionaries')
  const t = ctx.locale.bind(NS)
  setTranslate(t)
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'dsh-purge-dock',
    order: 50,
  }, () => h(WelcomeNotice)))
  // 侧栏入口：sidebar.panellist 行 + main keyed 面板
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'dsh-purge',
    label: 'dsh-purge',
    order: 60,
  }, PurgeSidebarRow))
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'dsh-purge',
    locale: NS,
  }, PurgeMainPanel))

  // 宿主的 inject 依赖可能不全（旧版本没有 workspaces），逐级降级而不是让整个插件失败
  try {
    if (typeof ctx.inject === 'function') {
      ctx.inject(['sessions', 'uiWorkspace', 'workspaces', 'conversation'], (host: any) => installRewindUi(host))
    } else if (ctx.sessions) {
      installRewindUi(ctx)
    }
  } catch (e) {
    try {
      if (typeof ctx.inject === 'function') {
        ctx.inject(['sessions', 'uiWorkspace', 'conversation'], (host: any) => installRewindUi(host))
      }
    } catch (e2) {
      try { console.warn('[dsh-purge] rewind ui skipped:', e2 || e) } catch { /* ignore */ }
    }
  }
}
