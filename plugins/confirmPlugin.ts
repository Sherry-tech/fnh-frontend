import type { UseConfirm } from '~/ts/types/general.types'

export default defineNuxtPlugin(nuxtApp => {
  const { $eventBus } = useNuxtApp()

  const confirmPlugin: UseConfirm = {
    confirm: options => {
      $eventBus.emit('confirm', options)
      return new Promise(accept => {
        $eventBus.on('confirmResponse', value => {
          accept(value)
        })
      })
    },
  }

  nuxtApp.vueApp.provide(ConfirmSymbol, confirmPlugin)
})
