import { useHub, type SwarmId } from '../state/store'

const COLORS: Record<SwarmId, string> = {
  healer: 'bg-nano-healer',
  builder: 'bg-nano-builder',
  math: 'bg-nano-math',
  ui: 'bg-nano-ui',
}

function format(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MetricsStrip() {
  const metrics = useHub((s) => s.metrics)
  const ids = Object.keys(metrics) as SwarmId[]
  return (
    <div className="flex items-center gap-6 text-[11px] font-mono text-nano-muted">
      {ids.map((id) => {
        const m = metrics[id]
        return (
          <div key={id} className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${COLORS[id]}`} />
            <span className="uppercase tracking-widest">{m.name}</span>
            <span className="text-slate-300">{m.activity.toFixed(0)}%</span>
            <span className="text-slate-500">{format(m.uptime)}</span>
          </div>
        )
      })}
      <div className="ml-auto flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-nano-accent animate-pulse" />
        <span>hub online</span>
      </div>
    </div>
  )
}
