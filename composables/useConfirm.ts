import type { UseConfirm } from '~/ts/types/general.types'

export const ConfirmSymbol = Symbol() as InjectionKey<UseConfirm>

export function useConfirm(): UseConfirm {
  const confirm = inject(ConfirmSymbol)

  if (!confirm) {
    throw new Error('No Confirmation provided!')
  }

  return confirm
}
