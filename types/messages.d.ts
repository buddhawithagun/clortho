declare global {
   type Messages = typeof import('../shared/messages').messages

   type MessagePaths<T> = {
      [K in keyof T & string]: T[K] extends string ? K : `${K}.${MessagePaths<T[K]>}`
   }[keyof T & string]

   type MessageKey = MessagePaths<Messages>

   type MessageVars = Record<string, string | number>
}

export {}
