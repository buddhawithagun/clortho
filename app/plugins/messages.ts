import { messages } from '~~/shared/messages'

export default defineNuxtPlugin(async () => {
   const state = useState<Messages>('messages')
   state.value ??= await $fetch<Messages>('/api/messages').catch(() => messages)
})
