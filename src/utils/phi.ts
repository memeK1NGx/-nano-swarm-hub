export const PHI = 1.618033988749895
export const INV_PHI = 1 / PHI
export const GOLDEN_ANGLE_DEG = 360 / (PHI * PHI)
export const GOLDEN_ANGLE_RAD = (GOLDEN_ANGLE_DEG * Math.PI) / 180

export function phiPow(n: number): number {
  return Math.pow(PHI, n)
}

export function invPhiPow(n: number): number {
  return Math.pow(INV_PHI, n)
}

export function fib(n: number): number {
  if (n < 2) return n
  let a = 0
  let b = 1
  for (let i = 2; i <= n; i++) {
    const c = a + b
    a = b
    b = c
  }
  return b
}

export function binet(n: number): number {
  const psi = 1 - PHI
  return (Math.pow(PHI, n) - Math.pow(psi, n)) / Math.sqrt(5)
}

export function goldenHue(i: number, base = 160): string {
  const hue = (base + i * GOLDEN_ANGLE_DEG) % 360
  return `hsl(${hue.toFixed(2)}, 72%, 60%)`
}

export function goldenPalette(n: number, baseHue = 160): string[] {
  return Array.from({ length: n }, (_, i) => goldenHue(i, baseHue))
}

export function harmonyScore(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 0
  const ratio = Math.max(width, height) / Math.min(width, height)
  const delta = Math.abs(ratio - PHI) / PHI
  return Math.max(0, 1 - delta)
}

export function fibonacciWord(steps: number): string {
  let s0 = '1'
  let s1 = '0'
  for (let i = 0; i < steps; i++) {
    const next = s1 + s0
    s0 = s1
    s1 = next
  }
  return s1
}
