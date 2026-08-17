<template>
  <form @submit.prevent="register">
    <div v-auto-animate class="flex flex-row flex-wrap gap-8 pt-10">
      <BaseLoginSelect
        v-if="!companyInfo"
        name="userType"
        label="Register as"
        required
        :options="userTypes"
        placeholder="Register As"
      />

      <BaseLoginInput
        name="firstname"
        :label="$t('signup.firstNameLabel')"
        type="text"
        :placeholder="$t('signup.firstNamePlaceholder')"
        required
      />
      <BaseLoginInput
        name="lastname"
        :label="$t('signup.lastNameLabel')"
        type="text"
        :placeholder="$t('signup.lastNamePlaceholder')"
        required
      />
      <BaseLoginInput
        name="email"
        :label="$t('signup.emailInputLabel')"
        type="email"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
      />
      <BaseLoginInput
        name="password"
        :label="$t('signup.passwordInputLabel')"
        type="password"
        :placeholder="$t('signup.passwordInputPlaceholder')"
        required
      />

      <template v-if="values.userType?.value === 'Recruiter'">
        <BaseLoginInput
          name="company"
          :label="$t('signup.companyLabel')"
          type="text"
          :placeholder="$t('signup.companyLabel')"
          required
        />
        <BaseLoginSelect
          name="industry"
          :label="$t('signup.industryLabel')"
          required
          :options="industryList"
          :placeholder="$t('signup.industryLabel')"
        />
        <BaseLoginSelect
          name="employees"
          :label="$t('signup.employeesLabel')"
          required
          :options="employeeNumbers"
          :placeholder="$t('signup.employeesLabel')"
        />
      </template>

      <BaseLoginCheckbox
        name="consent"
        :message="
          $t('signup.consentLabel', {
            companyName: companyInfo?.compName || 'Find & Hire',
            TC: companyInfo
              ? companyInfo?.companyTermsCondition || 'https://find-hire.com/terms-and-conditions'
              : 'https://find-hire.com/terms-and-conditions',
            policy: companyInfo
              ? companyInfo.companyPrivacy || 'https://find-hire.com/privacy-policy'
              : 'https://find-hire.com/privacy-policy',
          })
        "
      />

      <BaseLoginCheckbox
        v-if="companyInfo"
        name="dataStorageConsent"
        :message="
          $t('signup.dataConsent', {
            companyName: companyInfo?.compName,
          })
        "
      />

      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('signup.registerButton') }}</BaseButton>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
// This componenet is a work in progress ignore it for time being. Maybe play with the footer component instead. It's already a mess.
import * as yup from 'yup'
import type { BasePayload } from '~/ts/types/auth.types'

const { employeeNumbers } = useEmployeeNumbers()
const { industryList } = useIndustryList()
const authStore = useAuthStore()
const { companyInfo } = storeToRefs(authStore)
const router = useRouter()

const userTypes = ref([
  { label: 'Recruiter', value: 'Recruiter' },
  { label: 'Candidate', value: 'Candidate' },
])

// Entry points that already know the role (e.g. the navbar's "Recruiter" button)
// pass `?userType=` so the dropdown opens on that role instead of the Candidate
// default.
const route = useRoute()
const defaultUserType =
  userTypes.value.find(type => type.value.toLowerCase() === String(route.query.userType || '').toLowerCase()) ||
  userTypes.value[1]

const validateIfRecruiter = () =>
  yup
    .string()
    .when('userType.value', {
      is: 'Recruiter',
      then: schema =>
        schema.required().transform(item => {
          return item.value ? item.value : item
        }),
      otherwise: schema => schema.optional(),
    })
    .default('')

const { values, handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      userType: yup
        .object()
        .shape({
          label: yup.string(),
          value: yup.string(),
        })
        .default(defaultUserType)
        .required(),
      firstname: yup.string().min(2).max(30).alpha_spaces().required(),
      lastname: yup.string().min(2).max(30).alpha_spaces().required(),
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().min(5).max(30).no_spaces().required(),
      company: validateIfRecruiter(),
      industry: validateIfRecruiter(),
      employees: validateIfRecruiter(),
      consent: yup.boolean().oneOf([true]).default(false),
      dataStorageConsent: yup.boolean().optional().default(false),
    }),
  ),
})

const register = handleSubmit(async values => {
  try {
    const payload: BasePayload = {
      firstName: values.firstname,
      lastName: values.lastname,
      email: values.email,
      password: values.password,
    }

    if (values?.userType?.value === 'Candidate' || companyInfo.value) {
      await authStore.registerCandidate({
        ...payload,
        userType: (values?.userType?.value as 'Candidate') || 'Candidate',
        companyId: companyInfo.value?.companyId,
        dataStoredIndefinite: values.dataStorageConsent,
      })
    } else {
      await authStore.registerRecruiter({
        ...payload,
        userType: values?.userType?.value as 'Recruiter',
        compName: values.company,
        compType: values.industry,
        numberofEmployees: values.employees,
      })
    }
    if (companyInfo.value) {
      router.push(`/${companyInfo.value.compName}/signup/confirmEmail?email=${authStore.userData?.email}`)
    } else router.push(`/signup/confirmEmail?email=${authStore.userData?.email}`)
  } catch (e) {
    console.error(e)
  }
})
</script>
