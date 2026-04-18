declare module 'react-katex' {
  import type { CSSProperties, ReactNode } from 'react'

  export interface KatexProps {
    math: string
    block?: boolean
    errorColor?: string
    renderError?: (error: Error) => ReactNode
    settings?: Record<string, unknown>
    as?: string | React.ComponentType
    style?: CSSProperties
    className?: string
  }

  export const InlineMath: React.FC<KatexProps>
  export const BlockMath: React.FC<KatexProps>
}
