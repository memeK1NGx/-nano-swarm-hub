import type { LlmSettings } from './settings'

export interface LlmCallResult {
  content: string
  latencyMs: number
  model: string
}

/**
 * Calls an OpenAI-compatible chat-completions endpoint.
 * Works with OpenAI, Anthropic-proxied, Ollama (`http://localhost:11434/v1/chat/completions`),
 * vLLM, LM Studio, together.ai — anything that speaks the same schema.
 */
export async function callLlm(
  settings: LlmSettings,
  system: string,
  user: string,
  signal?: AbortSignal,
): Promise<LlmCallResult> {
  if (!settings.enabled) throw new Error('LLM mode is disabled')
  if (!settings.endpoint) throw new Error('No endpoint configured')

  const started = performance.now()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (settings.apiKey) {
    headers.Authorization = `Bearer ${settings.apiKey}`
  }

  const body = {
    model: settings.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.2,
    stream: false,
  }

  const res = await fetch(settings.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`LLM error ${res.status}: ${text.slice(0, 200) || res.statusText}`)
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    model?: string
  }

  const content = json.choices?.[0]?.message?.content ?? ''
  return {
    content,
    latencyMs: Math.round(performance.now() - started),
    model: json.model ?? settings.model,
  }
}
