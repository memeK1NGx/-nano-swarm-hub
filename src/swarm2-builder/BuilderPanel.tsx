import { useMemo, useState } from 'react'
import { Hammer, Copy, Download } from 'lucide-react'
import { PanelHeader } from '../components/PanelHeader'
import {
  parsePrompt,
  generateJsonSchema,
  generateReactForm,
  generateSqlSchema,
  generateGoStruct,
  type FieldSpec,
} from './builder'
import { logger } from '../utils/logger'
import { cn } from '../utils/cn'

type Target = 'schema' | 'react' | 'sql' | 'go'

const SAMPLES = [
  'A user registration form with name, email, password, and date of birth.',
  'A product listing with title, description, price, currency, in_stock, and tags.',
  'A support ticket with subject, priority (low/medium/high/urgent), description, and attachments.',
]

export function BuilderPanel() {
  const [prompt, setPrompt] = useState(SAMPLES[0])
  const [target, setTarget] = useState<Target>('react')
  const fields = useMemo<FieldSpec[]>(() => parsePrompt(prompt), [prompt])

  const output = useMemo(() => {
    switch (target) {
      case 'schema':
        return generateJsonSchema(fields)
      case 'react':
        return generateReactForm(fields)
      case 'sql':
        return generateSqlSchema(fields)
      case 'go':
        return generateGoStruct(fields)
    }
  }, [fields, target])

  const copy = async () => {
    await navigator.clipboard.writeText(output)
    logger.info('builder', `Copied ${target} output (${output.length} chars)`)
  }

  const download = () => {
    const ext = target === 'react' ? 'tsx' : target === 'go' ? 'go' : target === 'sql' ? 'sql' : 'json'
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `generated.${ext}`
    a.click()
    URL.revokeObjectURL(url)
    logger.info('builder', `Downloaded generated.${ext}`)
  }

  return (
    <div>
      <PanelHeader
        icon={Hammer}
        title="Builder · Form & Schema Generator"
        subtitle="Go + Zig · prompt → production-ready code"
        accent="builder"
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.3fr] gap-4">
        <div className="glass rounded-xl p-4 swarm-glow-builder">
          <label className="block text-xs font-mono text-slate-400 mb-2">PROMPT</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 bg-black/60 text-slate-200 font-mono text-sm p-3 rounded-lg border border-nano-border focus:outline-none focus:border-nano-builder/60 resize-none"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => setPrompt(s)}
                className="text-[11px] font-mono px-2 py-1 rounded border border-nano-border text-nano-muted hover:text-nano-builder hover:border-nano-builder/50"
              >
                sample {i + 1}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <div className="text-xs font-mono text-slate-400 mb-2">PARSED FIELDS</div>
            <div className="space-y-1">
              {fields.length === 0 ? (
                <div className="text-sm text-nano-muted">No fields parsed. Try a sample.</div>
              ) : (
                fields.map((f) => (
                  <div
                    key={f.name}
                    className="flex items-center justify-between bg-nano-panel/60 border border-nano-border rounded px-3 py-1.5 text-sm"
                  >
                    <span className="font-mono text-slate-200">{f.name}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-nano-builder">{f.type}</span>
                      {f.required && (
                        <span className="text-[10px] font-mono text-red-400">required</span>
                      )}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-4 swarm-glow-builder flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-1">
              {(['react', 'schema', 'sql', 'go'] as Target[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTarget(t)}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-mono border',
                    target === t
                      ? 'bg-nano-builder/20 text-nano-builder border-nano-builder/50'
                      : 'text-nano-muted border-nano-border hover:border-slate-600',
                  )}
                >
                  {t === 'react'
                    ? 'React form'
                    : t === 'schema'
                      ? 'JSON Schema'
                      : t === 'sql'
                        ? 'SQL'
                        : 'Go struct'}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={copy}
                className="px-2.5 py-1.5 rounded text-xs font-mono border border-nano-border text-nano-muted hover:text-nano-builder hover:border-nano-builder/50 flex items-center gap-1"
              >
                <Copy size={12} /> copy
              </button>
              <button
                onClick={download}
                className="px-2.5 py-1.5 rounded text-xs font-mono border border-nano-border text-nano-muted hover:text-nano-builder hover:border-nano-builder/50 flex items-center gap-1"
              >
                <Download size={12} /> save
              </button>
            </div>
          </div>
          <pre className="flex-1 bg-black/70 border border-nano-border rounded-lg p-4 text-[12px] font-mono text-slate-200 overflow-auto whitespace-pre">
            {output}
          </pre>
        </div>
      </div>

      {fields.length > 0 && (
        <div className="mt-4 glass rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400 mb-3">LIVE FORM PREVIEW</div>
          <FormPreview fields={fields} />
        </div>
      )}

      <div className="mt-4 glass rounded-xl p-4 text-xs font-mono text-nano-muted">
        <span className="text-nano-builder">stub:</span> The Go+Zig concurrent code-gen service
        (field extraction, template engine, and plan-cache) lives in
        <code className="text-slate-300"> services/builder</code>. In-browser we run a deterministic
        heuristic parser so the flow is fully functional offline.
      </div>
    </div>
  )
}

function FormPreview({ fields }: { fields: FieldSpec[] }) {
  const [values, setValues] = useState<Record<string, string | boolean>>({})

  const set = (k: string, v: string | boolean) => setValues((prev) => ({ ...prev, [k]: v }))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        logger.info('builder', `Form submitted: ${JSON.stringify(values)}`)
      }}
      className="grid grid-cols-1 md:grid-cols-2 gap-3"
    >
      {fields.map((f) => (
        <label key={f.name} className="flex flex-col gap-1 text-sm">
          <span className="text-slate-300">
            {f.label}
            {f.required && <span className="text-red-400 ml-1">*</span>}
          </span>
          {f.type === 'boolean' ? (
            <input
              type="checkbox"
              checked={Boolean(values[f.name])}
              onChange={(e) => set(f.name, e.target.checked)}
              className="w-4 h-4 accent-nano-builder"
            />
          ) : f.enum ? (
            <select
              value={String(values[f.name] ?? '')}
              onChange={(e) => set(f.name, e.target.value)}
              className="bg-black/60 border border-nano-border rounded px-2 py-1.5 text-slate-200"
            >
              <option value="">—</option>
              {f.enum.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          ) : f.type === 'date' ? (
            <input
              type="date"
              value={String(values[f.name] ?? '')}
              onChange={(e) => set(f.name, e.target.value)}
              className="bg-black/60 border border-nano-border rounded px-2 py-1.5 text-slate-200"
            />
          ) : f.type === 'number' || f.type === 'integer' ? (
            <input
              type="number"
              value={String(values[f.name] ?? '')}
              onChange={(e) => set(f.name, e.target.value)}
              className="bg-black/60 border border-nano-border rounded px-2 py-1.5 text-slate-200"
            />
          ) : (
            <input
              type={f.name.includes('password') ? 'password' : f.name.includes('email') ? 'email' : 'text'}
              value={String(values[f.name] ?? '')}
              onChange={(e) => set(f.name, e.target.value)}
              className="bg-black/60 border border-nano-border rounded px-2 py-1.5 text-slate-200"
            />
          )}
        </label>
      ))}
      <div className="md:col-span-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-nano-builder text-black font-semibold text-sm hover:bg-nano-builder/90"
        >
          Submit
        </button>
      </div>
    </form>
  )
}
