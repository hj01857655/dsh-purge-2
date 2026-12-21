/**
 * 宿主包的声明垫片。
 *
 * 这些包只在运行时存在（由 dsh 宿主提供），不在本包的 dependencies 里，
 * 所以不能真正 import 它们的类型。代码里对它们只用「探测式动态 import」：
 * 拿到就增强行为，拿不到就走手写回退。声明在这里只为让 tsc 通过。
 *
 * 只声明实际用到的成员，不复制宿主 API。
 */

declare module "@deepseek-ai/dsh-llm" {
  /** 组装一条 assistant 消息；宿主版本决定具体形状。 */
  export function createAssistantMessage(input: unknown): unknown
}
