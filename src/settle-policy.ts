/** 官方桌面启动时 Fiber._reload 还在挂 desktop-office，settle 不得解包/杀进程。 */

export const DESKTOP_SETTLE_DELAY_MS = 4000;

/** 运行面与包形态：desktop/web + 是否密封 asar。 */
export interface SettleContext {
  surface?: string
  sealed?: boolean
}

/** 「应用」之后要不要重启的判据输入。 */
export interface ApplyRestartContext {
  complete?: boolean
  sealed?: boolean
  appliedCount?: number
  promptReady?: boolean
}

export function isInactiveContextError(error: unknown): boolean {
  const err = error as { code?: unknown; message?: unknown } | null | undefined;
  if (!error) return false;
  if (err && err.code === "INACTIVE_EFFECT") return true;
  return /inactive context/i.test(String((err && err.message) || error));
}

export function watchContextLife(ctx: unknown): { alive: boolean } {
  const life = { alive: true };
  const c = ctx as { effect?: (fn: () => () => void) => unknown } | null | undefined;
  if (!c || typeof c.effect !== "function") return life;
  try {
    c.effect(() => () => {
      life.alive = false;
    });
  } catch (error) {
    if (isInactiveContextError(error)) {
      life.alive = false;
      return life;
    }
    throw error;
  }
  return life;
}

export function settleDelayMs(surface?: string): number {
  return surface === "desktop" ? DESKTOP_SETTLE_DELAY_MS : 0;
}

/** 桌面启动自愈不得 requestRestart / taskkill，否则 Cordis 会 INACTIVE_EFFECT。 */
export function settleMayRestart({ surface, sealed = false }: SettleContext = {}): boolean {
  if (surface === "desktop") return false;
  if (sealed) return false;
  return true;
}

/** 密封 asar 上就地 extract/swap 会和官方 Host 的 Fiber._reload 抢锁。 */
export function settleMayReapply({ surface, sealed = false }: SettleContext = {}): boolean {
  if (surface === "desktop" && sealed) return false;
  return true;
}

/**
 * 点「应用」后是否重启。网页和桌面用同一条：
 * 提示词已经写入，或这次写了补丁，就重启。对不上当前版本的代码补丁不取消重启。
 * 密封包多出来的只是换包，不另做一套判断。
 * 冷却不放在这里——否则第一次重启没换掉 asar，第二次应用会被当成取消。
 */
export function applyShouldRestart({
  complete = false,
  sealed = false,
  appliedCount = 0,
  promptReady = false,
}: ApplyRestartContext = {}): boolean {
  // 密封桌面：点「应用」后必须完全退出才能换 asar / 加载 resources/app，与补丁是否标 applied 无关。
  if (sealed) return true;
  if (complete || promptReady) return true;
  return Number(appliedCount) > 0;
}
