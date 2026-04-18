import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Activity, Hammer, Sigma, Palette, Shield, Lock, Cpu } from 'lucide-react'
import { useHub, type SwarmId } from '../state/store'
import { cn } from '../utils/cn'
import { invPhiPow } from '../utils/phi'
import { SwarmVisualizer } from './SwarmVisualizer'
import { MetricsStrip } from './MetricsStrip'

const SWARMS: Array<{
  id: SwarmId
  name: string
  sub: string
  icon: typeof Activity
  color: string
  glow: string
}> = [
  {
    id: 'healer',
    name: 'Swarm 1 · Healer',
    sub: 'Rust + Python',
    icon: Activity,
    color: 'text-nano-healer',
    glow: 'swarm-glow-healer',
  },
  {
    id: 'builder',
    name: 'Swarm 2 · Builder',
    sub: 'Go + Zig',
    icon: Hammer,
    color: 'text-nano-builder',
    glow: 'swarm-glow-builder',
  },
  {
    id: 'math',
    name: 'Swarm 3 · Math Core',
    sub: 'SymPy',
    icon: Sigma,
    color: 'text-nano-math',
    glow: 'swarm-glow-math',
  },
  {
    id: 'ui',
    name: 'Swarm 4 · UI/UX',
    sub: 'React + Three.js',
    icon: Palette,
    color: 'text-nano-ui',
    glow: 'swarm-glow-ui',
  },
]

export function Layout({ children }: { children: ReactNode }) {
  const { activeSwarm, setActiveSwarm } = useHub()
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!titleRef.current) return
    const text = 'NANO-SWARM HUB'
    const el = titleRef.current
    el.textContent = ''
    const step = invPhiPow(5)
    const tl = gsap.timeline()
    ;[...text].forEach((_ch, i) => {
      tl.to(
        el,
        {
          duration: step,
          onUpdate: () => {
            el.textContent = text.slice(0, i + 1)
          },
        },
        i * step,
      )
    })
  }, [])

  return (
    <div className="min-h-screen grid grid-cols-[260px_1fr] grid-rows-[auto_1fr_auto]">
      <header className="col-span-2 border-b border-nano-border glass px-6 py-3 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-nano-accent to-nano-math shadow-glow" />
          <h1
            ref={titleRef}
            className="font-mono font-bold tracking-[0.3em] text-lg bg-clip-text text-transparent bg-gradient-to-r from-nano-accent via-nano-ui to-nano-math"
          >
            NANO-SWARM HUB
          </h1>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono text-nano-muted">
          <span className="flex items-center gap-1.5">
            <Shield size={14} className="text-nano-healer" />
            GrapheneOS · stub
          </span>
          <span className="flex items-center gap-1.5">
            <Lock size={14} className="text-nano-accent" />
            Privacy Layer · stub
          </span>
          <span className="flex items-center gap-1.5">
            <Cpu size={14} className="text-nano-builder" />
            FPGA Exec · stub
          </span>
        </div>
      </header>

      <aside className="row-span-2 border-r border-nano-border glass p-4 flex flex-col gap-2 z-10">
        <div className="text-[10px] font-mono uppercase tracking-widest text-nano-muted px-2 mb-1">
          Swarms
        </div>
        {SWARMS.map((s) => {
          const Icon = s.icon
          const isActive = activeSwarm === s.id
          return (
            <button
              key={s.id}
              onClick={() => setActiveSwarm(s.id)}
              className={cn(
                'text-left px-3 py-2.5 rounded-lg border transition-all flex items-center gap-3',
                isActive
                  ? cn('border-transparent', s.glow)
                  : 'border-nano-border hover:border-slate-600 bg-nano-panel/40',
              )}
            >
              <Icon size={18} className={s.color} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-100 truncate">{s.name}</div>
                <div className="text-[11px] font-mono text-nano-muted truncate">{s.sub}</div>
              </div>
            </button>
          )
        })}

        <div className="mt-auto pt-4 border-t border-nano-border">
          <div className="text-[10px] font-mono uppercase tracking-widest text-nano-muted mb-2">
            Swarm Field
          </div>
          <div className="h-40 rounded-lg overflow-hidden border border-nano-border">
            <SwarmVisualizer compact />
          </div>
        </div>
      </aside>

      <main className="overflow-auto p-6">{children}</main>

      <footer className="col-span-2 border-t border-nano-border glass px-6 py-2">
        <MetricsStrip />
      </footer>
    </div>
  )
}
