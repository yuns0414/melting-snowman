export type Weekly = { percent: number; resetsAt: string | null }

declare module 'claude-code' {
  interface PluginState {
    'melting-snowman': { weekly: Weekly | null }
  }
}
