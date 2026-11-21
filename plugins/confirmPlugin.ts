import type { ConfirmResponse, UseConfirm } from '~/ts/types/general.types'

export default defineNuxtPlugin(nuxtApp => {
  const { $eventBus } = useNuxtApp()

  // Only one confirm dialog is open at a time. A dialog closed without an answer
  // (e.g. Escape) never emits `confirmResponse`, so its promise would stay pending and
  // be resolved by the *next* dialog's answer, running a stale action. Settle it as
  // rejected when a new dialog opens, and always unsubscribe after the first answer.
  let pending: ((value: ConfirmResponse) => void) | null = null

  const confirmPlugin: UseConfirm = {
    confirm: options => {
      pending?.({ rejected: true } as ConfirmResponse)

      return new Promise(resolve => {
        const settle = (value: ConfirmResponse) => {
          $eventBus.off('confirmResponse', settle)
          if (pending === settle) pending = null
          resolve(value)
        }
        pending = settle
        $eventBus.on('confirmResponse', settle)
        $eventBus.emit('confirm', options)
      })
    },
  }

  nuxtApp.vueApp.provide(ConfirmSymbol, confirmPlugin)
})
