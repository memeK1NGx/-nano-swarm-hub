import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import {
  Activity,
  Hammer,
  Sigma,
  Palette,
  Shield,
  Lock,
  Cpu,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { useHub, type PanelId } from '../state/store'
import { cn } from '../utils/cn'
import { invPhiPow } from '../utils/phi'
import { SwarmVisualizer } from './SwarmVisualizer'
import { MetricsStrip } from './MetricsStrip'

const PANELS: Array<{
  id: PanelId
  name: string
  sub: string
  icon: typeof Activity
  color: string
  glow: string
}> = [
  {
    id: 'orchestrator',
    name: 'Orchestrator',
    sub: 'routes to all 4',
    icon: Sparkles,
    color: 'text-nano-accent',
    glow: 'shadow-glow',
  },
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

export function Layout({
  children,
  onOpenSettings,
}: {
  children: ReactNode
  onOpenSettings: () => void
}) {
  const { activePanel, setActivePanel } = useHub()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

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

  const selectPanel = (id: PanelId) => {
    setActivePanel(id)
    setDrawerOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-[260px_1fr] lg:grid-rows-[auto_1fr_auto]">
      {/* Header */}
      <header className="lg:col-span-2 border-b border-nano-border glass px-3 sm:px-6 py-3 flex flex-wrap items-center gap-3 z-20">
        <button
          onClick={() => setDrawerOpen(true)}
          className="lg:hidden p-2 -ml-2 rounded-md text-nano-muted hover:text-slate-200 hover:bg-nano-border/50"
          aria-label="Open swarm list"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-nano-accent to-nano-math shadow-glow shrink-0" />
          <h1
            ref={titleRef}
            className="font-mono font-bold tracking-[0.2em] sm:tracking-[0.3em] text-sm sm:text-lg bg-clip-text text-transparent bg-gradient-to-r from-nano-accent via-nano-ui to-nano-math truncate"
          >
            NANO-SWARM HUB
          </h1>
        </div>
        <div className="hidden md:flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-nano-muted ml-auto">
          <span className="flex items-center gap-1.5">
            <Shield size={12} className="text-nano-healer" />
            GrapheneOS · stub
          </span>
          <span className="flex items-center gap-1.5">
            <Lock size={12} className="text-nano-accent" />
            Privacy Layer · stub
          </span>
          <span className="flex items-center gap-1.5">
            <Cpu size={12} className="text-nano-builder" />
            FPGA Exec · stub
          </span>
        </div>
        <button
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="ml-auto md:ml-0 p-2 rounded-md text-nano-muted hover:text-slate-200 hover:bg-nano-border/50"
        >
          <Settings size={18} />
        </button>
      </header>

      {/* Mobile chip row (stub status lives here when header is cramped) */}
      <div className="md:hidden flex items-center gap-x-3 gap-y-1 overflow-x-auto px-3 py-2 border-b border-nano-border text-[10px] font-mono text-nano-muted whitespace-nowrap">
        <span className="flex items-center gap-1">
          <Shield size={10} className="text-nano-healer" />
          GrapheneOS
        </span>
        <span className="flex items-center gap-1">
          <Lock size={10} className="text-nano-accent" />
          Privacy
        </span>
        <span className="flex items-center gap-1">
          <Cpu size={10} className="text-nano-builder" />
          FPGA
        </span>
      </div>

      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex lg:row-span-2 border-r border-nano-border glass p-4 flex-col gap-2 z-10">
        <PanelList activePanel={activePanel} onSelect={selectPanel} />
        <div className="mt-auto pt-4 border-t border-nano-border">
          <div className="text-[10px] font-mono uppercase tracking-widest text-nano-muted mb-2">
            Swarm Field
          </div>
          <div className="h-40 rounded-lg overflow-hidden border border-nano-border">
            <SwarmVisualizer compact />
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full bg-nano-panel border-r border-nano-border p-4 flex flex-col gap-2 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-nano-muted">
                Swarms
              </span>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
                className="p-1 rounded text-nano-muted hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>
            <PanelList activePanel={activePanel} onSelect={selectPanel} />
          </div>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 lg:overflow-auto p-3 sm:p-4 lg:p-6 min-w-0">{children}</main>

      {/* Footer */}
      <footer className="lg:col-span-2 border-t border-nano-border glass px-3 sm:px-6 py-2 overflow-x-auto">
        <MetricsStrip />
      </footer>
    </div>
  )
}

function PanelList({
  activePanel,
  onSelect,
}: {
  activePanel: PanelId
  onSelect: (id: PanelId) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[10px] font-mono uppercase tracking-widest text-nano-muted px-2 mb-1">
        Panels
      </div>
      {PANELS.map((s) => {
        const Icon = s.icon
        const isActive = activePanel === s.id
        return (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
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
    </div>
  )
}
