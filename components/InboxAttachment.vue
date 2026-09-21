<template>
  <component
    :is="link ? 'a' : 'div'"
    ref="root"
    :href="link || undefined"
    :target="link ? '_blank' : undefined"
    :rel="link ? 'noopener noreferrer' : undefined"
    class="group flex w-64 max-w-full flex-col gap-2"
  >
    <!-- image -->
    <img
      v-if="kind === 'image' && link"
      :src="link"
      :alt="fileName"
      class="max-h-60 max-w-full rounded-md object-contain"
    />

    <!-- pdf: first page thumbnail -->
    <div
      v-else-if="kind === 'pdf' && link && !thumbnailFailed"
      class="grid h-72 w-full place-items-start overflow-hidden rounded-md bg-white ring-1 ring-surface-200"
    >
      <img v-if="thumbnail" :src="thumbnail" :alt="fileName" class="w-full" />
      <div v-else class="grid h-full w-full place-items-center bg-surface-50">
        <BaseIcon class="animate-pulse text-5xl text-red-500 ph-file-pdf" />
      </div>
    </div>

    <!-- file name row -->
    <div
      class="flex items-center gap-3 rounded-md bg-white p-2 text-surface-800 ring-1 ring-surface-200"
      :class="link ? 'group-hover:ring-secondary-500' : ''"
    >
      <BaseIcon class="shrink-0 text-3xl" :class="typeInfo.icon" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium" :title="fileName">{{ fileName }}</p>
        <p class="text-xs text-surface-500">{{ typeLabel }}</p>
      </div>
      <BaseIcon v-if="link" class="shrink-0 text-lg text-surface-400 ph-arrow-square-out" />
    </div>
  </component>
</template>

<script setup lang="ts">
const props = defineProps<{
  // S3 link; '' when the uploaded file was empty
  link: string
  fileName: string
}>()

// The link ends in `<uuid>.<ext>` built from the original name; fall back to the name for empty uploads
const extension = computed(() => getFileExtension(props.link) || getFileExtension(props.fileName))
const kind = computed(() => getAttachmentKind(extension.value))
const typeInfo = computed(() => attachmentKindInfo[kind.value])
const typeLabel = computed(() =>
  extension.value ? `${typeInfo.value.name} · ${extension.value.toUpperCase()}` : typeInfo.value.name,
)

// PDF thumbnail: rendered once per link and cached for the session (utils/pdfThumbnail.ts),
// requested only when the bubble scrolls into view; on failure only the file row is shown
const root = ref<HTMLElement | null>(null)
const thumbnail = ref<string | null>(props.link ? getCachedPdfThumbnail(props.link) : null)
const thumbnailFailed = ref(false)
let isUnmounted = false

const { stop } = useIntersectionObserver(root, ([entry]) => {
  if (!entry?.isIntersecting) return
  stop()
  if (kind.value !== 'pdf' || !props.link || thumbnail.value) return
  getPdfThumbnail(props.link)
    .then(src => {
      if (!isUnmounted) thumbnail.value = src
    })
    .catch(error => {
      console.warn('PDF preview failed:', props.link, error)
      if (!isUnmounted) thumbnailFailed.value = true
    })
})

onUnmounted(() => {
  isUnmounted = true
  stop()
})
</script>
