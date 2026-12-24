/** Official DeepSeek Harness occupants: the configurable brand slots and the home whale frame layer. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { createSnapshotStore, type SnapshotStore } from '@deepseek-ai/dsh-client-store'
// Type-only: the ctx.configForms Context merge and the shared form contract.
// Cross-plugin collaboration goes through the service, never a value import
// (client bundle purity gate).
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { BRAND_SETTINGS_NAMESPACE, DEFAULT_BRAND_SETTINGS, type BrandSettings } from '../brand-settings.ts'
import { BrandSettingsCard, type BrandEditorState, OfficialBrandMark, OfficialBrandName, OfficialHeroBrandMark } from './Brand.tsx'
import { PixelWhale } from './home-whale/PixelWhale.tsx'
import { de, en, es, fr, ja, pt, ru, zh, type BrandLocaleKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap { 'ui-brand-official': BrandLocaleKey }
}

/**
 * Own the custom-brand preference for the browser: one derived view over the
 * shared describe mirror, the staged editor state the Settings card renders,
 * and the serialized writes that reach the Host.
 */
class BrandController {
  readonly store: SnapshotStore<BrandSettings>
  readonly editor: SnapshotStore<BrandEditorState>
  private draft: BrandSettings = { ...DEFAULT_BRAND_SETTINGS }
  private dirty = false
  private saving = false
  private failed = false
  private readonly form: ConfigForm<BrandSettings> | undefined

  /** @param ctx - the owning plugin's context; the form service and the subscription's disposer come from it. */
  constructor(ctx: ClientContext) {
    this.form = ctx.get('configForms')?.get<BrandSettings>(BRAND_SETTINGS_NAMESPACE)
    this.store = createSnapshotStore<BrandSettings>({ ...DEFAULT_BRAND_SETTINGS })
    this.editor = createSnapshotStore<BrandEditorState>({
      draft: { ...DEFAULT_BRAND_SETTINGS }, dirty: false, saving: false, failed: false,
    })
    ctx.effect(() => this.form?.subscribe(() => { this.adopt() }) ?? (() => {}), 'ui-brand-official: settings form adoption')
    this.adopt()
  }

  /** Adopt the Host's accepted value: the staged draft only while the user is clean. */
  private adopt(): void {
    const value = this.form?.getSnapshot().value
    if (value === undefined) return
    if (!this.dirty) this.draft = { ...value }
    this.store.set({ ...value })
    this.publishEditor()
  }

  face() {
    return {
      hooks: { brand: this.store, editor: this.editor },
      edit: (patch: Partial<BrandSettings>) => {
        this.draft = { ...this.draft, ...patch }
        this.dirty = true
        this.failed = false
        this.publishEditor()
      },
      save: () => { void this.save() },
      reset: () => { void this.reset() },
    }
  }

  private publishEditor(): void {
    this.editor.set({ draft: this.draft, dirty: this.dirty, saving: this.saving, failed: this.failed })
  }

  private async save(): Promise<void> {
    if (!this.dirty || this.saving) return
    this.saving = true
    this.failed = false
    this.publishEditor()
    try {
      if (this.form === undefined) {
        this.dirty = false
      } else {
        const accepted = await this.form.mutate([
          { op: 'set', path: ['enabled'], value: this.draft.enabled },
          { op: 'set', path: ['name'], value: this.draft.name.trim() },
          { op: 'set', path: ['icon'], value: this.draft.icon.trim() },
        ])
        const value = this.form.getSnapshot().value
        if (value !== undefined) {
          this.draft = { ...value }
          this.store.set({ ...value })
        }
        this.dirty = false
        this.failed = !accepted
      }
    } catch {
      this.failed = true
    }
    this.saving = false
    this.publishEditor()
  }

  private async reset(): Promise<void> {
    if (this.saving) return
    this.saving = true
    this.failed = false
    this.publishEditor()
    try {
      if (this.form === undefined) {
        this.dirty = false
      } else {
        const accepted = await this.form.mutate([
          { op: 'unset', path: ['enabled'] },
          { op: 'unset', path: ['name'] },
          { op: 'unset', path: ['icon'] },
        ])
        const value = this.form.getSnapshot().value ?? DEFAULT_BRAND_SETTINGS
        this.draft = { ...value }
        this.store.set({ ...value })
        this.dirty = false
        this.failed = !accepted
      }
    } catch {
      this.failed = true
    }
    this.saving = false
    this.publishEditor()
  }
}

/** Required services: the UI slot registry, and `theme`, whose owner publishes the `useTheme` prop the whale reads. */
export const inject = ['slots', 'theme']

/**
 * Register the brand occupants a client can actually resolve. A surface keeps
 * its declaring package's fallback until the official build profile requests
 * the shipped brand or the accepted settings carry a value for that surface, so
 * a local build keeps its own mark and build label until someone configures one.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
    name: 'conversation.hero.frame',
    id: 'pixel-whale',
  }, PixelWhale))
  // Lightweight hosts without the configuration forms retain the historical
  // profile gate; the assembled Web client always has the service and can
  // configure the brand.
  if (ctx.get('configForms') === undefined && process.env.DSH_CLIENT_BUILD_PROFILE !== 'official') return
  const shipped = process.env.DSH_CLIENT_BUILD_PROFILE === 'official'
  const controller = new BrandController(ctx)
  ctx.effect(() => {
    const locale = ctx.get('locale')
    return locale === undefined ? () => {} : locale.register('ui-brand-official', { zh, en, ja, es, fr, de, ru, pt })
  }, 'ui-brand-official: dictionaries')

  /**
   * Keep one occupant registered exactly while `active` holds for the accepted
   * brand, so the slot returns to its declaring fallback as settings change.
   */
  const occupyWhile = (active: (brand: BrandSettings) => boolean, register: () => () => void): () => void => {
    let dispose: (() => void) | undefined
    const sync = (): void => {
      const wanted = active(controller.store.getSnapshot())
      if (wanted && dispose === undefined) {
        dispose = register()
      } else if (!wanted && dispose !== undefined) {
        dispose()
        dispose = undefined
      }
    }
    sync()
    const unsubscribe = controller.store.subscribe(sync)
    return () => {
      unsubscribe()
      dispose?.()
      dispose = undefined
    }
  }

  ctx.slots.inject('sidebar.brand.mark', () => occupyWhile(
    brand => shipped || (brand.enabled && brand.icon.trim() !== ''),
    () => ctx.slots.register({ name: 'sidebar.brand.mark', inject: () => controller.face() }, OfficialBrandMark),
  ))
  ctx.slots.inject('sidebar.brand.name', () => occupyWhile(
    brand => shipped || (brand.enabled && brand.name.trim() !== ''),
    () => ctx.slots.register({ name: 'sidebar.brand.name', inject: () => controller.face() }, OfficialBrandName),
  ))
  ctx.slots.inject('conversation.hero.brand.mark', () => occupyWhile(
    brand => brand.enabled && brand.icon.trim() !== '',
    () => ctx.slots.register({ name: 'conversation.hero.brand.mark', inject: () => controller.face() }, OfficialHeroBrandMark),
  ))
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section', id: BRAND_SETTINGS_NAMESPACE, order: 20,
    // The dictionary is optional — a host without `locale` registers none — so
    // the label reads it through `ctx.get` and falls back to the shipped English
    // copy instead of reaching for an uninjected service.
    label: () => ctx.get('locale')?.bind('ui-brand-official')('title') ?? en.title,
    locale: 'ui-brand-official', inject: () => controller.face(),
  }, BrandSettingsCard))
}
