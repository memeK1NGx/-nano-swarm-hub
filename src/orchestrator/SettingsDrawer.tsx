import { useEffect, useState } from 'react'
import { X, Key, AlertTriangle, Eye, EyeOff } from 'lucide-react'
import { loadSettings, saveSettings, clearSettings, type LlmSettings } from './settings'

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [settings, setSettings] = useState<LlmSettings>(() => loadSettings())
  const [showKey, setShowKey] = useState(false)

  useEffect(() => {
    if (open) setSettings(loadSettings())
  }, [open])

  const commit = (next: LlmSettings) => {
    setSettings(next)
    saveSettings(next)
    window.dispatchEvent(new CustomEvent('nano-llm-settings-changed'))
  }

  const handleClear = () => {
    clearSettings()
    const fresh = loadSettings()
    setSettings(fresh)
    window.dispatchEvent(new CustomEvent('nano-llm-settings-changed'))
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-md h-full bg-nano-panel border-l border-nano-border overflow-y-auto">
        <div className="sticky top-0 bg-nano-panel/95 border-b border-nano-border px-4 py-3 flex items-center justify-between backdrop-blur">
          <div className="flex items-center gap-2">
            <Key size={16} className="text-nano-accent" />
            <h3 className="text-sm font-semibold text-slate-100">BYO-LLM settings</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded hover:bg-nano-border text-nano-muted hover:text-slate-200"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="text-[11px] font-mono text-nano-muted bg-amber-500/5 border border-amber-500/20 rounded-md p-2 flex gap-2">
            <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
            <span>
              Keys live only in this tab's <code>sessionStorage</code> — cleared when you close the
              tab. Requests go directly from your browser to the endpoint you type. This app has no
              backend, so there is nothing server-side to leak. Anyone with DevTools can still read
              the key while the tab is open — treat it like any client-side secret.
            </span>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => commit({ ...settings, enabled: e.target.checked })}
              className="w-4 h-4 accent-nano-accent"
            />
            Enable LLM mode
          </label>

          <Field label="Endpoint">
            <input
              type="url"
              value={settings.endpoint}
              onChange={(e) => commit({ ...settings, endpoint: e.target.value })}
              placeholder="https://api.openai.com/v1/chat/completions"
              className="w-full bg-nano-bg border border-nano-border rounded-md px-3 py-2 text-sm font-mono text-slate-100"
            />
            <div className="text-[10px] font-mono text-nano-muted mt-1">
              OpenAI-compatible chat-completions URL. Works with OpenAI, Ollama, LM Studio, vLLM,
              together.ai, etc.
            </div>
          </Field>

          <Field label="Model">
            <input
              type="text"
              value={settings.model}
              onChange={(e) => commit({ ...settings, model: e.target.value })}
              placeholder="gpt-4o-mini"
              className="w-full bg-nano-bg border border-nano-border rounded-md px-3 py-2 text-sm font-mono text-slate-100"
            />
          </Field>

          <Field label="API key">
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => commit({ ...settings, apiKey: e.target.value })}
                placeholder="sk-…"
                autoComplete="off"
                className="w-full bg-nano-bg border border-nano-border rounded-md px-3 py-2 pr-9 text-sm font-mono text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-nano-muted hover:text-slate-200"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
              onClick={handleClear}
              className="px-3 py-1.5 rounded-md text-xs font-mono border border-nano-border text-nano-muted hover:text-red-300 hover:border-red-500/50"
            >
              Clear all settings
            </button>
          </div>

          <details className="text-[11px] font-mono text-nano-muted">
            <summary className="cursor-pointer hover:text-slate-200">Preset endpoints</summary>
            <ul className="mt-2 space-y-1">
              <li>
                OpenAI: <code>https://api.openai.com/v1/chat/completions</code>
              </li>
              <li>
                Ollama (local): <code>http://localhost:11434/v1/chat/completions</code>
              </li>
              <li>
                LM Studio: <code>http://localhost:1234/v1/chat/completions</code>
              </li>
              <li>
                together.ai: <code>https://api.together.xyz/v1/chat/completions</code>
              </li>
            </ul>
          </details>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] font-mono uppercase tracking-widest text-nano-muted">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  )
}
