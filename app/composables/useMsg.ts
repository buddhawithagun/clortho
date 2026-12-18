/** Message lookup: `t(key, vars)` resolves a dotted key in the merged messages and fills `{name}` placeholders. */
export const useMsg = () => {
   const state = useState<Messages>('messages')
   return { t: (key: MessageKey, vars?: MessageVars) => interpolate(lookup(state.value, key) ?? key, vars) }
}
