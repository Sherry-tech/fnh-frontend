<template>
  <!-- <BaseButton label="open" @click="open" /> -->
  <BaseDialog
    v-model:visible="visible"
    class="w-screen m-4 sm:w-[500px]"
  >
    <template #container>
      <div class="p-6">
        <div
          class="mx-auto mb-6 aspect-square w-fit rounded-full border-4 p-3 opacity-80"
          :class="iconStyle(options?.type).border"
        >
          <BaseIcon class="block text-5xl" :class="iconStyle(options?.type).icon" />
        </div>
        <div class="m-6 text-center text-surface-600">
          <h1 class="mb-6 text-4xl font-semibold">{{ options?.title || $t('Are you sure?') }}</h1>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-if="options?.messageHtml" class="text-xl" v-html="options.messageHtml" />
          <p v-else class="text-xl">{{ options?.message || $t('Please confirm if you want to continue?') }}</p>
        </div>
        <div v-if="options?.acceptOnly" class="flex items-center justify-center gap-6">
          <BaseButton class="min-w-36" :label="options?.acceptBtnLabel || $t('global.buttons.ok')" @click="accept" />
        </div>
        <div v-else-if="!options?.buttons" class="flex items-center justify-center gap-6">
          <BaseButton class="min-w-36" :label="options?.rejectBtnLabel || $t('global.buttons.no')" @click="reject" />
          <BaseButton class="min-w-36" severity="secondary" :label="options?.acceptBtnLabel || $t('global.buttons.yes')" @click="accept" />
        </div>
        <div v-else class="flex items-center justify-center gap-6">
          <BaseButton
            v-for="button in options?.buttons"
            :key="button.label"
            class="min-w-36"
            :severity="button.severity || 'primary'"
            :label="button.label || 'button'"
            @click="dynamicButtonAction(button.responseType || 'button')"
          />
        </div>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import type { ConfirmOptions } from '~/ts/types/general.types'

const { $eventBus } = useNuxtApp()
const [visible, toggleVisible] = useToggle()

const options = ref<ConfirmOptions | undefined>({
  type: 'confirm',
})

const iconStyle = (type: ConfirmOptions['type']) => {
  const styles = (icon: string, color: string) => {
    return {
      icon: `${icon} text-${color}-500`,
      border: `border-${color}-500`,
    }
  }
  switch (type) {
    case 'confirm':
      return styles('prime-question', 'primary')
    case 'warning':
      return styles('prime-question', 'red')
    case 'info':
      return styles('ph-exclamation-mark', 'secondary')
    default:
      return styles('prime-question', 'primary')
  }
}

const accept = () => {
  $eventBus.emit('confirmResponse', { accepted: true })
  toggleVisible(false)
}

const reject = () => {
  $eventBus.emit('confirmResponse', { rejected: true })
  toggleVisible(false)
}

const dynamicButtonAction = (response: string) => {
  $eventBus.emit('confirmResponse', { [response]: true })
  toggleVisible(false)
}

onMounted(() => {
  $eventBus.on('confirm', value => {
    options.value = value
    toggleVisible(true)
  })
})


// Below is an example of how to use dynamic buttons with proper TS safety.
// const { confirm } = useConfirm()
// const open = async () => {
//   type ButtonResponses = 'responseA' | 'responseB' | 'responseC'
//   const response: ConfirmResponse<ButtonResponses> = await confirm({
//     buttons: [
//       { label: 'Button A', responseType: 'responseA', severity: 'primary' },
//       { label: 'Button B', responseType: 'responseB', severity: 'secondary' },
//       { label: 'Button C', responseType: 'responseC', severity: 'danger' },
//     ],
//   }) as ConfirmResponse<ButtonResponses>
//   console.log(response)
// }
</script>
