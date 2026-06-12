<template>
  <div class="min-h-screen bg-surface-100">
    <AdminNavbar />
    <section class="min-h-screen px-6 py-6 2xl:container">
      <NuxtPage />
    </section>
    <Footer />
  </div>
</template>

<script setup lang="ts">
const { applyDefaultColor } = useCIStyle()

// Admin panel has no CI mode — always use Find & Hire brand colors
onBeforeMount(() => {
  applyDefaultColor()
})
</script>
