<template>
  <BaseDialog
    :visible="visible"
    @close="close"
    dismissableMask
    :breakpoints="{ '767px': '95%' }"
    :style="{ width: '60%' }"
  >
    <div class="flex w-full justify-between">
      <h2 class="text-xl font-semibold">{{ $t('Forward documents') }}</h2>
      <div class="flex items-center">
        <span class="mr-2 text-xl">{{ $t('customize') }}</span>
        <BaseToggleSwitch v-model="isCustomized" />
      </div>
    </div>

    <div class="mt-4">
      <BaseInput
        v-model="recieverEmail"
        label="Email"
        placeholder="Enter email"
        type="email"
        name="email"
        :error="errors.email"
      />
      <template v-if="isCustomized">
        <BaseEditor
          editorStyle="height: 320px"
          @change="handleChange"
          v-model="editorContent"
          :placeholder="$t('make your email template')"
          class="mt-4"
        />
        <div v-if="templateError" class="text-sm text-red-500">email template is required</div>
      </template>
    </div>
    <template #footer>
      <div class="flex w-full justify-end">
        <BaseButton severity="secondary" @click="close">{{ $t('Cancel') }}</BaseButton>
        <BaseButton
          theme="primary"
          class="ml-2"
          @click="handleDocs"
          :disabled="!recieverEmail || loading || templateError"
          :loading="loading"
        >
          {{ $t('Send') }}
        </BaseButton>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { object, string } from 'yup'
import { usePFStore } from '~/stores/PFStore'

const props = defineProps({
  docs: {
    type: Array,
    required: true,
  },
  candidateEmail: {
    required: true,
    type: String,
  },
  visible: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'updateDocs'])

const pfStore = usePFStore()
const { sendFilesPF } = pfStore

const isCustomized = ref(false)
const templateError = ref(false)
const editorContent = ref('')
const { showSuccess } = useMetruToast()
const { companyInfo } = storeToRefs(useAuthStore())
const loading = ref(false)

const logo = computed(() => {
  if (companyInfo.value && companyInfo.value.companyLogo) return companyInfo.value.companyLogo
  return null
})

const imageMarkup = computed(() => {
  return logo.value
    ? `<div style="text-align:center; margin-bottom:30px"><img width="150px" height="150px" src="${logo.value}" /></div>`
    : ''
})

const validationSchema = object({
  email: string().required().email(),
})

const { errors, handleSubmit } = useForm({
  validationSchema,
})

const { value: recieverEmail } = useField('email')

const close = () => {
  emit('close')
}

const inlineStylesFromHTML = (htmlString: string) => {
  // Create a temporary div element
  var tempDiv = document.createElement('div')
  tempDiv.innerHTML = htmlString

  // Find the style tag and extract its content
  var styleTag = tempDiv.querySelector('style')
  var styles = ''
  if (styleTag) {
    styles = styleTag.innerHTML
    // Remove the style tag from the temporary div
    tempDiv.removeChild(styleTag)
  }

  // Create a regex pattern to match both class and element selectors
  var selectorPattern = /(?:\.([\w\-]+(?:\s+[\w\-]+)*)|([\w-]+))\s*{([^}]*)}/g

  // Find all selector definitions in the styles
  var match
  var selectorDefinitions = []
  while ((match = selectorPattern.exec(styles)) !== null) {
    var selector = match[1] || match[2] // Either class or element selector
    selectorDefinitions.push({ selector: selector, style: match[3] })
  }

  // Apply styles to elements matched by both class and element selectors
  selectorDefinitions.forEach(function (selectorDef) {
    var elementsWithSelector
    if (selectorDef.selector) {
      // Matching by class selector
      elementsWithSelector = tempDiv.querySelectorAll('.' + selectorDef.selector)
    } else {
      // Matching by element selector
      elementsWithSelector = tempDiv.getElementsByTagName(selectorDef.selector.toUpperCase())
    }
    ;(elementsWithSelector as any).forEach(function (element: any) {
      // Append the inline styles to the element
      if (element.getAttribute('style')) {
        element.setAttribute('style', element.getAttribute('style') + ';' + selectorDef.style)
      } else {
        element.setAttribute('style', selectorDef.style)
      }
    })
  })

  // Return the modified HTML string
  return tempDiv.innerHTML
}

const handleChange = (event: any) => {
  console.log('event', event.textValue)
  if (!event.textValue) templateError.value = true
  else templateError.value = false
}

const handleDocs = handleSubmit(async values => {
  loading.value = true
  try {
    const docIds = props.docs.map((doc: any) => doc.id)
    const data: any = {
      pfId: docIds,
      candidateEmail: props.candidateEmail,
      emailToFroward: values.email,
    }
    if (isCustomized.value) {
      const templateMarkup = document.getElementsByClassName('ql-container')[0].innerHTML
      const HTMLDOC = `${MARKUP + templateMarkup + '</div></body></html>'}`
      const inlineStyles = inlineStylesFromHTML(HTMLDOC)
      const HTML = `${MARKUP + imageMarkup.value + inlineStyles + '</div></body></html>'}`
      data.customEmail = true
      data.customSubject = 'Beschleunigtes Fachkräfteverfahren'
      data.customBody = HTML
    }
    await sendFilesPF(data)
    emit('updateDocs', docIds)
    close()
    showSuccess({ message: 'Documents forwarded successfully!' })
  } catch (error) {
    console.error(error)
    // You might want to add an error toast here
  } finally {
    loading.value = false
  }
})
</script>
