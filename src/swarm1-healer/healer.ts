export type Severity = 'error' | 'warning' | 'info'

export interface Diagnostic {
  line: number
  severity: Severity
  rule: string
  message: string
  suggestion?: string
}

interface Rule {
  id: string
  severity: Severity
  regex: RegExp
  message: string
  suggest?: string
  fix?: (line: string) => string
}

const RULES: Rule[] = [
  {
    id: 'no-var',
    severity: 'warning',
    regex: /\bvar\s+/,
    message: 'Prefer `let` or `const` over `var`.',
    suggest: 'replace `var` with `const` when the binding is not reassigned',
    fix: (line) => line.replace(/\bvar\s+/, 'const '),
  },
  {
    id: 'assignment-in-condition',
    severity: 'error',
    regex: /\bif\s*\([^)]*[^=!<>]=[^=][^)]*\)/,
    message: 'Assignment inside `if` condition. Likely meant equality.',
    suggest: 'use `===` for comparison',
    fix: (line) =>
      line.replace(/(\bif\s*\([^)]*[^=!<>])=([^=])/, '$1===$2'),
  },
  {
    id: 'triple-equals-typo',
    severity: 'error',
    regex: /[^=!<>]==[^=]/,
    message: 'Use strict equality `===` instead of `==`.',
    suggest: 'replace `==` with `===`',
    fix: (line) => line.replace(/([^=!<>])==([^=])/g, '$1===$2'),
  },
  {
    id: 'assign-typo',
    severity: 'error',
    regex: /\blet\s+\w+\s+==/,
    message: 'Use `=` for assignment, not `==`.',
    suggest: 'replace `==` with `=`',
    fix: (line) => line.replace(/(\blet\s+\w+\s+)==/, '$1='),
  },
  {
    id: 'double-space',
    severity: 'info',
    regex: /[^"'\s]\s{2,}[^"'\s]/,
    message: 'Double space inside expression.',
    fix: (line) => line.replace(/([^"'\s])\s{2,}([^"'\s])/g, '$1 $2'),
  },
  {
    id: 'missing-semi',
    severity: 'warning',
    regex: /^\s*(return|let|const)\s+[^;{]*[^\s;{}]\s*$/,
    message: 'Statement may be missing trailing semicolon.',
    fix: (line) => line.replace(/([^\s;{}])\s*$/, '$1;'),
  },
  {
    id: 'no-eval',
    severity: 'error',
    regex: /\beval\s*\(/,
    message: 'Use of `eval()` is unsafe.',
    suggest: 'remove eval or replace with a safe parser',
  },
  {
    id: 'nested-import',
    severity: 'error',
    regex: /^\s{2,}import\s+/,
    message: '`import` must appear at the top level.',
    suggest: 'hoist the import to the top of the file',
  },
  {
    id: 'todo-comment',
    severity: 'info',
    regex: /\/\/\s*TODO/i,
    message: 'TODO comment detected.',
  },
]

export function diagnoseCode(code: string): Diagnostic[] {
  const out: Diagnostic[] = []
  const lines = code.split('\n')
  lines.forEach((line, idx) => {
    RULES.forEach((r) => {
      if (r.regex.test(line)) {
        out.push({
          line: idx + 1,
          severity: r.severity,
          rule: r.id,
          message: r.message,
          suggestion: r.suggest,
        })
      }
    })
  })
  return out
}

export function applyAutoFixes(code: string): { fixed: string; applied: number } {
  const lines = code.split('\n')
  let applied = 0
  const fixed = lines.map((line) => {
    let current = line
    RULES.forEach((r) => {
      if (r.fix && r.regex.test(current)) {
        const after = r.fix(current)
        if (after !== current) {
          applied += 1
          current = after
        }
      }
    })
    return current
  })
  return { fixed: fixed.join('\n'), applied }
}
