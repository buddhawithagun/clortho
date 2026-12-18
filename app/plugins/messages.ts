export default defineNuxtPlugin(() => {
   const state = useState<Messages>('messages')
   import.meta.server && (state.value = useRequestEvent()!.context.messages!)
})
