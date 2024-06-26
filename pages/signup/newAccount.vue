<template>
  <div class="flex flex-row flex-wrap gap-8 pt-10">
    <BaseLoginSelect
      name="userType"
      label="Register as"
      required
      :options="userTypes"
      optionLabel="label"
      placeholder="Register As"
    ></BaseLoginSelect>

    <BaseLoginInput
      name="firstname"
      label="First name"
      type="text"
      placeholder="Enter first name"
      required
    ></BaseLoginInput>
    <BaseLoginInput
      name="lastname"
      label="Last name"
      type="text"
      placeholder="Enter last name"
      required
    ></BaseLoginInput>
    <BaseLoginInput name="email" label="Email" type="email" placeholder="Enter Email" required></BaseLoginInput>
    <BaseLoginInput
      name="password"
      label="Password"
      type="password"
      placeholder="Enter password"
      required
    ></BaseLoginInput>

    <template v-if="values.userType?.value === 'recruiter'">
      <BaseLoginInput
        name="company"
        label="Company name"
        type="text"
        placeholder="Company name"
        required
      ></BaseLoginInput>
      <BaseLoginSelect
        name="industry"
        label="Industry"
        required
        :options="userTypes"
        optionLabel="label"
        placeholder="Industry"
      ></BaseLoginSelect>
      <BaseLoginSelect
        name="numberOfEmployees"
        label="Number of employees"
        required
        :options="userTypes"
        optionLabel="label"
        placeholder="Number of Employees"
      ></BaseLoginSelect>
    </template>

    <div class="mt-6 w-full">
      <NuxtLink external to="abcd.com" class="mb-2 block w-full text-right text-sm underline">Forgot password</NuxtLink>
      <BaseButton size="small" class="block w-full">Register</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
// This componenet is a work in progress ignore it for time being. Maybe play with the footer component instead. It's already a mess.
import * as yup from 'yup'

const userTypes = ref([
  { label: 'Recruiter', value: 'recruiter' },
  { label: 'Candidate', value: 'candidate' },
])

let { meta, validate, values } = useForm({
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
      firstname: yup.string().min(1).email().required(),
      lastname: yup.string().min(1).email().required(),
      email: yup.string().min(1).email().required(),
      password: yup.string().min(6).required(),
    }),
  ),
})
</script>
