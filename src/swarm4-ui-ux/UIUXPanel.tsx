import { useEffect, useMemo, useState } from 'react'
import { Palette, Gauge } from 'lucide-react'
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts'
import { PanelHeader } from '../components/PanelHeader'
import { SwarmVisualizer } from '../components/SwarmVisualizer'
import { useHub } from '../state/store'
import { cn } from '../utils/cn'

const PALETTES = {
  midnight: { bg: '#05060a', fg: '#f8fafc', accent: '#00f5d4', muted: '#6b7390' },
  solar: { bg: '#0a0502', fg: '#fff5e6', accent: '#ffb347', muted: '#b08060' },
  orchid: { bg: '#090515', fg: '#f3e8ff', accent: '#8a5cff', muted: '#8076b8' },
  lagoon: { bg: '#02090a', fg: '#e8fbff', accent: '#00d4ff', muted: '#6090a8' },
} as const

type PaletteId = keyof typeof PALETTES

export function UIUXPanel() {
  const metrics = useHub((s) => s.metrics)
  const [palette, setPalette] = useState<PaletteId>('midnight')
  const [history, setHistory] = useState<
    Array<{ t: number; healer: number; builder: number; math: number; ui: number }>
  >([])

  useEffect(() => {
    setHistory((h) => {
      const next = [
        ...h,
        {
          t: Math.floor(Date.now() / 1000),
          healer: metrics.healer.activity,
          builder: metrics.builder.activity,
          math: metrics.math.activity,
          ui: metrics.ui.activity,
        },
      ]
      return next.slice(-40)
    })
  }, [metrics])

  const active = PALETTES[palette]

  const totalTasks = useMemo(
    () => Object.values(metrics).reduce((sum, m) => sum + Math.round(m.activity / 10), 0),
    [metrics],
  )

  return (
    <div>
      <PanelHeader
        icon={Palette}
        title="UI/UX Core · Frontend & Backend Designer"
        subtitle="React · Three.js · GPU-accelerated"
        accent="ui"
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-4">
        <div className="glass rounded-xl p-2 swarm-glow-ui h-[420px]">
          <SwarmVisualizer />
        </div>

        <div className="glass rounded-xl p-4 swarm-glow-ui flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-mono text-slate-400">THEME</div>
            <Gauge size={14} className="text-nano-ui" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PALETTES) as PaletteId[]).map((p) => {
              const pal = PALETTES[p]
              return (
                <button
                  key={p}
                  onClick={() => setPalette(p)}
                  className={cn(
                    'rounded-lg p-3 border text-left transition-all',
                    palette === p
                      ? 'border-nano-ui/60 swarm-glow-ui'
                      : 'border-nano-border hover:border-slate-600',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border border-white/10"
                      style={{ background: pal.accent }}
                    />
                    <span className="text-sm capitalize text-slate-200">{p}</span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    <span className="h-2 flex-1 rounded-sm" style={{ background: pal.bg }} />
                    <span className="h-2 flex-1 rounded-sm" style={{ background: pal.fg }} />
                    <span className="h-2 flex-1 rounded-sm" style={{ background: pal.accent }} />
                    <span className="h-2 flex-1 rounded-sm" style={{ background: pal.muted }} />
                  </div>
                </button>
              )
            })}
          </div>

          <div
            className="mt-4 rounded-lg p-4 border"
            style={{
              background: active.bg,
              borderColor: `${active.accent}33`,
              color: active.fg,
            }}
          >
            <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: active.muted }}>
              Preview
            </div>
            <div className="text-lg font-semibold mt-1" style={{ color: active.fg }}>
              Nano-Swarm Hub
            </div>
            <button
              className="mt-3 text-sm font-mono px-3 py-1.5 rounded-md"
              style={{ background: active.accent, color: active.bg }}
            >
              Primary action
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4 mt-4">
        <div className="glass rounded-xl p-4 swarm-glow-ui">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-mono text-slate-400">SWARM ACTIVITY · last 40 ticks</div>
            <div className="text-xs font-mono text-nano-muted">Σ tasks ≈ {totalTasks}</div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#39ff88" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#39ff88" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffb347" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#ffb347" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8a5cff" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#8a5cff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1a2030" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#6b7390' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7390' }} />
                <Tooltip
                  contentStyle={{
                    background: '#0b0e17',
                    border: '1px solid #1a2030',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="healer" stroke="#39ff88" fill="url(#g1)" />
                <Area type="monotone" dataKey="builder" stroke="#ffb347" fill="url(#g2)" />
                <Area type="monotone" dataKey="math" stroke="#8a5cff" fill="url(#g3)" />
                <Area type="monotone" dataKey="ui" stroke="#00d4ff" fill="url(#g4)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-xl p-4 swarm-glow-ui">
          <div className="text-xs font-mono text-slate-400 mb-3">LATENCY · ms</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={history.map((h) => ({ t: h.t, p50: 60 - h.ui * 0.3, p99: 140 - h.ui * 0.5 }))}
              >
                <CartesianGrid stroke="#1a2030" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#6b7390' }} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7390' }} />
                <Tooltip
                  contentStyle={{
                    background: '#0b0e17',
                    border: '1px solid #1a2030',
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="p50" stroke="#00f5d4" dot={false} />
                <Line type="monotone" dataKey="p99" stroke="#ffb347" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 glass rounded-xl p-4 text-xs font-mono text-nano-muted">
        <span className="text-nano-ui">stub:</span> The UI/UX swarm bundles shader passes (FBO ping-pong,
        volumetric particles) under <code className="text-slate-300"> src/swarm4-ui-ux/shaders/</code>.
        GPU acceleration runs on the client WebGL context today; Akash-hosted render workers would
        slot in behind <code className="text-slate-300"> services/render</code>.
      </div>
    </div>
  )
}
