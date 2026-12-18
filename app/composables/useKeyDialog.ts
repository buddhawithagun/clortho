/** Per-key popover dialog: one open at a time per `stateKey`, `close()` returns focus to the `ref="trigger"` button. */
export const useKeyDialog = (stateKey: string, kid: () => string) => {
   const
      openKid = useState<string | null>(stateKey, () => null),
      open = computed({ get: () => openKid.value === kid(), set: v => openKid.value = v ? kid() : null }),
      triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),

      close = () => (open.value = false, triggerEl.value?.focus())

   return { open, close }
}
