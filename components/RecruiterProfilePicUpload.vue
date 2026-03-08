<template>
  <div class="h-28 w-28">
    <UploadImage
      :image="profilePic"
      :delete="() => recruiterStore.updateProfilePic({}, true)"
      :upload="recruiterStore.updateProfilePic"
      keyName="rProfilePic"
      showDefaultImg
    />
  </div>
</template>

<script setup lang="ts">
const recruiterStore = useRecruiterStore()
const { recruiterInfo } = storeToRefs(recruiterStore)

const profilePic = computed(() => recruiterInfo.value?.profilePic)
</script>
