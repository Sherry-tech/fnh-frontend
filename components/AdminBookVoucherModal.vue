<template>
  <form @submit.prevent="saveVoucher">
    <div class="grid grid-cols-1 gap-4 rounded-lg bg-surface-50 p-4 sm:grid-cols-2">
      <BaseInput
        name="voucherCode"
        type="text"
        :label="$t('admin.voucherCode')"
        :placeholder="$t('admin.enterVoucherCode')"
        required
      />
      <div class="flex items-end gap-2">
        <BaseInput
          name="amount"
          type="text"
          :label="$t('admin.amount')"
          :placeholder="$t('admin.enterAmount')"
          required
        />
        <PrimeSelect v-model="amountType" :options="['%', '€']" class="w-24 shadow-none" />
      </div>
      <BaseInput
        name="uses"
        type="text"
        :label="$t('admin.amountOfUses')"
        :placeholder="$t('admin.enterAmountOfUses')"
        required
      />
      <BaseInput
        name="runtime"
        type="text"
        :label="$t('admin.runtime')"
        :placeholder="$t('admin.enterRuntime')"
        required
      />
    </div>

    <div class="mt-4 flex justify-end gap-3">
      <BaseButton outlined type="button" @click="$emit('closePopup')">{{ $t('admin.cancel') }}</BaseButton>
      <BaseButton type="submit" :loading="saving">{{ $t('admin.book') }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const emit = defineEmits<{
  getVouchers: []
  closePopup: []
}>()

const adminStore = useAdminStore()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

const saving = ref(false)
const amountType = ref<'%' | '€'>('%')

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      voucherCode: yup
        .string()
        .matches(/^[a-zA-Z0-9]+$/, () => t('admin.alphanumericOnly'))
        .required(),
      amount: yup
        .string()
        .matches(/^\d+$/, () => t('admin.numericOnly'))
        .test(
          'max-percentage',
          () => t('admin.maxPercentage'),
          value => {
            if (amountType.value !== '%') return true
            return Number(value) <= 100
          },
        )
        .required(),
      uses: yup
        .string()
        .matches(/^\d+$/, () => t('admin.numericOnly'))
        .required(),
      runtime: yup
        .string()
        .matches(/^\d+$/, () => t('admin.numericOnly'))
        .required(),
    }),
  ),
})

const saveVoucher = handleSubmit(async values => {
  saving.value = true
  try {
    await adminStore.createVoucher({
      voucherCode: values.voucherCode,
      voucherAmount: values.amount,
      voucherPercentage: amountType.value === '%',
      runTime: values.runtime,
      numberOfUses: values.uses,
    })
    showSuccess({ message: t('admin.voucherCreated') })
    emit('getVouchers')
    emit('closePopup')
  } finally {
    saving.value = false
  }
})
</script>
