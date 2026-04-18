/**
 * BYO-LLM settings.
 *
 * Credentials live in `sessionStorage` only — they are cleared when the tab
 * closes and are never sent to any origin other than the endpoint the user
 * typed. The app has no backend, so there is nothing server-side to leak.
 */

const KEY = 'nano-swarm-hub:llm-settings:v1'

export interface LlmSettings {
  enabled: boolean
  endpoint: string
  model: string
  apiKey: string
}

export const DEFAULT_SETTINGS: LlmSettings = {
  enabled: false,
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  apiKey: '',
}

export function loadSettings(): LlmSettings {
  if (typeof sessionStorage === 'undefined') return { ...DEFAULT_SETTINGS }
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    const parsed = JSON.parse(raw) as Partial<LlmSettings>
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(s: LlmSettings): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(KEY, JSON.stringify(s))
}

export function clearSettings(): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.removeItem(KEY)
}
