/** Browser entry for the read-only Agent architecture learning view. */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { LearningView } from './LearningView.tsx'
import { de, en, es, fr, ja, NS, pt, ru, zh } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Agent architecture learning view copy. */
    learning: import('./locales.ts').LearningKey
  }
}

/** Services required by the view registration. */
export const inject = ['slots', 'locale']

/**
 * Register the learning tab. The view consumes the Chat target through the
 * standard Conversation hook, so unloading it changes no runtime behavior.
 * @param ctx - Client root context.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'agent-learning: dictionaries')
  const t = ctx.locale.bind(NS)
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'learning',
    order: 20,
    locale: NS,
    label: () => t('view.learning'),
  }, LearningView))
}
