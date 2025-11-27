<template>
  <div>
    <PrimeOverlayBadge :value="attachments?.length">
      <BaseIcon class="prime prime-paperclip" @click="toggle" />
    </PrimeOverlayBadge>
    <BasePopover ref="popover">
      <div
        v-for="(attachment, index) in attachments"
        :key="index"
        class="dropdown-item"
        @click="handleFilePreview(attachment)"
      >
        {{ attachment.filename }}
      </div>
      <div v-if="!attachments?.length">No attachments</div>
    </BasePopover>
    <AttachmentPreview
      :visible="isPreviewOpen"
      :document="document"
      :type="typeOfDoc"
      :file-name="fileName"
      @toggleModal="togglePreview"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { EmailResponse } from '~/ts/types/email.types'

const props = defineProps<{
  attachments: EmailResponse['attachments']
}>()

const popover = ref()
const isPreviewOpen = ref(false)
const document = ref()
const typeOfDoc = ref()
const fileName = ref()

function toggle(event: Event) {
  popover.value.toggle(event)
}

function togglePreview() {
  isPreviewOpen.value = !isPreviewOpen.value
}

function handleFilePreview(file: EmailResponse['attachments'][number]) {
  const byteArray = new Uint8Array(file.data)
  if (file.content_type.startsWith('image')) {
    typeOfDoc.value = 'image'
  } else if (file.content_type === 'application/pdf') {
    typeOfDoc.value = 'pdf'
  } else {
    typeOfDoc.value = 'other'
  }
  const blob = new Blob([byteArray], { type: file.content_type })
  const objectUrl = URL.createObjectURL(blob)
  document.value = objectUrl
  fileName.value = file.filename
  isPreviewOpen.value = true
}
</script>
