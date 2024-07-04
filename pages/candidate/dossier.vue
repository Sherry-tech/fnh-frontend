<template>
	<div class="container h-screen">
		<h1>Hello Dossier</h1>
	</div>
</template>

<script setup lang="ts">

const { getInfo } = useCandidateStore()

const info = await getInfo()

if (!info) {
  // redirect to login
  // router.push('/login')
  console.log('no info')
}

console.log({info})

</script>