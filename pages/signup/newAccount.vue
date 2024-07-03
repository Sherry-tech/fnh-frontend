<template>
  <form @submit.prevent="register">
    <div v-auto-animate class="flex flex-row flex-wrap gap-8 pt-10">
      <BaseLoginSelect name="userType" label="Register as" required :options="userTypes" placeholder="Register As" />

      <BaseLoginInput name="firstname" label="First name" type="text" placeholder="Enter first name" required />
      <BaseLoginInput name="lastname" label="Last name" type="text" placeholder="Enter last name" required />
      <BaseLoginInput name="email" label="Email" type="email" placeholder="Enter Email" required />
      <BaseLoginInput name="password" label="Password" type="password" placeholder="Enter password" required />

      <template v-if="values.userType?.value === 'Recruiter'">
        <BaseLoginInput name="company" label="Company name" type="text" placeholder="Company name" required />
        <BaseLoginSelect name="industry" label="Industry" required :options="industryList" placeholder="Industry" />
        <BaseLoginSelect
          name="employees"
          label="Number of employees"
          required
          :options="employeeNumbers"
          placeholder="Number of Employees"
        />
      </template>

      <BaseLoginCheckbox
        name="consent"
        :message="
          $t(
            `By clicking on 'Register', you agree to the <a href='/terms-and-conditions' target='_blank'>terms and conditions</a>, the <a href='/privacy-policy' target='_blank'>privacy policy</a> and the <a href='/privacy-policy' target='_blank'>cookie policy</a> of metru`,
          )
        "
      />

      <div class="mt-4 w-full">
        <NuxtLink to="/signup/forgotPassword" class="mb-2 block w-full text-right text-sm underline"
          >Forgot password</NuxtLink
        >
        <BaseButton size="small" class="block w-full" type="submit">Register</BaseButton>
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
const router = useRouter()

const userTypes = ref([
  { label: 'Recruiter', value: 'Recruiter' },
  { label: 'Candidate', value: 'Candidate' },
])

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
        .default(userTypes.value[1])
        .required(),
      firstname: yup.string().min(2).max(30).alpha_spaces().required(),
      lastname: yup.string().min(2).max(30).alpha_spaces().required(),
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().min(2).max(30).no_spaces().required(),
      company: validateIfRecruiter(),
      industry: validateIfRecruiter(),
      employees: validateIfRecruiter(),
      consent: yup.boolean().oneOf([true]).default(false),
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

    if (values?.userType?.value === 'Candidate') {
      await authStore.registerCandidate({ ...payload, userType: values?.userType?.value as 'Candidate' })
    } else {
      await authStore.registerRecruiter({
        ...payload,
        userType: values?.userType?.value as 'Recruiter',
        compName: values.company,
        compType: values.industry,
        numberofEmployees: values.employees,
      })
    }
    router.push(`/signup/confirmEmail?email=${authStore.userData?.email}`)
  } catch (e) {
    console.error(e)
  }
})
</script>
