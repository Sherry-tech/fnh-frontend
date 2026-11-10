<template>
  <PrimeEditor v-bind="$attrs" @text-change="(event: any) => emit('change', event)" ref="baseEditor">
    <template #toolbar>
      <span class="ql-formats">
        <select class="ql-header">
          <option value="1" />
          <option value="2" />
          <option value="3" />
          <option value="4" />
          <option value="5" />
          <option value="6" />
          <option value="7" selected />
        </select>
      </span>
      <span class="ql-formats">
        <button class="ql-bold" />
        <button class="ql-italic" />
        <button class="ql-underline" />
        <button class="ql-strike" />
      </span>
      <span class="ql-formats">
        <select class="ql-color" />
        <select class="ql-background" />
      </span>
      <span class="ql-formats">
        <button class="ql-list" value="ordered" />
      </span>
    </template>
  </PrimeEditor>
</template>

<script lang="ts" setup>
const emit = defineEmits(['change'])
const baseEditor = ref(null)
const { t } = useI18n()

// Quill draws the heading picker's labels with CSS `content`, so they can't go through $t in the
// template. These feed the CSS variables in the style block below (quoted, as `content` needs).
const headerLabel = (n?: number) => JSON.stringify(n ? t('global.editor.heading', { n }) : t('global.editor.normal'))
const headingNormal = computed(() => headerLabel())
const heading1 = computed(() => headerLabel(1))
const heading2 = computed(() => headerLabel(2))
const heading3 = computed(() => headerLabel(3))
const heading4 = computed(() => headerLabel(4))
const heading5 = computed(() => headerLabel(5))
const heading6 = computed(() => headerLabel(6))

defineExpose({
  baseEditor,
})
</script>

<style scoped>
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item::before) {
  content: v-bind(headingNormal);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='1']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before) {
  content: v-bind(heading1);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='2']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before) {
  content: v-bind(heading2);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='3']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before) {
  content: v-bind(heading3);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='4']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before) {
  content: v-bind(heading4);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='5']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before) {
  content: v-bind(heading5);
}
:deep(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='6']::before),
:deep(.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before) {
  content: v-bind(heading6);
}
</style>
