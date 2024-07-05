<template>
	<div class="container h-screen">
		<h1>Hello Dossier</h1>
	</div>
</template>

<script setup lang="ts">

const { getInfo, getDetailsById } = useCandidateStore()

const info = await getInfo()
// const details = await getDetails()
const detailsById = await getDetailsById(info?._id.$oid || '')

if (!info || !detailsById) {
  console.log('no info')
}

console.log({ info, detailsById })

</script>