declare global {
   type LogLevel = 'debug' | 'info' | 'warn' | 'error'
   type LogEntry = { ts: string, level: LogLevel, msg: string, [field: string]: unknown }
}

declare module 'nitropack/types' {
   interface NitroRuntimeHooks {
      'clortho:log': (entry: LogEntry) => void | Promise<void>
   }
}

export {}
