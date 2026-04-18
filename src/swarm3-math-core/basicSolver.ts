export interface BasicResult {
  explanation: string
  result?: string
  latex?: string
}

function parseNum(s: string): number | null {
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/**
 * Tiny in-browser solver: handles quadratics of form ax^2 + bx + c = 0,
 * linear equations ax + b = 0, and numeric arithmetic.
 * For anything symbolic, the panel delegates to SymPy (Pyodide).
 */
export function basicSolve(raw: string): BasicResult {
  const expr = raw.trim()
  if (!expr) return { explanation: 'Empty expression.' }

  // Detect quadratic via monic / general form
  const quad = parseQuadratic(expr)
  if (quad) {
    const { a, b, c } = quad
    const disc = b * b - 4 * a * c
    const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(6))
    if (disc > 0) {
      const r1 = (-b + Math.sqrt(disc)) / (2 * a)
      const r2 = (-b - Math.sqrt(disc)) / (2 * a)
      return {
        explanation: `Quadratic with a=${a}, b=${b}, c=${c}. Discriminant = ${fmt(disc)}. Two real roots.`,
        latex: `x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} = ${fmt(r1)},\\ ${fmt(r2)}`,
      }
    }
    if (disc === 0) {
      const r = -b / (2 * a)
      return {
        explanation: `Quadratic with a=${a}, b=${b}, c=${c}. Discriminant = 0. Repeated real root.`,
        latex: `x = -\\frac{b}{2a} = ${fmt(r)}`,
      }
    }
    const re = -b / (2 * a)
    const im = Math.sqrt(-disc) / (2 * a)
    return {
      explanation: `Quadratic with a=${a}, b=${b}, c=${c}. Discriminant < 0. Complex conjugate roots.`,
      latex: `x_{1,2} = ${fmt(re)} \\pm ${fmt(im)}i`,
    }
  }

  const lin = parseLinear(expr)
  if (lin) {
    const { a, b } = lin
    if (a === 0) {
      return b === 0
        ? { explanation: 'Trivially true (0 = 0).' }
        : { explanation: 'No solution (contradiction).' }
    }
    const x = -b / a
    return {
      explanation: `Linear equation ${a}x + ${b} = 0.`,
      latex: `x = ${Number.isInteger(x) ? x : x.toFixed(6)}`,
    }
  }

  // Try pure numeric expression
  if (/^[\s\d+\-*/().e^]+$/.test(expr.replace(/\^/g, '**'))) {
    try {
      const norm = expr.replace(/\^/g, '**')
      const value = Function(`"use strict"; return (${norm})`)() as unknown
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { explanation: 'Numeric evaluation.', result: String(value) }
      }
    } catch {
      /* fall through */
    }
  }

  return {
    explanation:
      'This expression is symbolic — load the SymPy runtime on the right for full symbolic support.',
  }
}

function parseQuadratic(raw: string): { a: number; b: number; c: number } | null {
  const [lhs, rhs = '0'] = raw.split('=').map((s) => s.trim())
  if (rhs !== '0') return null
  // normalize: replace ** with ^, remove spaces
  const s = lhs.replace(/\*\*/g, '^').replace(/\s+/g, '')
  // match ax^2, bx, c
  const re = /([+-]?\d*\.?\d*)x\^2|([+-]?\d*\.?\d*)x(?!\^)|([+-]?\d*\.?\d+)(?![x^\d])/g
  let a = 0
  let b = 0
  let c = 0
  let matched = false
  let m: RegExpExecArray | null
  while ((m = re.exec(s)) !== null) {
    matched = true
    if (m[1] !== undefined) {
      a += normalizeCoef(m[1])
    } else if (m[2] !== undefined) {
      b += normalizeCoef(m[2])
    } else if (m[3] !== undefined) {
      const n = parseNum(m[3])
      if (n !== null) c += n
    }
  }
  if (!matched || a === 0) return null
  return { a, b, c }
}

function parseLinear(raw: string): { a: number; b: number } | null {
  const [lhs, rhs = '0'] = raw.split('=').map((s) => s.trim())
  if (!/x/.test(lhs)) return null
  if (/x/.test(rhs) && rhs !== '0') return null
  const s = lhs.replace(/\s+/g, '')
  if (/x\^/.test(s)) return null
  const rhsNum = parseNum(rhs)
  if (rhsNum === null) return null
  const re = /([+-]?\d*\.?\d*)x(?!\^)|([+-]?\d*\.?\d+)(?![x\d])/g
  let a = 0
  let b = 0
  let matched = false
  let m: RegExpExecArray | null
  while ((m = re.exec(s)) !== null) {
    matched = true
    if (m[1] !== undefined) a += normalizeCoef(m[1])
    else if (m[2] !== undefined) {
      const n = parseNum(m[2])
      if (n !== null) b += n
    }
  }
  if (!matched) return null
  return { a, b: b - rhsNum }
}

function normalizeCoef(raw: string): number {
  if (raw === '' || raw === '+') return 1
  if (raw === '-') return -1
  const n = Number(raw)
  return Number.isFinite(n) ? n : 0
}
