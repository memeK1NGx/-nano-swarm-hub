import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Palette, Gauge, Ruler } from 'lucide-react'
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
import { PHI, GOLDEN_ANGLE_DEG, goldenHue, harmonyScore } from '../utils/phi'

function phiPalette() {
  const bgHue = 220
  const bg = `hsl(${bgHue}, 35%, 5%)`
  const fg = `hsl(${(bgHue + GOLDEN_ANGLE_DEG) % 360}, 35%, 95%)`
  const accent = `hsl(${(bgHue + GOLDEN_ANGLE_DEG * 2) % 360}, 78%, 60%)`
  const muted = `hsl(${(bgHue + GOLDEN_ANGLE_DEG * 3) % 360}, 25%, 55%)`
  return { bg, fg, accent, muted }
}

const PALETTES = {
  midnight: { bg: '#05060a', fg: '#f8fafc', accent: '#00f5d4', muted: '#6b7390' },
  solar: { bg: '#0a0502', fg: '#fff5e6', accent: '#ffb347', muted: '#b08060' },
  orchid: { bg: '#090515', fg: '#f3e8ff', accent: '#8a5cff', muted: '#8076b8' },
  lagoon: { bg: '#02090a', fg: '#e8fbff', accent: '#00d4ff', muted: '#6090a8' },
  phi: phiPalette(),
} as const

type PaletteId = keyof typeof PALETTES
type Tab = 'studio' | 'harmony'

type HarmonyTarget = {
  id: string
  label: string
  rect: { w: number; h: number }
}

function formatRatio(w: number, h: number): string {
  if (w <= 0 || h <= 0) return '—'
  const r = Math.max(w, h) / Math.min(w, h)
  return `${r.toFixed(3)} : 1`
}

export function UIUXPanel() {
  const metrics = useHub((s) => s.metrics)
  const [palette, setPalette] = useState<PaletteId>('midnight')
  const [tab, setTab] = useState<Tab>('studio')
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

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('studio')}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs font-mono border flex items-center gap-1.5',
            tab === 'studio'
              ? 'bg-nano-ui/20 text-nano-ui border-nano-ui/50'
              : 'text-nano-muted border-nano-border hover:border-slate-600',
          )}
        >
          <Gauge size={12} /> Studio
        </button>
        <button
          onClick={() => setTab('harmony')}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs font-mono border flex items-center gap-1.5',
            tab === 'harmony'
              ? 'bg-nano-ui/20 text-nano-ui border-nano-ui/50'
              : 'text-nano-muted border-nano-border hover:border-slate-600',
          )}
        >
          <Ruler size={12} /> Harmony
        </button>
      </div>

      {tab === 'studio' ? (
        <StudioTab
          palette={palette}
          setPalette={setPalette}
          active={active}
          history={history}
          totalTasks={totalTasks}
        />
      ) : (
        <HarmonyTab />
      )}
    </div>
  )
}

function StudioTab({
  palette,
  setPalette,
  active,
  history,
  totalTasks,
}: {
  palette: PaletteId
  setPalette: (p: PaletteId) => void
  active: (typeof PALETTES)[PaletteId]
  history: Array<{ t: number; healer: number; builder: number; math: number; ui: number }>
  totalTasks: number
}) {
  const phiSwatches = useMemo(
    () => Array.from({ length: 8 }, (_, i) => goldenHue(i, 200)),
    [],
  )

  return (
    <>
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
                    <span className="text-sm capitalize text-slate-200">
                      {p === 'phi' ? 'φ-harmonic' : p}
                    </span>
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
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: active.muted }}
            >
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

          <div className="mt-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400 mb-2">
              Golden-angle hue ramp
            </div>
            <div className="flex h-6 rounded-md overflow-hidden border border-nano-border">
              {phiSwatches.map((c, i) => (
                <div key={i} className="flex-1" style={{ background: c }} />
              ))}
            </div>
            <div className="text-[10px] font-mono text-nano-muted mt-1">
              hue step = 360° / φ² ≈ {GOLDEN_ANGLE_DEG.toFixed(3)}°
            </div>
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
                data={history.map((h) => ({
                  t: h.t,
                  p50: 60 - h.ui * 0.3,
                  p99: 140 - h.ui * 0.5,
                }))}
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
        <span className="text-nano-ui">stub:</span> The UI/UX swarm bundles shader passes (FBO
        ping-pong, volumetric particles) under{' '}
        <code className="text-slate-300">src/swarm4-ui-ux/shaders/</code>. GPU acceleration runs on
        the client WebGL context today; Akash-hosted render workers would slot in behind{' '}
        <code className="text-slate-300">services/render</code>.
      </div>
    </>
  )
}

function GoldenRectangleOverlay({
  width,
  height,
  label,
}: {
  width: number
  height: number
  label: string
}) {
  if (width <= 0 || height <= 0) return null
  const horizontal = width >= height
  const long = horizontal ? width : height
  const short = horizontal ? height : width
  const idealShort = long / PHI
  const idealLong = short * PHI
  const shortDelta = idealShort - short
  const longDelta = idealLong - long

  const guideShort = Math.min(idealShort, short + Math.max(0, shortDelta))
  const guideLong = Math.min(idealLong, long + Math.max(0, longDelta))

  const overlay = horizontal
    ? { w: guideLong, h: guideShort }
    : { w: guideShort, h: guideLong }

  const score = harmonyScore(width, height)
  const scoreColor =
    score > 0.95 ? '#39ff88' : score > 0.85 ? '#00f5d4' : score > 0.7 ? '#ffb347' : '#ff6b6b'

  return (
    <>
      <div
        className="absolute top-0 left-0 pointer-events-none border border-dashed"
        style={{
          width: `${overlay.w}px`,
          height: `${overlay.h}px`,
          borderColor: scoreColor,
          boxShadow: `inset 0 0 0 1px ${scoreColor}22`,
        }}
      />
      <div
        className="absolute top-0 left-0 pointer-events-none"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          background: `linear-gradient(135deg, transparent 0%, ${scoreColor}0a 100%)`,
        }}
      />
      <div
        className="absolute bottom-1 right-1 text-[10px] font-mono px-1.5 py-0.5 rounded pointer-events-none"
        style={{ background: '#0b0e17cc', color: scoreColor, border: `1px solid ${scoreColor}55` }}
      >
        {label} · {formatRatio(width, height)} · φ-score {(score * 100).toFixed(1)}
      </div>
    </>
  )
}

function HarmonyTarget({
  label,
  className,
  style,
  children,
  onMeasure,
}: {
  label: string
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
  onMeasure: (rect: { w: number; h: number }) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!ref.current) return
    const el = ref.current
    const measure = () => {
      const rect = el.getBoundingClientRect()
      onMeasure({ w: rect.width, h: rect.height })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [onMeasure])

  return (
    <div ref={ref} className={cn('relative', className)} style={style}>
      {children}
      <HarmonyOverlayConsumer label={label} targetRef={ref} />
    </div>
  )
}

function HarmonyOverlayConsumer({
  label,
  targetRef,
}: {
  label: string
  targetRef: React.RefObject<HTMLDivElement | null>
}) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    if (!targetRef.current) return
    const el = targetRef.current
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setSize({ w: rect.width, h: rect.height })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [targetRef])
  return <GoldenRectangleOverlay width={size.w} height={size.h} label={label} />
}

function HarmonyTab() {
  const [targets, setTargets] = useState<HarmonyTarget[]>([])

  const onMeasure = (id: string, label: string) => (rect: { w: number; h: number }) => {
    setTargets((prev) => {
      const without = prev.filter((t) => t.id !== id)
      return [...without, { id, label, rect }].sort((a, b) => a.id.localeCompare(b.id))
    })
  }

  const scored = targets
    .map((t) => ({ ...t, score: harmonyScore(t.rect.w, t.rect.h) }))
    .sort((a, b) => b.score - a.score)

  const avg = scored.length
    ? scored.reduce((s, t) => s + t.score, 0) / scored.length
    : 0

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">
      <div className="flex flex-col gap-4">
        <div className="glass rounded-xl p-4 swarm-glow-ui">
          <div className="text-xs font-mono text-slate-400 mb-3">
            GOLDEN RECTANGLE OVERLAY · hero panel (width / height ≈ φ)
          </div>
          <HarmonyTarget
            label="hero"
            className="rounded-lg overflow-hidden border border-nano-border"
            style={{ aspectRatio: `${PHI} / 1` }}
            onMeasure={onMeasure('1-hero', 'hero')}
          >
            <div className="absolute inset-0">
              <SwarmVisualizer />
            </div>
          </HarmonyTarget>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-4">
          <div className="glass rounded-xl p-4 swarm-glow-ui">
            <div className="text-xs font-mono text-slate-400 mb-3">CARD · aspect 1 : φ</div>
            <HarmonyTarget
              label="card-phi"
              className="rounded-lg bg-nano-panel/60 border border-nano-border p-4"
              style={{ aspectRatio: `1 / ${PHI}` }}
              onMeasure={onMeasure('2-card-phi', 'card · 1:φ')}
            >
              <div className="text-slate-200 text-sm font-mono">tall · golden</div>
              <div className="text-[11px] text-nano-muted mt-1">
                height / width should be ≈ {PHI.toFixed(3)}
              </div>
            </HarmonyTarget>
          </div>

          <div className="glass rounded-xl p-4 swarm-glow-ui">
            <div className="text-xs font-mono text-slate-400 mb-3">CARD · square (disharmony)</div>
            <HarmonyTarget
              label="card-square"
              className="rounded-lg bg-nano-panel/60 border border-nano-border p-4 aspect-square"
              onMeasure={onMeasure('3-card-square', 'card · 1:1')}
            >
              <div className="text-slate-200 text-sm font-mono">square</div>
              <div className="text-[11px] text-nano-muted mt-1">
                intentional counter-example
              </div>
            </HarmonyTarget>
          </div>
        </div>

        <div className="glass rounded-xl p-4 swarm-glow-ui">
          <div className="text-xs font-mono text-slate-400 mb-3">WIDE STRIP · aspect φ² : 1</div>
          <HarmonyTarget
            label="wide"
            className="rounded-lg bg-nano-panel/60 border border-nano-border p-4"
            style={{ aspectRatio: `${PHI * PHI} / 1` }}
            onMeasure={onMeasure('4-wide', 'wide · φ²:1')}
          >
            <div className="text-slate-200 text-sm font-mono">φ² ≈ {(PHI * PHI).toFixed(3)}</div>
          </HarmonyTarget>
        </div>
      </div>

      <div className="glass rounded-xl p-4 swarm-glow-ui h-fit">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-mono text-slate-400">HARMONY METRICS</div>
          <Ruler size={14} className="text-nano-ui" />
        </div>

        <div className="mb-4 p-3 rounded-lg border border-nano-ui/30 bg-nano-ui/5">
          <div className="text-[11px] font-mono text-nano-muted">Panel-average φ-score</div>
          <div className="text-3xl font-mono font-bold text-nano-ui mt-1">
            {(avg * 100).toFixed(1)}
            <span className="text-base text-nano-muted"> / 100</span>
          </div>
          <div className="text-[10px] font-mono text-nano-muted mt-1">
            score = 1 − |ratio − φ| / φ, clamped to [0, 1]
          </div>
        </div>

        <div className="space-y-2">
          {scored.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between text-xs font-mono border border-nano-border rounded-md px-2.5 py-2"
            >
              <div className="flex flex-col">
                <span className="text-slate-200">{t.label}</span>
                <span className="text-[10px] text-nano-muted">
                  {Math.round(t.rect.w)}×{Math.round(t.rect.h)} · {formatRatio(t.rect.w, t.rect.h)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-nano-border rounded-full overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${(t.score * 100).toFixed(1)}%`,
                      background:
                        t.score > 0.95
                          ? '#39ff88'
                          : t.score > 0.85
                            ? '#00f5d4'
                            : t.score > 0.7
                              ? '#ffb347'
                              : '#ff6b6b',
                    }}
                  />
                </div>
                <span className="tabular-nums text-slate-300 w-10 text-right">
                  {(t.score * 100).toFixed(0)}
                </span>
              </div>
            </div>
          ))}
          {scored.length === 0 && (
            <div className="text-xs font-mono text-nano-muted">measuring…</div>
          )}
        </div>

        <div className="mt-4 text-[10px] font-mono text-nano-muted leading-relaxed">
          Overlay is a theoretical construct, not a UI rule. Real design should weigh content
          hierarchy, readability, and platform conventions before chasing φ.
        </div>
      </div>
    </div>
  )
}
