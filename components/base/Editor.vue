<template>
  <PrimeEditor v-bind="$attrs" @text-change="event => emit('change', event)">
    <template #toolbar>
      <span class="ql-formats">
        <select class="ql-font" />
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
        <button class="ql-list" value="bullet" />
        <button class="ql-indent" value="-1" />
        <button class="ql-indent" value="+1" />
      </span>
      <span class="ql-formats">
        <button class="ql-direction" value="rtl" />
        <select class="ql-align" />
      </span>
    </template>
  </PrimeEditor>
</template>

<script lang="ts" setup>
const emit = defineEmits(['change'])
</script>
