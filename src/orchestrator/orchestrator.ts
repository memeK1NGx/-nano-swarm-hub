import {
  parsePrompt,
  generateReactForm,
  generateJsonSchema,
  generateSqlSchema,
  generateGoStruct,
  type FieldSpec,
} from '../swarm2-builder/builder'
import { diagnoseCode, applyAutoFixes, type Diagnostic } from '../swarm1-healer/healer'
import { callLlm, type LlmCallResult } from './llmClient'
import type { LlmSettings } from './settings'

export interface BuilderOutput {
  fields: FieldSpec[]
  form: string
  schema: string
  sql: string
  go: string
}

export interface MathOutput {
  detected: boolean
  hint: string
  expression: string | null
  numbers: number[]
}

export interface UIOutput {
  mood: 'minimal' | 'playful' | 'technical' | 'dark' | 'warm'
  palette: { name: string; swatches: string[] }
  layout: string
  typography: string
}

export interface HealerOutput {
  diagnostics: Diagnostic[]
  fixed: string
  appliedFixes: number
}

export interface OrchestratorResult {
  prompt: string
  routedTo: {
    builder: boolean
    math: boolean
    ui: boolean
    healer: boolean
  }
  builder: BuilderOutput
  math: MathOutput
  ui: UIOutput
  healer: HealerOutput
  llm: LlmCallResult | { error: string } | null
  totalMs: number
}

const MATH_KEYWORDS =
  /\b(solve|integrate|integral|derivative|differentiate|limit|simplify|factor|expand|matrix|eigen|equation|series|fibonacci|golden|phi|\u03c6|calculate|compute)\b/i

const UI_KEYWORDS =
  /\b(dashboard|form|landing|hero|nav|button|layout|palette|theme|dark|light|card|grid)\b/i

function detectMath(prompt: string): MathOutput {
  const numbers = Array.from(prompt.matchAll(/-?\d+(?:\.\d+)?/g)).map((m) => Number(m[0]))
  const hasMathSymbols = /[=+\-*/^](?!\s*>)/.test(prompt)
  const hasKeyword = MATH_KEYWORDS.test(prompt)
  const detected = hasKeyword || (hasMathSymbols && numbers.length > 0)
  if (!detected) {
    return {
      detected: false,
      hint: 'no math sub-problem detected in prompt',
      expression: null,
      numbers,
    }
  }
  let expression: string | null = null
  const eqMatch = prompt.match(/([A-Za-z0-9_\s()+\-*/^.]+=\s*[A-Za-z0-9_\s()+\-*/^.]+)/)
  if (eqMatch) expression = eqMatch[1].trim()
  else if (/integrate/i.test(prompt)) expression = 'integrate(sin(x), x)'
  else if (/derivative|differentiate/i.test(prompt)) expression = 'diff(sin(x)*x**2, x)'
  else if (/fibonacci/i.test(prompt)) expression = 'fibonacci(10)'
  else if (/golden|phi|\u03c6/.test(prompt)) expression = 'simplify(360/GoldenRatio**2)'
  else if (numbers.length >= 2) expression = `simplify(${numbers.slice(0, 5).join(' + ')})`

  return {
    detected: true,
    hint: hasKeyword ? 'keyword-match' : 'numeric+operator heuristic',
    expression,
    numbers,
  }
}

function pickMood(prompt: string): UIOutput['mood'] {
  const p = prompt.toLowerCase()
  if (/dark|night|midnight|noir|hacker|terminal/.test(p)) return 'dark'
  if (/warm|sunset|solar|autumn|cozy/.test(p)) return 'warm'
  if (/fun|playful|kid|game|bright|vibrant/.test(p)) return 'playful'
  if (/admin|dashboard|analytics|enterprise|data/.test(p)) return 'technical'
  return 'minimal'
}

const MOOD_PALETTES: Record<UIOutput['mood'], { name: string; swatches: string[] }> = {
  minimal: { name: 'Paper', swatches: ['#f8fafc', '#1e293b', '#0ea5e9', '#64748b', '#e2e8f0'] },
  playful: { name: 'Confetti', swatches: ['#ff3d7f', '#ffd43d', '#3dd9ff', '#9d4dff', '#6de86d'] },
  technical: { name: 'Flight deck', swatches: ['#05060a', '#00f5d4', '#8a5cff', '#39ff88', '#6b7390'] },
  dark: { name: 'Midnight', swatches: ['#05060a', '#0b0e17', '#00d4ff', '#8a5cff', '#f8fafc'] },
  warm: { name: 'Solar flare', swatches: ['#1a0f0a', '#ffb347', '#ff6b35', '#f7c5a0', '#4a2e1f'] },
}

function detectUI(prompt: string, fieldCount: number): UIOutput {
  const mood = pickMood(prompt)
  const layout =
    fieldCount >= 6
      ? 'two-column form with sticky submit'
      : fieldCount >= 2
        ? 'single-column form, max-w-md, generous spacing'
        : /dashboard|admin/i.test(prompt)
          ? 'sidebar + grid of metric cards'
          : UI_KEYWORDS.test(prompt)
            ? 'centered hero with primary CTA'
            : 'single responsive panel'
  const typography =
    mood === 'playful'
      ? 'Display serif headline · sans body'
      : mood === 'technical' || mood === 'dark'
        ? 'JetBrains Mono accents · Inter body'
        : 'Inter throughout, 16 / 20 / 28 scale'
  return { mood, palette: MOOD_PALETTES[mood], layout, typography }
}

export function runLocalOrchestration(prompt: string): Omit<OrchestratorResult, 'llm' | 'totalMs'> {
  const started = performance.now()
  const fields = parsePrompt(prompt)
  const builder: BuilderOutput = {
    fields,
    form: fields.length ? generateReactForm(fields) : '// (no fields detected in prompt)',
    schema: fields.length ? generateJsonSchema(fields) : '{ "note": "no fields detected" }',
    sql: fields.length ? generateSqlSchema(fields) : '-- no fields detected',
    go: fields.length ? generateGoStruct(fields) : '// no fields detected',
  }
  const math = detectMath(prompt)
  const ui = detectUI(prompt, fields.length)

  // Healer lints the generated React form.
  const diagnostics = diagnoseCode(builder.form)
  const { fixed, applied } = applyAutoFixes(builder.form)
  const healer: HealerOutput = {
    diagnostics,
    fixed,
    appliedFixes: applied,
  }

  void started
  return {
    prompt,
    routedTo: {
      builder: fields.length > 0,
      math: math.detected,
      ui: true,
      healer: true,
    },
    builder,
    math,
    ui,
    healer,
  }
}

export async function runOrchestration(
  prompt: string,
  llm: LlmSettings,
  signal?: AbortSignal,
): Promise<OrchestratorResult> {
  const started = performance.now()
  const local = runLocalOrchestration(prompt)

  let llmResult: OrchestratorResult['llm'] = null
  if (llm.enabled) {
    try {
      const system =
        'You coordinate a four-agent swarm (Builder, Math Core, UI/UX, Healer). ' +
        'The user types a build request. Output a concise JSON object with keys: ' +
        '"plan" (ordered 3-5 step array of strings), "architecture" (one paragraph), ' +
        '"risks" (bullet list of 2-4 risks). Do not wrap in markdown fences.'
      const res = await callLlm(llm, system, prompt, signal)
      llmResult = res
    } catch (e) {
      llmResult = { error: (e as Error).message }
    }
  }

  return {
    ...local,
    llm: llmResult,
    totalMs: Math.round(performance.now() - started),
  }
}
