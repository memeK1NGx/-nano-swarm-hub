export interface SymPyRuntime {
  evaluate(expr: string): Promise<{ result: string; latex: string }>
}

interface PyodideLike {
  loadPackage(name: string | string[]): Promise<void>
  runPythonAsync(code: string): Promise<unknown>
  globals: {
    set(k: string, v: unknown): void
    get(k: string): unknown
  }
}

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideLike>
  }
}

const PYODIDE_VERSION = '0.26.4'
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`

let cachedRuntimePromise: Promise<SymPyRuntime> | null = null

async function injectScript(src: string): Promise<void> {
  if (document.querySelector(`script[src="${src}"]`)) return
  await new Promise<void>((resolve, reject) => {
    const el = document.createElement('script')
    el.src = src
    el.async = true
    el.onload = () => resolve()
    el.onerror = () => reject(new Error(`Failed to load ${src}`))
    document.head.appendChild(el)
  })
}

const PY_BOOTSTRAP = `
import sympy as sp
from sympy import Symbol, sympify, solve, diff, integrate, simplify, series, limit, Eq, latex
from sympy import nsimplify, fibonacci, factor, expand
from sympy import GoldenRatio

x, y, z, t, n = sp.symbols('x y z t n')

def _nano_eval(src: str):
    src = src.strip()
    local = {"x": x, "y": y, "z": z, "t": t, "n": n, "sp": sp,
             "solve": solve, "diff": diff, "integrate": integrate,
             "simplify": simplify, "series": series, "limit": limit,
             "Eq": Eq, "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
             "exp": sp.exp, "log": sp.log, "sqrt": sp.sqrt, "pi": sp.pi,
             "E": sp.E, "I": sp.I, "oo": sp.oo, "Rational": sp.Rational,
             "Matrix": sp.Matrix,
             "nsimplify": nsimplify, "fibonacci": fibonacci,
             "factor": factor, "expand": expand,
             "GoldenRatio": GoldenRatio, "phi": GoldenRatio}
    if "=" in src and "==" not in src and not src.startswith(("solve(", "Eq(", "diff(", "integrate(", "simplify(", "series(", "limit(")):
        lhs, rhs = src.split("=", 1)
        eq = Eq(eval(lhs, local), eval(rhs, local))
        sol = solve(eq)
        return {"result": str(sol), "latex": latex(sol)}
    value = eval(src, local)
    try:
        return {"result": str(value), "latex": latex(value)}
    except Exception:
        return {"result": str(value), "latex": ""}
`

export async function loadSymPy(): Promise<SymPyRuntime> {
  if (cachedRuntimePromise) return cachedRuntimePromise

  cachedRuntimePromise = (async () => {
    await injectScript(`${PYODIDE_URL}pyodide.js`)
    if (!window.loadPyodide) {
      throw new Error('pyodide bootstrap missing loadPyodide')
    }
    const pyodide = await window.loadPyodide({ indexURL: PYODIDE_URL })
    await pyodide.loadPackage(['sympy'])
    await pyodide.runPythonAsync(PY_BOOTSTRAP)

    return {
      async evaluate(expr: string) {
        pyodide.globals.set('nano_src', expr)
        const raw = await pyodide.runPythonAsync(`_nano_eval(nano_src)`)
        // raw is a PyProxy (dict). Convert to JS.
        const proxy = raw as { toJs?: (opts: { dict_converter: unknown }) => Map<string, string>; destroy?: () => void }
        let result = ''
        let latex = ''
        if (proxy && typeof proxy.toJs === 'function') {
          const map = proxy.toJs({ dict_converter: Object.fromEntries })
          const obj = map as unknown as { result?: string; latex?: string }
          result = obj.result ?? ''
          latex = obj.latex ?? ''
          proxy.destroy?.()
        } else if (raw && typeof raw === 'object') {
          const obj = raw as { result?: string; latex?: string }
          result = obj.result ?? String(raw)
          latex = obj.latex ?? ''
        } else {
          result = String(raw)
        }
        return { result, latex }
      },
    }
  })()

  try {
    return await cachedRuntimePromise
  } catch (e) {
    cachedRuntimePromise = null
    throw e
  }
}
