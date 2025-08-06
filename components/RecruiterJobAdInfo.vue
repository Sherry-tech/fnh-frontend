<template>
  <div>
    <BaseSection title="General Information" class="mb-4" border>
      <div class="grid grid-cols-2 gap-x-8 gap-y-4">
        <BaseInput type="text" label="Job title" name="job_title" placeholder="Enter job title" required />
        <BaseSelect label="Graduation" name="graduation" :options="graduations" required option-value="value" />
        <div class="flex items-end gap-4">
          <BaseInput label="Salary" name="salary" placeholder="Enter salary" type="number" />
          <BaseSelect name="salary_type" :options="salaryTypes" option-value="value" />
        </div>
        <BaseSelect label="Career stage" name="career_stage" :options="careerStages" required option-value="value" />
        <BaseInput type="text" label="Position" name="position" placeholder="Enter position" required />
        <BaseMultiSelect
          label="Industry"
          name="industry"
          :options="industries"
          :showToggleAll="false"
          display="chip"
          required
          option-value="value"
        />
        <BaseSelect
          label="Employment type"
          name="employment_type"
          :options="employmentTypes"
          required
          option-value="value"
        />
        <BaseMultiSelect
          label="Field of Activity"
          name="field_of_activity"
          :showToggleAll="false"
          :options="fieldsOfActivity"
          required
          multiple
          option-value="value"
        />
        <BaseInput type="text" label="Location" name="location" placeholder="Enter location" required />
      </div>
    </BaseSection>
    <BaseSection title="Company Description" class="relative mb-4" border>
      <BaseEditor
        name="company_description"
        editorStyle="height: 320px"
        @change="event => handleWordCount(event, 'company_description')"
        :error="wordLimits.company_description < 0"
      />
      <div
        class="absolute bottom-2 right-2 text-sm"
        :class="wordLimits.company_description < 0 ? 'text-red-500' : 'text-gray-400'"
      >
        {{ wordLimits.company_description }}
      </div>
    </BaseSection>
    <BaseSection title="Your Responsibilities" class="relative mb-4" border>
      <BaseEditor
        name="your_responsibilities"
        editorStyle="height: 320px"
        @change="event => handleWordCount(event, 'your_responsibilities')"
        :error="wordLimits.your_responsibilities < 0"
      />
      <div
        class="absolute bottom-2 right-2 text-sm"
        :class="wordLimits.your_responsibilities < 0 ? 'text-red-500' : 'text-gray-400'"
      >
        {{ wordLimits.your_responsibilities }}
      </div>
    </BaseSection>
    <BaseSection title="Your Profile" class="relative mb-4" border>
      <BaseEditor
        name="your_profile"
        editorStyle="height: 320px"
        pt:content="pb-6"
        @change="event => handleWordCount(event, 'your_profile')"
        :error="wordLimits.your_profile < 0"
      />
      <div
        class="absolute bottom-1 right-2 text-sm"
        :class="wordLimits.your_profile < 0 ? 'text-red-500' : 'text-gray-400'"
      >
        {{ wordLimits.your_profile }}
      </div>
      <div v-if="wordLimits.your_profile < 0" class="absolute bottom-1 left-2 text-sm text-red-500"></div>
    </BaseSection>
    <BaseSection title="What We Offer" class="relative" border>
      <BaseEditor
        name="what_we_offer"
        editorStyle="height: 320px"
        @change="event => handleWordCount(event, 'what_we_offer')"
        :error="wordLimits.what_we_offer < 0"
      />
      <div
        class="absolute bottom-2 right-2 text-sm"
        :class="wordLimits.what_we_offer < 0 ? 'text-red-500' : 'text-gray-400'"
      >
        {{ wordLimits.what_we_offer }}
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import useGraduationTypes from '~/composables/useGraduationTypes'
import useCareerStage from '~/composables/useCareerStage'
import useIndustryList from '~/composables/useIndustryList'
import useEmploymentTypes from '~/composables/useEmploymentTypes'
import useFieldsOfActivity from '~/composables/useFieldsOfActivity'

const { graduationTypes: graduations } = useGraduationTypes()
const { careerStages } = useCareerStage()
const { industryList: industries } = useIndustryList()
const { employmentTypes } = useEmploymentTypes()
const { fieldsOfActivity } = useFieldsOfActivity()

const wordLimits = reactive({
  company_description: 999,
  your_responsibilities: 999,
  your_profile: 999,
  what_we_offer: 999,
})

const handleWordCount = (event: any, key: keyof typeof wordLimits) => {
  const wordCount = event.textValue.trim().length
  wordLimits[key] = 999 - wordCount
}

const salaryTypes = [
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
]

const validationSchema = yup.object({
  job_title: yup.string().required('Job title is required'),
  graduation: yup.string().required('Graduation is required'),
  salary: yup.number(),
  salary_type: yup.string(),
  career_stage: yup.string().required('Career stage is required'),
  position: yup.string().required('Position is required'),
  industry: yup.array().min(1, 'Industry is required').required(),
  employment_type: yup.string().required('Employment type is required'),
  field_of_activity: yup.array().min(1, 'Field of activity is required').required(),
  location: yup.string().required('Location is required'),
})

const { handleSubmit, setValues } = useForm({
  validationSchema,
})

const onSubmit = handleSubmit(values => {
  console.log(values)
})

onMounted(() => {
  setValues({
    job_title: 'Test Job',
    graduation: 'as-level',
    salary: 50000,
    salary_type: 'month',
    career_stage: 'job-starter',
    position: 'Test Position',
    industry: [],
    employment_type: 'internship',
    field_of_activity: [],
    location: 'India',
    company_description: 'This is a test company description.',
    your_responsibilities: 'These are your test responsibilities.',
    your_profile: 'This is your test profile.',
    what_we_offer: 'This is what we offer.',
  })
})
</script>
