<template>
  <div>
    <BaseSection :title="t('jobAdEdit.addRecruiters')">
      <div class="flex items-center gap-4">
        <BaseSelect name="recruiter" :options="recruiters" />
        <BaseButton>{{ t('jobAdEdit.add') }}</BaseButton>
      </div>
      <div class="mt-4 flex items-center gap-4">
        <BaseImage src="/user/default-pic.png" alt="recruiter" class="h-12 w-12 rounded-full" />
        <div>
          <p>Husaina Fathima</p>
          <BaseButton variant="danger" size="sm">{{ t('jobAdEdit.remove') }}</BaseButton>
        </div>
      </div>
    </BaseSection>
    <BaseSection :title="t('jobAdEdit.departments')">
      <p class="mb-2 text-sm text-gray-500">{{ t('jobAdEdit.departmentsHint') }}</p>
      <BaseSelect name="department" :options="departments" :placeholder="t('jobAdEdit.enterDepartments')" />
    </BaseSection>
    <BaseSection :title="t('jobAdEdit.additionalInfo')">
      <div class="grid gap-4">
        <BaseInput type="text" name="website" :label="t('jobAdEdit.website')" placeholder="www.example.com" />
        <BaseInput type="text" name="tags" :label="t('jobAdEdit.tags')" placeholder="Enter tags" />
        <BaseInput
          type="text"
          name="internal_reference_number"
          :label="t('jobAdEdit.internalRef')"
          placeholder="Enter internal reference number"
        />
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import BaseSection from '~/components/base/Section.vue'
import BaseSelect from '~/components/base/Select.vue'
import BaseButton from '~/components/base/Button.vue'
import BaseImage from '~/components/base/Image.vue'
import BaseInput from '~/components/base/Input.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const recruiters = [{ label: 'Husaina Fathima', value: 'husaina-fathima' }]

const departments = [
  { label: 'Human Resources', value: 'hr' },
  { label: 'Engineering', value: 'engineering' },
]
</script>
