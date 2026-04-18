import { useEffect, useRef, useState } from 'react'
import {
  Send,
  Cpu,
  Hammer,
  Sigma,
  Palette,
  Activity,
  Sparkles,
  Loader2,
  Zap,
  AlertTriangle,
} from 'lucide-react'
import { cn } from '../utils/cn'
import { useHub } from '../state/store'
import { loadSettings, type LlmSettings } from './settings'
import {
  runOrchestration,
  type OrchestratorResult,
  type BuilderOutput,
  type MathOutput,
  type UIOutput,
  type HealerOutput,
} from './orchestrator'

const SAMPLE_PROMPTS = [
  'Build a signup form with name, email, password, and plan (free/pro/team)',
  'Design a dark dashboard for fleet telemetry with vehicle_id, speed, battery, last_seen',
  'Solve x**2 + 3*x - 10 = 0 and wrap it in a React form with one field "value"',
  'Fibonacci calculator that takes n (integer) and returns the nth number',
  'Warm-palette landing page with hero title, subtitle, and email capture',
]

type Status = 'idle' | 'running' | 'done' | 'error'

export function OrchestratorPanel({ onOpenSettings }: { onOpenSettings: () => void }) {
  const setActivePanel = useHub((s) => s.setActivePanel)
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0])
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<OrchestratorResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<LlmSettings>(() => loadSettings())
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const reload = () => setSettings(loadSettings())
    window.addEventListener('nano-llm-settings-changed', reload)
    return () => window.removeEventListener('nano-llm-settings-changed', reload)
  }, [])

  const handleDispatch = async () => {
    if (status === 'running') return
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setStatus('running')
    setError(null)
    try {
      const r = await runOrchestration(prompt, settings, ctrl.signal)
      setResult(r)
      setStatus('done')
    } catch (e) {
      setError((e as Error).message)
      setStatus('error')
    }
  }

  const handleAbort = () => {
    abortRef.current?.abort()
    setStatus('idle')
  }

  return (
    <div>
      {/* Panel header */}
      <div className="flex flex-wrap items-center gap-4 mb-4 sm:mb-6">
        <div className="w-12 h-12 rounded-xl border border-nano-accent/30 bg-nano-accent/10 flex items-center justify-center">
          <Sparkles size={22} className="text-nano-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-100">
            Orchestrator · Nano-Swarm Conductor
          </h2>
          <p className="text-[11px] sm:text-xs font-mono text-nano-muted uppercase tracking-[0.25em]">
            Local-first routing · optional BYO-LLM
          </p>
        </div>
        <button
          onClick={onOpenSettings}
          className="px-3 py-2 rounded-md text-xs font-mono border border-nano-border hover:border-slate-600 text-nano-muted hover:text-slate-200 flex items-center gap-1.5"
        >
          <Zap size={12} className={settings.enabled ? 'text-nano-accent' : ''} />
          {settings.enabled ? 'LLM on' : 'LLM off'}
        </button>
      </div>

      {/* Prompt input */}
      <div className="glass rounded-xl p-3 sm:p-4 mb-4 swarm-glow-ui">
        <label className="text-[10px] font-mono uppercase tracking-widest text-nano-muted">
          Describe what you want built
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          className="mt-2 w-full bg-nano-panel/60 border border-nano-border rounded-md p-2 sm:p-3 text-sm text-slate-100 font-mono resize-y min-h-[72px]"
          placeholder="A signup form with name, email, password…"
        />
        <div className="flex flex-wrap gap-2 mt-3">
          {SAMPLE_PROMPTS.map((s) => (
            <button
              key={s}
              onClick={() => setPrompt(s)}
              className="text-[11px] font-mono px-2 py-1 rounded-md border border-nano-border text-nano-muted hover:text-slate-200 hover:border-slate-600 max-w-full truncate"
            >
              {s.length > 48 ? s.slice(0, 48) + '…' : s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={handleDispatch}
            disabled={status === 'running' || !prompt.trim()}
            className={cn(
              'px-4 py-2 rounded-md text-xs font-mono flex items-center gap-2 transition-colors',
              status === 'running' || !prompt.trim()
                ? 'bg-nano-panel text-nano-muted border border-nano-border'
                : 'bg-nano-accent/20 text-nano-accent border border-nano-accent/50 hover:bg-nano-accent/30',
            )}
          >
            {status === 'running' ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
            Dispatch to all 4 swarms
          </button>
          {status === 'running' && (
            <button
              onClick={handleAbort}
              className="px-3 py-2 rounded-md text-xs font-mono border border-nano-border text-nano-muted hover:text-slate-200"
            >
              Cancel
            </button>
          )}
          {result && status === 'done' && (
            <span className="text-[11px] font-mono text-nano-muted self-center">
              Completed in {result.totalMs} ms
            </span>
          )}
        </div>
        {error && (
          <div className="mt-3 text-xs font-mono text-red-300 flex items-center gap-2">
            <AlertTriangle size={12} /> {error}
          </div>
        )}
      </div>

      {/* Results grid */}
      {result ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <BuilderCard
            data={result.builder}
            routed={result.routedTo.builder}
            onOpen={() => setActivePanel('builder')}
          />
          <MathCard
            data={result.math}
            routed={result.routedTo.math}
            onOpen={() => setActivePanel('math')}
          />
          <UICard data={result.ui} onOpen={() => setActivePanel('ui')} />
          <HealerCard data={result.healer} onOpen={() => setActivePanel('healer')} />
          {result.llm && <LlmCard data={result.llm} />}
        </div>
      ) : (
        <EmptyState onOpenSettings={onOpenSettings} />
      )}
    </div>
  )
}

function EmptyState({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <div className="glass rounded-xl p-4 sm:p-6 text-sm text-nano-muted">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-slate-200 font-semibold">Ready.</span>
        <span>Type a request, pick a sample, or hit dispatch.</span>
      </div>
      <ul className="list-disc list-inside space-y-1 text-xs">
        <li>
          <span className="text-nano-builder">Builder</span> infers form fields from your prompt and
          emits a React form + JSON schema + SQL + Go struct.
        </li>
        <li>
          <span className="text-nano-math">Math Core</span> scans for equations, numbers, and
          keywords (solve, integrate, fibonacci, φ…) and proposes a SymPy expression.
        </li>
        <li>
          <span className="text-nano-ui">UI/UX</span> picks a mood (minimal / playful / technical /
          dark / warm) and drafts a layout + palette.
        </li>
        <li>
          <span className="text-nano-healer">Healer</span> lints Builder's generated code and
          auto-fixes `var` / `==` / missing semicolons.
        </li>
        <li>
          Optional: <button onClick={onOpenSettings} className="underline hover:text-slate-200">
            plug in any OpenAI-compatible LLM
          </button>{' '}
          to add a planning card. Key lives in sessionStorage only.
        </li>
      </ul>
    </div>
  )
}

function Card({
  icon: Icon,
  title,
  accent,
  routed = true,
  onOpen,
  children,
}: {
  icon: typeof Activity
  title: string
  accent: string
  routed?: boolean
  onOpen?: () => void
  children: React.ReactNode
}) {
  return (
    <div className={cn('glass rounded-xl p-3 sm:p-4', routed ? accent : '')}>
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Icon size={14} />
          <span className="text-xs font-mono uppercase tracking-widest text-slate-300">{title}</span>
          {!routed && (
            <span className="text-[9px] font-mono uppercase text-nano-muted border border-nano-border rounded px-1.5 py-0.5">
              skipped
            </span>
          )}
        </div>
        {onOpen && (
          <button
            onClick={onOpen}
            className="text-[10px] font-mono uppercase tracking-widest text-nano-muted hover:text-slate-200"
          >
            open swarm →
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function BuilderCard({
  data,
  routed,
  onOpen,
}: {
  data: BuilderOutput
  routed: boolean
  onOpen: () => void
}) {
  return (
    <Card icon={Hammer} title="Builder · fields" accent="swarm-glow-builder" routed={routed} onOpen={onOpen}>
      {data.fields.length === 0 ? (
        <div className="text-xs text-nano-muted">No explicit fields detected. Try "with name, email".</div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {data.fields.map((f) => (
              <span
                key={f.name}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-nano-builder/10 text-nano-builder border border-nano-builder/30"
              >
                {f.name}:{f.type}
              </span>
            ))}
          </div>
          <pre className="text-[10px] font-mono bg-nano-panel/60 border border-nano-border rounded p-2 overflow-auto max-h-40 whitespace-pre-wrap break-all">
            {data.schema}
          </pre>
        </>
      )}
    </Card>
  )
}

function MathCard({
  data,
  routed,
  onOpen,
}: {
  data: MathOutput
  routed: boolean
  onOpen: () => void
}) {
  return (
    <Card icon={Sigma} title="Math Core · symbolic" accent="swarm-glow-math" routed={routed} onOpen={onOpen}>
      {!data.detected ? (
        <div className="text-xs text-nano-muted">{data.hint}</div>
      ) : (
        <>
          <div className="text-[10px] font-mono text-nano-muted mb-1">{data.hint}</div>
          <div className="text-xs font-mono text-nano-math bg-nano-panel/60 border border-nano-border rounded p-2 break-all">
            {data.expression ?? '(no expression)'}
          </div>
          {data.numbers.length > 0 && (
            <div className="mt-2 text-[10px] font-mono text-nano-muted break-all">
              numbers: [{data.numbers.slice(0, 8).join(', ')}]
            </div>
          )}
        </>
      )}
    </Card>
  )
}

function UICard({ data, onOpen }: { data: UIOutput; onOpen: () => void }) {
  return (
    <Card icon={Palette} title="UI/UX · mood" accent="swarm-glow-ui" onOpen={onOpen}>
      <div className="text-xs text-slate-200 mb-1">
        Mood: <span className="font-mono text-nano-ui">{data.mood}</span> · Palette: {data.palette.name}
      </div>
      <div className="flex gap-1 mb-2">
        {data.palette.swatches.map((c) => (
          <div
            key={c}
            className="h-6 flex-1 rounded border border-nano-border"
            style={{ background: c }}
            title={c}
          />
        ))}
      </div>
      <div className="text-[11px] font-mono text-nano-muted break-words">
        <div>layout: {data.layout}</div>
        <div>type: {data.typography}</div>
      </div>
    </Card>
  )
}

function HealerCard({ data, onOpen }: { data: HealerOutput; onOpen: () => void }) {
  const errs = data.diagnostics.filter((d) => d.severity === 'error').length
  const warns = data.diagnostics.filter((d) => d.severity === 'warning').length
  const infos = data.diagnostics.filter((d) => d.severity === 'info').length
  return (
    <Card icon={Activity} title="Healer · diagnostics" accent="swarm-glow-healer" onOpen={onOpen}>
      <div className="flex flex-wrap gap-3 text-[11px] font-mono mb-2">
        <span className="text-red-400">err {errs}</span>
        <span className="text-amber-300">warn {warns}</span>
        <span className="text-slate-300">info {infos}</span>
        <span className="text-nano-healer">fixes applied {data.appliedFixes}</span>
      </div>
      {data.diagnostics.length === 0 ? (
        <div className="text-xs text-nano-muted">No issues found in generated code.</div>
      ) : (
        <ul className="text-[10px] font-mono space-y-1 max-h-28 overflow-auto">
          {data.diagnostics.slice(0, 6).map((d, i) => (
            <li key={i} className="text-nano-muted break-words">
              L{d.line} · {d.rule} · {d.message}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function LlmCard({ data }: { data: NonNullable<OrchestratorResult['llm']> }) {
  if ('error' in data) {
    return (
      <Card icon={Cpu} title="LLM · error" accent="">
        <div className="text-xs text-red-300 font-mono break-words">{data.error}</div>
      </Card>
    )
  }
  return (
    <Card icon={Cpu} title={`LLM · ${data.model}`} accent="swarm-glow-ui">
      <div className="text-[10px] font-mono text-nano-muted mb-1">{data.latencyMs} ms</div>
      <pre className="text-[11px] font-mono bg-nano-panel/60 border border-nano-border rounded p-2 overflow-auto max-h-60 whitespace-pre-wrap break-words">
        {data.content || '(empty response)'}
      </pre>
    </Card>
  )
}
