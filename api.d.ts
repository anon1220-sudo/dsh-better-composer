/**
 * Public client-side registry exposed as `ctx.betterComposer` by
 * dsh-better-composer 2.x. The interface is internal to the browser plugin
 * runtime and is versioned by `apiVersion` (currently 1).
 */
export interface BetterComposerApi {
  readonly apiVersion: 1
  /** Register or override where a direct conversation.input.* toolbar outlet goes. */
  registerSlot(input: {
    id: string
    slot: `conversation.input.${string}`
    mode: 'fold' | 'keep'
    priority?: number
  }): () => void
  /** Register optional layout/behavior integration that runs while the Tools menu is open. */
  registerAdapter(input: {
    id: string
    plugin?: string | null
    description?: string
    css?: string
    setup?: ((context: BetterComposerAdapterContext) => void | (() => void)) | null
  }): () => void
  inspect(): BetterComposerSnapshot
}

export interface BetterComposerAdapterContext {
  /** The currently mounted Tools menu panel. */
  box: Element
  /** Query elements inside the menu panel. */
  items(selector: string): Element[]
  /** Run a callback now and again whenever nodes are added inside the menu panel. */
  observe(callback: () => void): void
}

export interface BetterComposerSnapshot {
  readonly apiVersion: 1
  readonly slots: ReadonlyArray<{
    id: string
    slot: string
    mode: 'fold' | 'keep'
    priority: number
    builtin: boolean
  }>
  readonly adapters: ReadonlyArray<{
    id: string
    plugin: string | null
    description: string
    cssBytes: number
    setup: boolean
    builtin: boolean
  }>
}

/** Minimal shape of the Cordis client context after injecting betterComposer. */
export interface BetterComposerPluginContext {
  readonly betterComposer: BetterComposerApi
}
