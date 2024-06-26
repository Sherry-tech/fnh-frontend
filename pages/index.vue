<template>
    <Welcome :title="'Welcome to Metru Mr.' + userType" :likes="2000"></Welcome>
</template>

<script setup lang="ts">
let authStore = useAuthStore()
let { userType } = authStore
</script>