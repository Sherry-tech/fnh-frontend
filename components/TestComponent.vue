<template>
  <Card class="w-1/4 mx-auto text-center">
    <template #title> <div class="text-primary-500 text-xl">{{ title }}</div></template>
    <template #subtitle>
      <div class="text-primary-500"> likes: {{ likes }}</div></template>
    <template #content>
      <p class="mb-2">
        Lorem ipsum dolor sit amet, consectetur adipisicing elit. Inventore sed consequuntur error
        repudiandae numquam deserunt quisquam repellat libero asperiores earum nam nobis, culpa
        ratione quam perferendis esse, cupiditate neque quas!
      </p>
    </template>
    <template #footer>
      <Button @click="incrementLikes">Like it more</Button>
    </template>
  </Card>
</template>

<script setup lang="ts">
let props = defineProps({
  title: String,
  likes: Number,
})

const likes = ref(props.likes || 0)

let incrementLikes = () => likes.value ++


</script>
