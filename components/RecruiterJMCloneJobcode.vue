<template>
  <BaseDialog
    :visible="visible"
    :closable="!cloning"
    :dismissableMask="!cloning"
    :header="$t('jobManagement.clone.title')"
    pt:title="text-left"
    :pt="dialogPassThrough"
    pt:content="p-6"
    class="w-full max-w-xl"
  >
    <div class="flex flex-col gap-5">
      <p class="text-surface-600">
        {{ $t('jobManagement.clone.intro', { title: source?.jobTitle ?? '' }) }}
      </p>

      <BaseInput
        v-model="title"
        name="cloneTitle"
        type="text"
        :label="$t('jobManagement.clone.newTitle')"
        :placeholder="$t('jobManagement.clone.newTitlePlaceholder')"
        required
        :disabled="cloning"
      />

      <div v-if="targetOptions.length">
        <!--
          `BaseSelect` binds `$attrs` *before* its own `v-model`, so a value pushed down from here
          is overridden by the field's internal one — only `initialValue` seeds it, and that is read
          once at setup. Bumping `seedKey` remounts the select whenever we preselect a booking
          programmatically; user selections still travel up through the merged update handler.
        -->
        <BaseSelect
          :key="seedKey"
          v-model="targetBookingId"
          :initial-value="targetBookingId"
          name="cloneTarget"
          :label="$t('jobManagement.clone.target')"
          :placeholder="$t('jobManagement.clone.targetPlaceholder')"
          required
          option-value="value"
          :options="targetOptions"
          :disabled="cloning"
        />
        <small class="mt-2 block text-surface-500">{{ $t('jobManagement.clone.targetHint') }}</small>
      </div>

      <div v-else class="rounded-md bg-surface-100 p-4">
        <p class="text-surface-600">{{ $t('jobManagement.clone.noTarget', { product: requiredProduct }) }}</p>
        <BaseButton
          v-if="canBookProduct"
          class="mt-3"
          severity="secondary"
          :label="$t('jobManagement.bookProduct')"
          :disabled="cloning"
          @click="emit('bookProduct')"
        />
        <!-- Booking is gated on the company's product entitlements, so the button is hidden exactly
             when the recruiter cannot help themselves — point them somewhere instead of dead-ending. -->
        <p v-else class="mt-3 text-surface-500">
          {{ $t('jobManagement.clone.noTargetContact', { product: requiredProduct }) }}
        </p>
      </div>

      <div class="flex gap-2 rounded-md bg-primary-50 p-4 text-surface-600">
        <BaseIcon class="mt-0.5 shrink-0 text-base prime-info-circle" />
        <span>{{ $t('jobManagement.clone.notCopied') }}</span>
      </div>

      <!-- Every clip is downloaded and re-uploaded one by one, so a jobcode with a full set of
           question videos keeps the dialog busy for a while. Say so up front rather than leaving
           the recruiter staring at a spinner. -->
      <div class="flex gap-2 rounded-md bg-primary-50 p-4 text-surface-600">
        <BaseIcon class="mt-0.5 shrink-0 text-base prime-video" />
        <span>{{ $t('jobManagement.clone.videosCopied') }}</span>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <!-- The clone runs long enough — a download, an upload and a server-side transcode per clip —
             that a bare spinner reads as a hang. Say which of the three it is currently on. -->
        <span v-if="cloning && statusText" class="mr-auto text-left text-surface-500">{{ statusText }}</span>
        <BaseButton :label="$t('global.general.cancel')" :disabled="cloning" @click="emit('close')" />
        <BaseButton
          severity="secondary"
          :label="$t('jobManagement.clone.submit')"
          :loading="cloning"
          :disabled="!canSubmit"
          @click="submit"
        />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'
import type { Product } from '~/ts/types/jobManagement.types'

const props = defineProps<{
  visible: boolean
  source: Product | null
  companyId: string
  canBookProduct: boolean
}>()

const emit = defineEmits(['close', 'cloned', 'bookProduct'])

const { $dayjs } = useNuxtApp()
const { t } = useI18n()
const { showSuccess } = useMetruToast()
const { cloneJobcode } = useJobcodeStore()
const { inactiveList } = storeToRefs(useJobManagementStore())

const title = ref('')
// Kept as a string because that is what `BaseSelect`'s `initialValue` prop accepts; converted back
// on submit.
const targetBookingId = ref<string>('')
const seedKey = ref(0)
const cloning = ref(false)
const status = ref<{ phase: 'creating' | 'videos' | 'processing'; done: number; total: number } | null>(null)

const statusText = computed(() => {
  if (!status.value) return ''
  const { phase, done, total } = status.value
  // 'processing' is the wait on the server's transcode queue, which is the slow one — name it, so a
  // recruiter watching a minute pass knows the clone itself is already done.
  if (phase === 'processing') return t('jobManagement.clone.statusProcessing', { done, total })
  if (phase === 'videos') return t('jobManagement.clone.statusVideos', { done: done + 1, total })
  return t('jobManagement.clone.statusCreating')
})

/**
 * A jobcode is 1:1 with a booking, so the clone needs a booking that carries neither a jobcode nor
 * a job ad yet. Connected products are excluded because `jobcode/create` would also spawn/rename a
 * JobAd on them, and the Pro flag has to match: it is the *booking's* `isPrecire` that decides
 * whether the editor runs in Pro mode (AI analysis field, minimum question count).
 */
const targetOptions = computed(() =>
  inactiveList.value
    .filter(
      product =>
        !product.JobCode?.length &&
        !product.JobAd?.length &&
        !product.isConnectedProduct &&
        String(product.productType ?? '').startsWith('Jobcode') &&
        Boolean(product.isPrecire) === Boolean(props.source?.isPrecire),
    )
    .map(product => ({
      label: `${product.productType} · #${product.bookingId} · ${$dayjs(product.bookingDate.$date).format('YYYY-MM-DD')}`,
      value: String(product.bookingId),
    })),
)

const canSubmit = computed(() => !cloning.value && !!title.value.trim() && !!targetBookingId.value)

// Named in the empty state so it is obvious *which* product has to be free. Derived from the Pro
// flag rather than echoed from the source's own `productType`, because the source is not always a
// jobcode product: a "JobAd +" carries a jobcode too and can be cloned, but its clone still lands
// on a plain Jobcode booking — naming "JobAd +" there would send the recruiter after the wrong
// product.
const requiredProduct = computed(() => (props.source?.isPrecire ? 'Jobcode Pro' : 'Jobcode'))

const preselectTarget = (bookingId: string) => {
  targetBookingId.value = bookingId
  seedKey.value += 1
}

// Reset on every open: the dialog instance is reused across rows.
watch(
  () => props.visible,
  isVisible => {
    if (!isVisible) return
    status.value = null
    title.value = props.source?.jobTitle ? t('jobManagement.clone.copyOf', { title: props.source.jobTitle }) : ''
    preselectTarget(targetOptions.value[0]?.value ?? '')
  },
  { immediate: true },
)

// A product booked from the fallback button arrives asynchronously — preselect it once it shows up.
watch(targetOptions, options => {
  if (!targetBookingId.value && options.length) preselectTarget(options[0].value)
})

const handleCloseButtonClick = () => {
  if (!cloning.value) emit('close')
}

const dialogPassThrough = {
  headerActions: {
    onClick: handleCloseButtonClick,
  },
}

const submit = async () => {
  if (!canSubmit.value || !props.source) return
  try {
    cloning.value = true
    const result = await cloneJobcode({
      sourceBookingId: props.source.bookingId,
      targetBookingId: Number(targetBookingId.value),
      companyId: props.companyId,
      jobcodeTitle: title.value,
      onStatus: next => (status.value = next),
    })
    // A downgraded merge type comes first: it is the one that asks the recruiter to do something.
    // `pendingVideos` only means the server is still transcoding — the clone is otherwise complete.
    showSuccess({
      message: result.mergeTypeDowngraded
        ? t('jobManagement.clone.successMergeText', { count: result.questionCount })
        : result.pendingVideos
          ? t('jobManagement.clone.successPending', { count: result.questionCount, pending: result.pendingVideos })
          : t('jobManagement.clone.success', { count: result.questionCount }),
    })
    emit('cloned', result.bookingId)
    emit('close')
  } catch (e) {
    console.error(e)
  } finally {
    cloning.value = false
    status.value = null
  }
}
</script>
