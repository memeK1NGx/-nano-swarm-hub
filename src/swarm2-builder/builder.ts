export type FieldType =
  | 'string'
  | 'text'
  | 'integer'
  | 'number'
  | 'boolean'
  | 'date'
  | 'email'
  | 'password'
  | 'enum'
  | 'array'

export interface FieldSpec {
  name: string
  label: string
  type: FieldType
  required: boolean
  enum?: string[]
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'with',
  'and',
  'or',
  'for',
  'form',
  'create',
  'build',
  'design',
  'list',
  'of',
  'entry',
  'object',
  'schema',
  'to',
  'that',
  'has',
  'having',
  'which',
  'contains',
])

function toSnake(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

function toLabel(s: string): string {
  return s
    .split('_')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}

function inferType(name: string): FieldType {
  const n = name.toLowerCase()
  if (/email/.test(n)) return 'email'
  if (/password|secret|token/.test(n)) return 'password'
  if (/birth|date|dob|created|updated|expires/.test(n)) return 'date'
  if (/age|count|qty|quantity|stock|year/.test(n)) return 'integer'
  if (/price|amount|total|weight|height|ratio/.test(n)) return 'number'
  if (/is_|has_|in_stock|active|enabled|verified/.test(n)) return 'boolean'
  if (/tags|items|attachments|list/.test(n)) return 'array'
  if (/description|notes|bio|content|body/.test(n)) return 'text'
  return 'string'
}

export function parsePrompt(prompt: string): FieldSpec[] {
  if (!prompt.trim()) return []
  const fields = new Map<string, FieldSpec>()

  // Extract explicit "name (a/b/c)" enums first.
  const enumRe = /([a-zA-Z_][\w ]*)\s*\(([^)]+)\)/g
  let m: RegExpExecArray | null
  const enumTokens = new Set<string>()
  while ((m = enumRe.exec(prompt)) !== null) {
    const raw = m[1].trim().split(/[,;]/).pop() ?? m[1]
    const name = toSnake(raw)
    const options = m[2]
      .split(/[/|,]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!name || options.length < 2) continue
    fields.set(name, {
      name,
      label: toLabel(name),
      type: 'enum',
      required: true,
      enum: options,
    })
    enumTokens.add(name)
  }

  const cleaned = prompt.replace(enumRe, '$1')
  // Split the rest on commas / "and" / semicolons.
  const tokens = cleaned
    .split(/[,.;]| and | with |\n/i)
    .map((t) => t.trim())
    .filter(Boolean)

  for (const t of tokens) {
    // collect candidate field names: snake-cased words or short noun-phrases
    const parts = t.split(/\s+/).filter((w) => !STOP_WORDS.has(w.toLowerCase()))
    if (parts.length === 0) continue

    // Try each window of up-to-3 words as a candidate name, but prefer trailing nouns
    for (let len = Math.min(3, parts.length); len >= 1; len--) {
      const cand = parts.slice(parts.length - len).join('_')
      const name = toSnake(cand)
      if (!name || name.length > 40) continue
      if (/^\d+$/.test(name)) continue
      if (STOP_WORDS.has(name)) continue
      if (fields.has(name)) {
        break
      }
      if (enumTokens.has(name)) break
      fields.set(name, {
        name,
        label: toLabel(name),
        type: inferType(name),
        required: !/optional|maybe/.test(t.toLowerCase()),
      })
      break
    }
  }

  // Filter: drop single-letter or clearly-verb fields
  return [...fields.values()].filter((f) => f.name.length >= 2 && !/^(is|a|an|the)$/.test(f.name))
}

export function generateJsonSchema(fields: FieldSpec[]): string {
  const props: Record<string, unknown> = {}
  const required: string[] = []
  fields.forEach((f) => {
    const base: Record<string, unknown> = {}
    if (f.type === 'enum') {
      base.type = 'string'
      base.enum = f.enum
    } else if (f.type === 'boolean') {
      base.type = 'boolean'
    } else if (f.type === 'integer') {
      base.type = 'integer'
    } else if (f.type === 'number') {
      base.type = 'number'
    } else if (f.type === 'array') {
      base.type = 'array'
      base.items = { type: 'string' }
    } else if (f.type === 'date') {
      base.type = 'string'
      base.format = 'date'
    } else if (f.type === 'email') {
      base.type = 'string'
      base.format = 'email'
    } else {
      base.type = 'string'
    }
    props[f.name] = base
    if (f.required) required.push(f.name)
  })
  return JSON.stringify(
    {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'GeneratedSchema',
      type: 'object',
      properties: props,
      required,
    },
    null,
    2,
  )
}

export function generateReactForm(fields: FieldSpec[]): string {
  const inputs = fields
    .map((f) => {
      if (f.type === 'boolean') {
        return `      <label className="flex items-center gap-2">
        <input type="checkbox" {...register(${JSON.stringify(f.name)})} />
        <span>${f.label}</span>
      </label>`
      }
      if (f.type === 'enum') {
        const opts = (f.enum ?? [])
          .map((o) => `          <option value=${JSON.stringify(o)}>${o}</option>`)
          .join('\n')
        return `      <label className="block">
        <span>${f.label}${f.required ? ' *' : ''}</span>
        <select {...register(${JSON.stringify(f.name)}${f.required ? ', { required: true }' : ''})}>
          <option value="">—</option>
${opts}
        </select>
      </label>`
      }
      const inputType =
        f.type === 'date'
          ? 'date'
          : f.type === 'email'
            ? 'email'
            : f.type === 'password'
              ? 'password'
              : f.type === 'number' || f.type === 'integer'
                ? 'number'
                : 'text'
      return `      <label className="block">
        <span>${f.label}${f.required ? ' *' : ''}</span>
        <input type="${inputType}" {...register(${JSON.stringify(f.name)}${f.required ? ', { required: true }' : ''})} />
      </label>`
    })
    .join('\n')
  return `import { useForm } from 'react-hook-form'

export function GeneratedForm() {
  const { register, handleSubmit } = useForm()
  const onSubmit = (data: Record<string, unknown>) => {
    console.log('submit', data)
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
${inputs}
      <button type="submit">Submit</button>
    </form>
  )
}
`
}

export function generateSqlSchema(fields: FieldSpec[]): string {
  const cols = fields
    .map((f) => {
      const type =
        f.type === 'integer'
          ? 'INTEGER'
          : f.type === 'number'
            ? 'NUMERIC'
            : f.type === 'boolean'
              ? 'BOOLEAN'
              : f.type === 'date'
                ? 'DATE'
                : f.type === 'array'
                  ? 'TEXT[]'
                  : 'TEXT'
      return `  ${f.name} ${type}${f.required ? ' NOT NULL' : ''}`
    })
    .join(',\n')
  return `CREATE TABLE generated (
  id BIGSERIAL PRIMARY KEY,
${cols},
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`
}

export function generateGoStruct(fields: FieldSpec[]): string {
  const lines = fields
    .map((f) => {
      const goType =
        f.type === 'integer'
          ? 'int64'
          : f.type === 'number'
            ? 'float64'
            : f.type === 'boolean'
              ? 'bool'
              : f.type === 'date'
                ? 'time.Time'
                : f.type === 'array'
                  ? '[]string'
                  : 'string'
      const name = f.name
        .split('_')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join('')
      return `\t${name} ${goType} \`json:"${f.name}"\``
    })
    .join('\n')
  return `package generated

import "time"

type Generated struct {
${lines}
\tCreatedAt time.Time \`json:"created_at"\`
}
`
}
