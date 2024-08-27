import mitt from 'mitt'
import type { ConfirmOptions, ConfirmResponse } from '~/ts/types/general.types'

export default defineNuxtPlugin(() => {
  const emitter = mitt<{
    confirm?: ConfirmOptions
    confirmResponse: ConfirmResponse
  }>()

  return {
    provide: {
      eventBus: emitter,
    },
  }
})
