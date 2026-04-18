import type { LucideIcon } from 'lucide-react'
import { cn } from '../utils/cn'

interface Props {
  icon: LucideIcon
  title: string
  subtitle: string
  accent: 'healer' | 'builder' | 'math' | 'ui'
}

const ACCENT = {
  healer: { text: 'text-nano-healer', border: 'border-nano-healer/30', bg: 'bg-nano-healer/10' },
  builder: { text: 'text-nano-builder', border: 'border-nano-builder/30', bg: 'bg-nano-builder/10' },
  math: { text: 'text-nano-math', border: 'border-nano-math/30', bg: 'bg-nano-math/10' },
  ui: { text: 'text-nano-ui', border: 'border-nano-ui/30', bg: 'bg-nano-ui/10' },
}

export function PanelHeader({ icon: Icon, title, subtitle, accent }: Props) {
  const a = ACCENT[accent]
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className={cn('w-12 h-12 rounded-xl border flex items-center justify-center', a.border, a.bg)}>
        <Icon size={22} className={a.text} />
      </div>
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">{title}</h2>
        <p className="text-xs font-mono text-nano-muted uppercase tracking-[0.25em]">{subtitle}</p>
      </div>
    </div>
  )
}
