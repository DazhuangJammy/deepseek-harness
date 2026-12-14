/**
 * Agent-preset surface plugin, browser half — four surfaces over one roster:
 * a chip on the new-session screen for the session about to start, a chip in
 * the composer of a started session whose preset can still change, a
 * read-only label in the session header, and a settings section that lists
 * the roster (selection, the new-task default, a read-only view of each
 * declared composition, and the way into Creator mode).
 *
 * A running session keeps the composition its turns began under (the host
 * switches a session's preset only before a turn starts under the recorded
 * one). That is what splits the choice from the display: the chips are
 * before-the-fact, while the header only reports what a session already
 * runs. A session with turns and no recorded preset, such as an imported
 * conversation, still has that choice ahead of it, so its composer carries
 * the chip, with a notice above it until the user dismisses the notice once
 * in this browser. The default preset is
 * edited where the roster is visible — the settings section's "make default"
 * — so General settings carries no duplicate control for the same field.
 *
 * Coding Tools (General settings) hide PTC and Minimal from the hero menu
 * and Settings roster when off. Hidden saved defaults fall back to Standard;
 * the existing gate clears staged choices while existing sessions keep their composition.
 */

// Type-only: pulls the Session Controller service merge (ctx.sessions).
import type { SessionBinding } from '@deepseek-ai/dsh-api-session-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { WeakMapWithValues } from '@deepseek-ai/dsh-util-values'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: pulls the ctx.remote merge and the forwarded-event key face
// (the settings invalidation rides the allowlist) into this program.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
// Type-only: pulls the settings shell's SlotMap merge (the 'settings.section' entry).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import type {} from '@deepseek-ai/dsh-client-ui-commands/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: pulls the Workspace UI navigation service merge (ctx.uiWorkspace).
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { AgentPresetLabel } from './AgentPresetLabel.tsx'
import { CreatePluginMenuItem } from './CreatePluginMenuItem.tsx'
import type { AgentPresetLabelInjected } from './AgentPresetLabel.tsx'
import { AgentPresetComposerSeat } from './AgentPresetComposerSeat.tsx'
import type { AgentPresetComposerSeatInjected } from './AgentPresetComposerSeat.tsx'
import { createComposerNoticeStore, createComposerNoticeYieldStore } from './composer-notice-store.ts'
import { AgentPresetSeat } from './AgentPresetSeat.tsx'
import type { AgentPresetSeatInjected } from './AgentPresetSeat.tsx'
import { AgentPresetSection } from './AgentPresetSection.tsx'
import type { AgentPresetSectionInjected } from './AgentPresetSection.tsx'
import { AgentPresetSeatController, type AgentPresetStage } from './seat-store.ts'
import { AgentPresetSectionController } from './section-store.ts'
import { en, ja, es, fr, de, ru, pt, zh, type AgentPresetSettingsKey } from './locales.ts'
import { AGENT_PRESET_SETTINGS_NS, AgentPresetSettingsController } from './settings-store.ts'
import { ExpertUiController } from './expert-store.ts'
import { ExpertPanel } from './ExpertPanel.tsx'
import type { ExpertPanelInjected } from './ExpertPanel.tsx'
import { ExpertWelcome } from './ExpertWelcome.tsx'
import type { ExpertWelcomeInjected } from './ExpertWelcome.tsx'
import { ExpertOptimizeAction } from './ExpertOptimizeAction.tsx'
import type { ExpertOptimizeActionInjected } from './ExpertOptimizeAction.tsx'
import { expertIcon } from './ExpertIcon.tsx'
import { EXPERT_TAB_ID, EXPERT_TAB_KIND, expertTabDefinition } from './expert-tab.ts'
import { analyticsMode } from './analytics.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Agent-preset surface copy. */
    'settings.agentPreset': AgentPresetSettingsKey
  }
}

export type { AgentPresetComposerSeatInjected, AgentPresetComposerSeatProps } from './AgentPresetComposerSeat.tsx'
export type { AgentPresetLabelInjected, AgentPresetLabelProps } from './AgentPresetLabel.tsx'
export type { AgentPresetSeatInjected, AgentPresetSeatProps } from './AgentPresetSeat.tsx'
export type { AgentPresetSectionInjected, AgentPresetSectionProps } from './AgentPresetSection.tsx'
export type { AgentPresetSeatState } from './seat-store.ts'
export type { AgentPresetSectionState, PresetView } from './section-store.ts'
export type { AgentPresetOption, AgentPresetSettingsState } from './settings-store.ts'
export { AGENT_PRESET_SETTINGS_NS, writeDefaultPreset } from './settings-store.ts'

/** Required services (cordis fiber inject); `uiResponsive` owns the hero chip's `useMediaQuery` prop. */
export const inject = [
  'slots', 'sessions', 'locale', 'remote', 'remote.agentPresets', 'remote.settings', 'configForms', 'uiResponsive',
]

/**
 * Mount the roster surfaces: hero chip, composer chip, session-header label, settings section.
 * @param ctx - the browser plugin context.
 */
export function apply(ctx: ClientContext): void {
  const toolsSettings = ctx.configForms.get<{ enabled: boolean }>('ui-settings')
  const presetSettings = ctx.configForms.get(AGENT_PRESET_SETTINGS_NS)
  let active = true
  // Host preferences start at false before their first accepted document.
  const codingToolsDisabled = (): boolean => active && toolsSettings.getSnapshot().value?.enabled === false
  const controller = new AgentPresetSettingsController(ctx)
  const experts = new ExpertUiController(ctx)
  const staged: AgentPresetStage = { id: undefined, introduce: false }
  const seats = new WeakMapWithValues<SessionBinding, AgentPresetSeatController>()
  const boundSeatDisposers = new Set<() => Promise<void>>()
  ctx.effect(() => async () => {
    await Promise.all([...boundSeatDisposers].map(dispose => dispose()))
  }, 'ui-agent-preset: bound selections')
  const unboundSeat = new AgentPresetSeatController(ctx, () => undefined, staged)
  const seatFor = (binding: SessionBinding): AgentPresetSeatController => {
    const existing = seats.get(binding)
    if (existing !== undefined) return existing
    const seat = new AgentPresetSeatController(ctx, () => {
      if (ctx.sessions.binding(binding.sessionId) !== binding) return undefined
      const summary = ctx.sessions.list.getSnapshot().byId[binding.sessionId]
      return summary !== undefined
        && (ctx.sessions.retainInfo(binding.sessionId).getSnapshot().retainedBy.mainView ?? 0) > 0
        ? summary
        : undefined
    }, staged)
    seats.set(binding, seat)
    const dispose = binding.ctx.effect(() => {
      const stop = ctx.sessions.list.subscribe(() => { void seat.apply() })
      return () => {
        stop()
        seats.delete(binding)
        boundSeatDisposers.delete(dispose)
      }
    }, 'ui-agent-preset: Provider binding')
    boundSeatDisposers.add(dispose)
    return seat
  }
  const section = new AgentPresetSectionController(ctx)
  const composerNoticeDismissed = createComposerNoticeStore()
  const composerNoticeYielded = createComposerNoticeYieldStore()
  // Turning Developer tools off clears the shared stage before any apply can compose it.
  const developerTools = ctx.configForms.developerTools.enabled
  ctx.effect(() => developerTools.subscribe(() => {
    if (developerTools.getSnapshot()) return
    staged.id = undefined
    staged.introduce = false
    void unboundSeat.apply()
    for (const seat of seats.values) void seat.apply()
  }), 'ui-agent-preset: Developer tools gate')
  const mainBlank = () => Object.values(ctx.sessions.list.getSnapshot().byId)
    .find((session) => {
      /* v8 ignore next -- retained source counts omit zero-valued entries. */
      return session.blank && (session.retainedBy.mainView ?? 0) > 0
    })
  const mainBlankSeat = (): AgentPresetSeatController | undefined => {
    const summary = mainBlank()
    const binding = summary === undefined ? undefined : ctx.sessions.binding(summary.id)
    return binding === undefined ? undefined : seatFor(binding)
  }

  ctx.effect(() => ctx.remote.$on(
    'expert/optimization-settled',
    (sessionId, proposalId, outcome) => { experts.settleOptimization(sessionId, proposalId, outcome) },
  ), 'ui-agent-preset: expert optimization settlements')

  ctx.effect(() => ctx.locale.register('settings.agentPreset', { zh, en, ja, es, fr, de, ru, pt }), 'ui-agent-preset: settings row dictionaries')

  // A running refinement's embedded child view borrows that child's Session
  // generation; plugin teardown returns every one of them.
  ctx.effect(() => () => { experts.dispose() }, 'ui-agent-preset: expert child references')

  ctx.inject(['commandUi', 'sidebarRight', 'sidebarRightTabs'], (expertScope: ClientContext) => {
    const t = expertScope.locale.bind('settings.agentPreset')
    expertScope.effect(() => expertScope.sidebarRightTabs.register(expertTabDefinition(t)), 'ui-agent-preset: expert Sidebar type')
    expertScope.effect(() => expertScope.slots.inject('sidebar.right.pane.tab', () => expertScope.slots.register({
      name: 'sidebar.right.pane.tab',
      key: EXPERT_TAB_ID,
      locale: 'settings.agentPreset',
      fixedSessionSlots: ['conversation.view'],
      inject: (sessionId): ExpertPanelInjected => ({
        hooks: { expertUi: experts.store },
        load: () => experts.load(),
        openList: () => { experts.openList(sessionId) },
        beginCreate: () => { experts.beginCreate(sessionId) },
        beginEdit: id => experts.beginEdit(sessionId, id),
        openVersion: version => experts.openVersion(version),
        closeVersion: () => { experts.closeVersion() },
        patchDraft: (patch) => { experts.patchDraft(patch) },
        patchOptimization: (prompt) => { experts.patchOptimization(sessionId, prompt) },
        save: () => experts.save(sessionId),
        accept: () => experts.accept(sessionId),
        dismissOptimization: () => { experts.dismissOptimization(sessionId) },
        childSession: id => experts.childSession(id),
      }),
    }, ExpertPanel)), 'ui-agent-preset: expert Sidebar body')

    expertScope.effect(() => expertScope.commandUi.register({
      name: 'experts',
      label: () => t('expert.menu'),
      description: () => t('expert.menuHint'),
      icon: expertIcon(undefined),
      available: () => true,
      ui: {
        kind: 'popupSelect',
        async options(_session, signal) {
          await experts.load()
          if (signal.aborted) return []
          return [
            { id: 'manage', label: t('expert.manage'), detail: t('expert.manageHint') },
            { id: 'create', label: t('expert.create'), detail: t('expert.createHint') },
            ...experts.store.getSnapshot().experts.map(expert => ({
              id: `select:${expert.id}`,
              label: expert.name,
              detail: t('expert.version', { version: expert.currentVersion }),
              detailPlacement: 'inline' as const,
              secondaryAction: { label: t('expert.edit', { name: expert.name }) },
            })),
          ]
        },
        async onSelect(option, session) {
          if (option.id === 'create') {
            experts.beginCreate(session.sessionId)
            expertScope.sidebarRight.openTab(EXPERT_TAB_KIND)
            return
          }
          if (option.id === 'manage') {
            experts.openList(session.sessionId)
            expertScope.sidebarRight.openTab(EXPERT_TAB_KIND)
            return
          }
          if (!option.id.startsWith('select:')) return
          const refusal = await experts.select(session.sessionId, option.id.slice('select:'.length))
          if (refusal !== undefined) expertScope.sidebarRight.openTab(EXPERT_TAB_KIND)
        },
        // The row's edit control opens the expert's editor without selecting
        // it, so a glance at one expert's prompt never switches the session.
        async onSecondaryAction(option, session) {
          if (!option.id.startsWith('select:')) return
          await experts.beginEdit(session.sessionId, option.id.slice('select:'.length))
          expertScope.sidebarRight.openTab(EXPERT_TAB_KIND)
        },
      },
    }), 'ui-agent-preset: expert command menu')

    expertScope.effect(() => expertScope.slots.inject('conversation.input.dock', () => expertScope.slots.register({
      name: 'conversation.input.dock', id: 'expert-welcome', order: -20,
      locale: 'settings.agentPreset',
      inject: (): ExpertWelcomeInjected => ({
        hooks: { expertUi: experts.store },
        load: () => experts.load(),
      }),
    }, ExpertWelcome)), 'ui-agent-preset: expert welcome')

    expertScope.effect(() => expertScope.slots.inject('conversation.chat.assistant-actions', () => expertScope.slots.register({
      name: 'conversation.chat.assistant-actions', id: 'expert-optimize', order: 20,
      locale: 'settings.agentPreset',
      inject: (sessionId): ExpertOptimizeActionInjected => ({
        hooks: { expertUi: experts.store },
        optimize: (messageId) => {
          expertScope.sidebarRight.openTab(EXPERT_TAB_KIND)
          void experts.optimize(sessionId, messageId)
        },
      }),
    }, ExpertOptimizeAction)), 'ui-agent-preset: expert optimization action')
  })

  ctx.effect(() => {
    let requested = 0
    let pending: Promise<void> | undefined
    // Settings invalidations may land while a correction is waiting on a
    // person's selection. Recheck once that work settles using the latest values.
    const reconcile = (): void => {
      requested++
      pending ??= Promise.resolve().then(async () => {
        try {
          for (;;) {
            const revision = requested
            await section.reconcileCodingTools(codingToolsDisabled)
            if (!active || requested === revision) return
          }
        } finally { pending = undefined }
      })
    }
    // The roster reflects live declarations and the default is a settings field, so
    // both an external settings edit and a reconnect can move this row.
    const refresh = (): void => {
      void controller.load()
      // The section reads the same roster and marks the same default, so a
      // change made from either surface converges both.
      if (section.store.getSnapshot().status !== 'idle') void section.load()
      void unboundSeat.load()
      for (const seat of seats.values) void seat.load()
      reconcile()
    }
    const disposers = [
      toolsSettings.subscribe(reconcile),
      presetSettings.subscribe(reconcile),
      ctx.remote.$on('settings/document-updated', (ns) => {
        if (ns !== AGENT_PRESET_SETTINGS_NS) return
        refresh()
      }),
      ctx.on('connection/reset', () => {
        refresh()
        if (experts.store.getSnapshot().status !== 'idle') void experts.load()
      }),
    ]
    reconcile()
    return async () => {
      active = false
      for (const dispose of disposers) dispose()
      await pending
    }
  }, 'ui-agent-preset: settings refresh')

  // The settings section's conversational authoring entry: stage the
  // self-referential preset and land a new session on it. Bound inside the
  // conversation scope below (the seat and the session flow live there) and
  // unbound with it, so the section's face reads the current binding per
  // render and simply hides the button while no flow exists.
  let creatorDraft: (() => void) | undefined
  ctx.inject(['slots', 'conversation', 'sessions', 'uiWorkspace'], (scope: ClientContext) => {
    const seatInjected = (sessionId: SessionId | undefined): AgentPresetSeatInjected => {
      const binding = sessionId === undefined ? undefined : ctx.sessions.binding(sessionId)
      const seat = binding === undefined ? unboundSeat : seatFor(binding)
      return {
        hooks: { agentPresetSeat: seat.store, developerTools: ctx.configForms.developerTools.enabled },
        load: () => seat.load(),
        select: async (id: string) => {
          const state = seat.store.getSnapshot()
          const from = analyticsMode(state.current)
          const to = analyticsMode(id)
          const enabled = toolsSettings.getSnapshot().value?.enabled
          const outcome = await seat.select(id)
          // A bound pick counts once the Host applies it; an unbound pick counts when staged for the next Session.
          const accepted = outcome.kind === 'applied' || (outcome.kind === 'staged' && sessionId === undefined)
          if (accepted && from !== undefined && to !== undefined && to !== 'other' && from !== to && enabled !== undefined) {
            ctx.get('productAnalytics')?.track('agent_preset_switch', {
              switch_from: from, switch_to: to, code_work_view_enabled: enabled,
            })
          }
          return outcome.kind === 'refused' ? outcome.reason : undefined
        },
        dismissRefusal: (error) => { seat.dismissRefusal(error) },
        introduced: () => { seat.introduced() },
      }
    }

    const composerSeatInjected = (sessionId: SessionId): AgentPresetComposerSeatInjected => {
      const seat = seatInjected(sessionId)
      return {
        ...seat,
        hooks: { ...seat.hooks, composerNoticeDismissed, composerNoticeYielded },
        dismissComposerNotice: () => { composerNoticeDismissed.set(true) },
        yieldComposerNotice: () => {
          const yielded = composerNoticeYielded.getSnapshot()
          if (!yielded.includes(sessionId)) composerNoticeYielded.set([...yielded, sessionId])
        },
      }
    }

    const labelInjected = (): AgentPresetLabelInjected => ({
      hooks: { agentPresets: controller.store, expertUi: experts.store },
      load: () => controller.load(),
      loadExperts: () => experts.load(),
    })

    const startCreatorDraft = () => {
      // The Host composes the reused draft or new Session; the stage only drives the chip's display and introduction.
      // Navigation opens another blank when the main blank lists a different preset, so that blank is not staged.
      const listed = mainBlank()?.projectionValues?.agentPreset
      if (typeof listed !== 'string' || listed === 'cordis') (mainBlankSeat() ?? unboundSeat).stage('cordis', true)
      scope.uiWorkspace.startSession(undefined, { clearPreviousDraft: false, agentPreset: 'cordis' })
    }

    scope.effect(() => {
      creatorDraft = startCreatorDraft
      const chip = scope.slots.register({
        name: 'conversation.hero.agentPreset',
        locale: 'settings.agentPreset',
        inject: seatInjected,
      }, AgentPresetSeat)
      const composerChip = scope.slots.register({
        name: 'conversation.input.left',
        id: 'agent-preset',
        locale: 'settings.agentPreset',
        inject: composerSeatInjected,
      }, AgentPresetComposerSeat)
      const label = scope.slots.register({
        name: 'conversation.session.header.actions',
        id: 'agent-preset',
        // Static session context occupies the header's leading negative-order band.
        order: -10,
        locale: 'settings.agentPreset',
        inject: labelInjected,
      }, AgentPresetLabel)
      return () => {
        creatorDraft = undefined
        chip()
        composerChip()
        label()
      }
    }, 'ui-agent-preset: preset chips and header label')

    scope.slots.inject('plugins.add.actions', () => scope.slots.register({
      name: 'plugins.add.actions',
      id: 'create-plugin',
      locale: 'settings.agentPreset',
      inject: () => ({
        hooks: { agentPresets: controller.store },
        load: () => controller.load(),
        startCreatorDraft,
      }),
    }, CreatePluginMenuItem))
  })

  /** Capture the exact blank Session one Settings action may update. */
  const captureBlankSessionSync = (): ((id: string) => Promise<string | undefined>) => {
    const summary = Object.values(ctx.sessions.list.getSnapshot().byId)
      .find(session => session.blank && (session.retainedBy.mainView ?? 0) > 0)
    const binding = summary === undefined ? undefined : ctx.sessions.binding(summary.id)
    const seat = binding === undefined ? undefined : seatFor(binding)
    const sessionId = seat?.blankSessionId()
    return async (id: string) => {
      if (seat === undefined || sessionId === undefined || binding === undefined
        || seats.get(binding) !== seat) return undefined
      return await seat.syncBlankSession(sessionId, id)
    }
  }

  const sectionInjected = (): AgentPresetSectionInjected => ({
    hooks: { agentPresetSection: section.store, developerTools: ctx.configForms.developerTools.enabled },
    load: () => section.load(),
    view: (id: string) => section.view(id),
    closeView: () => { section.closeView() },
    ...creatorDraft === undefined ? {} : { startCreatorDraft: creatorDraft },
    makeDefault: (id: string) => section.makeDefault(id, captureBlankSessionSync()),
  })

  // Ordered after Models: choosing a model is routine, and composing an
  // agent is the deployment-shaping act behind it.
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'agent-presets',
    order: 20,
    label: () => ctx.locale.bind('settings.agentPreset')('nav'),
    locale: 'settings.agentPreset',
    inject: sectionInjected,
  }, AgentPresetSection))
}
