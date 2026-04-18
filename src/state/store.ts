import { create } from 'zustand'

export type SwarmId = 'healer' | 'builder' | 'math' | 'ui'

export interface SwarmMetrics {
  id: SwarmId
  name: string
  tech: string
  activity: number // 0-100
  tasks: number
  uptime: number // seconds
}

interface HubState {
  activeSwarm: SwarmId
  setActiveSwarm: (id: SwarmId) => void
  metrics: Record<SwarmId, SwarmMetrics>
  tick: () => void
}

const initialMetrics: Record<SwarmId, SwarmMetrics> = {
  healer: { id: 'healer', name: 'Healer', tech: 'Rust + Python', activity: 42, tasks: 0, uptime: 0 },
  builder: { id: 'builder', name: 'Builder', tech: 'Go + Zig', activity: 55, tasks: 0, uptime: 0 },
  math: { id: 'math', name: 'Math Core', tech: 'SymPy', activity: 30, tasks: 0, uptime: 0 },
  ui: { id: 'ui', name: 'UI/UX Core', tech: 'React + Three.js', activity: 68, tasks: 0, uptime: 0 },
}

export const useHub = create<HubState>((set) => ({
  activeSwarm: 'healer',
  setActiveSwarm: (id) => set({ activeSwarm: id }),
  metrics: initialMetrics,
  tick: () =>
    set((state) => {
      const next = { ...state.metrics }
      ;(Object.keys(next) as SwarmId[]).forEach((k) => {
        const m = next[k]
        const delta = (Math.random() - 0.5) * 8
        const activity = Math.max(5, Math.min(99, m.activity + delta))
        next[k] = { ...m, activity, uptime: m.uptime + 1 }
      })
      return { metrics: next }
    }),
}))
