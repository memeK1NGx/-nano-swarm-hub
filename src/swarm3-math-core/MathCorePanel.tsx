import { useEffect, useRef, useState } from 'react'
import { InlineMath, BlockMath } from 'react-katex'
import { Sigma, Calculator, Shapes, Play, Loader2 } from 'lucide-react'
import { PanelHeader } from '../components/PanelHeader'
import { SacredGeometry, type GeometryKind } from './SacredGeometry'
import { loadSymPy, type SymPyRuntime } from './sympy'
import { basicSolve, type BasicResult } from './basicSolver'
import { logger } from '../utils/logger'
import { cn } from '../utils/cn'

type Mode = 'algebra' | 'geometry'

const SAMPLE_PROBLEMS = [
  { label: 'Solve x', expr: 'x**2 - 5*x + 6 = 0' },
  { label: 'Differentiate', expr: 'diff(sin(x)*x**2, x)' },
  { label: 'Integrate', expr: 'integrate(exp(-x**2), x)' },
  { label: 'Simplify', expr: 'simplify((x**2-1)/(x-1))' },
  { label: 'Series', expr: 'series(cos(x), x, 0, 8)' },
  { label: 'φ from quadratic', expr: 'x**2 - x - 1 = 0' },
  { label: 'Binet (F₁₀)', expr: 'simplify((((1+sqrt(5))/2)**10 - ((1-sqrt(5))/2)**10) / sqrt(5))' },
  { label: 'φ continued fraction', expr: 'nsimplify(1 + 1/(1 + 1/(1 + 1/(1 + 1/(1 + 1/(1 + 1/(1 + 1)))))))' },
  { label: 'Golden angle (°)', expr: 'simplify(360/GoldenRatio**2)' },
  { label: 'Fibonacci ratio limit', expr: 'limit(fibonacci(n+1)/fibonacci(n), n, oo)' },
]

const GEOMETRIES: Array<{ id: GeometryKind; label: string; meaning: string }> = [
  { id: 'flower-of-life', label: 'Flower of Life', meaning: 'overlapping circles on a triangular lattice' },
  { id: 'metatron', label: "Metatron's Cube", meaning: '13 circles connected pairwise' },
  { id: 'sri-yantra', label: 'Sri Yantra', meaning: '9 interlocking triangles' },
  { id: 'vesica', label: 'Vesica Piscis', meaning: 'intersection of two equal circles' },
  { id: 'platonic', label: 'Platonic Solids', meaning: 'the 5 regular convex polyhedra' },
  { id: 'golden', label: 'Golden Spiral', meaning: 'logarithmic spiral with ratio φ' },
  { id: 'golden-angle', label: 'Golden Angle', meaning: 'phyllotaxis pattern at 137.5°' },
  { id: 'fibonacci-spiral', label: 'Fibonacci Spiral', meaning: 'quarter-arcs in Fibonacci rectangles' },
  { id: 'fibonacci-word', label: 'Fibonacci Word', meaning: 'fractal curve from the Fibonacci word S(n)' },
]

export function MathCorePanel() {
  const [mode, setMode] = useState<Mode>('algebra')
  const [expr, setExpr] = useState('x**2 - 5*x + 6 = 0')
  const [basic, setBasic] = useState<BasicResult | null>(null)
  const [sympy, setSympy] = useState<SymPyRuntime | null>(null)
  const [sympyStatus, setSympyStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [sympyResult, setSympyResult] = useState<string | null>(null)
  const [sympyLatex, setSympyLatex] = useState<string | null>(null)
  const [geometry, setGeometry] = useState<GeometryKind>('flower-of-life')
  const runningRef = useRef(false)

  useEffect(() => {
    setBasic(basicSolve(expr))
  }, [expr])

  const handleLoadSymPy = async () => {
    if (sympyStatus === 'loading' || sympyStatus === 'ready') return
    setSympyStatus('loading')
    logger.info('math', 'Loading Pyodide + SymPy runtime…')
    try {
      const rt = await loadSymPy()
      setSympy(rt)
      setSympyStatus('ready')
      logger.info('math', 'SymPy runtime ready')
    } catch (e) {
      setSympyStatus('error')
      logger.error('math', `SymPy load failed: ${(e as Error).message}`)
    }
  }

  const runSymPy = async () => {
    if (!sympy || runningRef.current) return
    runningRef.current = true
    try {
      const { result, latex } = await sympy.evaluate(expr)
      setSympyResult(result)
      setSympyLatex(latex)
      logger.info('math', `SymPy: ${expr} → ${result}`)
    } catch (e) {
      setSympyResult(`Error: ${(e as Error).message}`)
      setSympyLatex(null)
    } finally {
      runningRef.current = false
    }
  }

  return (
    <div>
      <PanelHeader
        icon={Sigma}
        title="Math Core · Algebra · Topology · Sacred Geometry"
        subtitle="SymPy (Pyodide) · verified symbolic computation"
        accent="math"
      />

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode('algebra')}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs font-mono border flex items-center gap-1.5',
            mode === 'algebra'
              ? 'bg-nano-math/20 text-nano-math border-nano-math/50'
              : 'text-nano-muted border-nano-border hover:border-slate-600',
          )}
        >
          <Calculator size={12} /> Algebra & Calculus
        </button>
        <button
          onClick={() => setMode('geometry')}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs font-mono border flex items-center gap-1.5',
            mode === 'geometry'
              ? 'bg-nano-math/20 text-nano-math border-nano-math/50'
              : 'text-nano-muted border-nano-border hover:border-slate-600',
          )}
        >
          <Shapes size={12} /> Sacred Geometry
        </button>
      </div>

      {mode === 'algebra' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr] gap-4">
          <div className="glass rounded-xl p-4 swarm-glow-math">
            <label className="block text-xs font-mono text-slate-400 mb-2">EXPRESSION</label>
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              className="w-full bg-black/60 text-slate-200 font-mono text-base p-3 rounded-lg border border-nano-border focus:outline-none focus:border-nano-math/60"
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {SAMPLE_PROBLEMS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => setExpr(s.expr)}
                  className="text-[11px] font-mono px-2 py-1 rounded border border-nano-border text-nano-muted hover:text-nano-math hover:border-nano-math/50"
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="mt-5">
              <div className="text-xs font-mono text-slate-400 mb-2">QUICK RESULT · in-browser solver</div>
              <div className="bg-nano-panel/60 border border-nano-border rounded-lg p-4 min-h-20">
                {basic ? (
                  <>
                    <div className="text-sm text-slate-300 mb-2">{basic.explanation}</div>
                    {basic.latex ? (
                      <div className="text-slate-100">
                        <BlockMath math={basic.latex} />
                      </div>
                    ) : basic.result ? (
                      <div className="font-mono text-nano-math">{basic.result}</div>
                    ) : null}
                  </>
                ) : (
                  <div className="text-sm text-nano-muted">Type an expression.</div>
                )}
              </div>
            </div>
          </div>

          <div className="glass rounded-xl p-4 swarm-glow-math">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-mono text-slate-400">SYMPY · VERIFIED SYMBOLIC</div>
              <span
                className={cn(
                  'text-[11px] font-mono px-2 py-0.5 rounded border',
                  sympyStatus === 'ready'
                    ? 'text-nano-math border-nano-math/50 bg-nano-math/10'
                    : sympyStatus === 'loading'
                      ? 'text-yellow-400 border-yellow-400/40 bg-yellow-400/10'
                      : sympyStatus === 'error'
                        ? 'text-red-400 border-red-400/40 bg-red-400/10'
                        : 'text-nano-muted border-nano-border',
                )}
              >
                {sympyStatus}
              </span>
            </div>

            {sympyStatus === 'idle' || sympyStatus === 'error' ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-300">
                  Load the Pyodide runtime (~10 MB, cached after first load) to run real SymPy
                  symbolic computation in-browser. No backend required.
                </p>
                <button
                  onClick={handleLoadSymPy}
                  className="px-4 py-2 rounded-md bg-nano-math/20 hover:bg-nano-math/30 text-nano-math border border-nano-math/50 text-sm font-mono"
                >
                  Load SymPy runtime
                </button>
                {sympyStatus === 'error' && (
                  <div className="text-xs text-red-400">
                    Load failed. Check network / CSP. Falling back to the in-browser solver on the
                    left.
                  </div>
                )}
              </div>
            ) : sympyStatus === 'loading' ? (
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <Loader2 size={16} className="animate-spin text-nano-math" />
                Fetching Pyodide and SymPy…
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={runSymPy}
                  className="px-4 py-2 rounded-md bg-nano-math text-black font-semibold text-sm flex items-center gap-2"
                >
                  <Play size={14} /> Evaluate with SymPy
                </button>
                <div className="bg-nano-panel/60 border border-nano-border rounded-lg p-4 min-h-32">
                  {sympyLatex ? (
                    <>
                      <div className="text-xs font-mono text-slate-400 mb-2">LaTeX</div>
                      <BlockMath math={sympyLatex} />
                    </>
                  ) : null}
                  {sympyResult && (
                    <>
                      <div className="text-xs font-mono text-slate-400 mt-3 mb-1">Raw</div>
                      <pre className="text-sm font-mono text-slate-200 whitespace-pre-wrap">
                        {sympyResult}
                      </pre>
                    </>
                  )}
                  {!sympyResult && !sympyLatex && (
                    <div className="text-sm text-nano-muted">
                      Runtime ready. Press <InlineMath math="\text{Evaluate}" /> to compute.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-4">
          <div className="glass rounded-xl p-4 swarm-glow-math">
            <div className="text-xs font-mono text-slate-400 mb-3">CONSTRUCTIONS</div>
            <div className="space-y-2">
              {GEOMETRIES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGeometry(g.id)}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-md border text-sm transition-colors',
                    geometry === g.id
                      ? 'bg-nano-math/20 text-nano-math border-nano-math/50'
                      : 'bg-nano-panel/60 text-slate-200 border-nano-border hover:border-slate-600',
                  )}
                >
                  <div className="font-medium">{g.label}</div>
                  <div className="text-[11px] font-mono text-nano-muted">{g.meaning}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-xl p-2 swarm-glow-math">
            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-nano-border">
              <SacredGeometry kind={geometry} />
            </div>
            <div className="px-3 py-2 text-[11px] font-mono text-nano-muted">
              All constructions use exact Euclidean ratios · φ = {(1.61803398875).toFixed(11)}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 glass rounded-xl p-4 text-xs font-mono text-nano-muted">
        <span className="text-nano-math">stub:</span> Mathematica bridge is out-of-scope (proprietary).
        SymPy runs fully in-browser via Pyodide; topology primitives (simplicial complexes, Betti
        numbers) would live in <code className="text-slate-300"> services/topology</code>.
      </div>
    </div>
  )
}
