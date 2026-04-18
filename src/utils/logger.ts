export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: string
  level: LogLevel
  swarm: string
  message: string
}

type Listener = (entry: LogEntry) => void

class Logger {
  private listeners = new Set<Listener>()
  private buffer: LogEntry[] = []
  private max = 500

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getBuffer(): LogEntry[] {
    return [...this.buffer]
  }

  log(swarm: string, level: LogLevel, message: string): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      swarm,
      message,
    }
    this.buffer.push(entry)
    if (this.buffer.length > this.max) this.buffer.shift()
    this.listeners.forEach((l) => l(entry))
  }

  info(swarm: string, msg: string) {
    this.log(swarm, 'info', msg)
  }
  warn(swarm: string, msg: string) {
    this.log(swarm, 'warn', msg)
  }
  error(swarm: string, msg: string) {
    this.log(swarm, 'error', msg)
  }
  debug(swarm: string, msg: string) {
    this.log(swarm, 'debug', msg)
  }
}

export const logger = new Logger()
