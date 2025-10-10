<template>
  <CompanyGeneralInfo />
  <ImapConfig />
  <SmtpConfig />
  <LegalUrls />
  <CorporateDesign />
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore'
import { useRecruiterStore } from '~/stores/recruiterStore'

const authStore = useAuthStore()
const recruiterStore = useRecruiterStore()

onMounted(async () => {
  if (recruiterStore.recruiterInfo?.corporateInfo.corporateIdentityStyle) {
    await authStore.getCompanyInfo(recruiterStore.recruiterInfo.Company)
  } else {
    await authStore.getCompanyInfo()
  }
  await recruiterStore.getImap()
  await recruiterStore.getSmtp()
})
</script>
