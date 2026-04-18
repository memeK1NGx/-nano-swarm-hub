import { useMemo, useState } from 'react'
import { Activity, Play, Bug, Sparkles } from 'lucide-react'
import { PanelHeader } from '../components/PanelHeader'
import { diagnoseCode, applyAutoFixes, type Diagnostic } from './healer'
import { logger } from '../utils/logger'

const SAMPLE = `function greet(name) {
  console.log("hi  " + name);
  var count = 1;
  if (count = 1) {
    return;
  }
  // TODO: fix duplicate import
  import { foo } from "./foo"
  let  result == name + "!";
  eval("1+1");
  return result
}
`

export function HealerPanel() {
  const [code, setCode] = useState(SAMPLE)
  const [diagnostics, setDiagnostics] = useState<Diagnostic[]>([])
  const [healed, setHealed] = useState<string | null>(null)

  const run = () => {
    const diags = diagnoseCode(code)
    setDiagnostics(diags)
    logger.info('healer', `Scan complete: ${diags.length} diagnostic${diags.length === 1 ? '' : 's'}`)
  }

  const fix = () => {
    const { fixed, applied } = applyAutoFixes(code)
    setHealed(fixed)
    setCode(fixed)
    setDiagnostics(diagnoseCode(fixed))
    logger.info('healer', `Applied ${applied} auto-fix${applied === 1 ? '' : 'es'}`)
  }

  const severityCounts = useMemo(() => {
    return diagnostics.reduce(
      (acc, d) => {
        acc[d.severity] = (acc[d.severity] ?? 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
  }, [diagnostics])

  return (
    <div>
      <PanelHeader
        icon={Activity}
        title="Healer · Self-Diagnostic Swarm"
        subtitle="Rust + Python · detects, regenerates, heals"
        accent="healer"
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-4">
        <div className="glass rounded-xl p-4 swarm-glow-healer">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-mono text-slate-300">
              <Bug size={14} /> source.ts
            </div>
            <div className="flex gap-2">
              <button
                onClick={run}
                className="px-3 py-1.5 rounded-md text-xs font-mono bg-nano-healer/15 hover:bg-nano-healer/25 text-nano-healer border border-nano-healer/40 flex items-center gap-1.5"
              >
                <Play size={12} /> Diagnose
              </button>
              <button
                onClick={fix}
                className="px-3 py-1.5 rounded-md text-xs font-mono bg-nano-healer hover:bg-nano-healer/90 text-black font-semibold flex items-center gap-1.5"
              >
                <Sparkles size={12} /> Auto-Heal
              </button>
            </div>
          </div>
          <textarea
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-[420px] bg-black/60 text-slate-200 font-mono text-sm p-4 rounded-lg border border-nano-border focus:outline-none focus:border-nano-healer/60 resize-none"
          />
        </div>

        <div className="glass rounded-xl p-4 swarm-glow-healer flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-mono text-slate-300">Diagnostics</h3>
            <div className="flex gap-3 text-[11px] font-mono">
              <span className="text-red-400">err {severityCounts.error ?? 0}</span>
              <span className="text-yellow-400">warn {severityCounts.warning ?? 0}</span>
              <span className="text-sky-400">info {severityCounts.info ?? 0}</span>
            </div>
          </div>
          <div className="flex-1 overflow-auto space-y-2">
            {diagnostics.length === 0 && (
              <div className="text-sm text-nano-muted text-center py-12 border border-dashed border-nano-border rounded-lg">
                {healed
                  ? 'Clean. All detected issues resolved.'
                  : 'Run diagnose to scan the buffer.'}
              </div>
            )}
            {diagnostics.map((d, i) => (
              <div
                key={i}
                className="border border-nano-border rounded-lg p-3 bg-nano-panel/60 hover:border-nano-healer/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={
                      d.severity === 'error'
                        ? 'text-red-400 text-xs font-mono font-bold'
                        : d.severity === 'warning'
                          ? 'text-yellow-400 text-xs font-mono font-bold'
                          : 'text-sky-400 text-xs font-mono font-bold'
                    }
                  >
                    {d.severity.toUpperCase()} · {d.rule}
                  </span>
                  <span className="text-[10px] font-mono text-nano-muted">line {d.line}</span>
                </div>
                <div className="text-sm text-slate-200">{d.message}</div>
                {d.suggestion && (
                  <div className="mt-1.5 text-[12px] font-mono text-nano-healer/80">
                    → {d.suggestion}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 glass rounded-xl p-4 text-xs font-mono text-nano-muted">
        <span className="text-nano-healer">stub:</span> The full Rust+Python healer pipeline (AST-based
        regen via rust-analyzer, tree-sitter, and Python LLM tool-calls) lives in
        <code className="text-slate-300"> services/healer</code>. This in-browser panel uses a
        lightweight heuristic linter so the UI is fully interactive without a backend.
      </div>
    </div>
  )
}
