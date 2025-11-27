<template>
  <v-modal
    @close="toggleModal(false)"
    :maxWidth="'800px'"
    :showCloseButton="true"
    class="modal modal-editing modal-help"
  >
    <div slot="header" style="width: 100%"></div>
    <div slot="body">
      <div>
        <i class="fa fa-download float-left pointer" @click="$refs.downloadLink.click()"></i>
        <div class="text-center mb-4 heading">{{ $t('Attachments') }}</div>
      </div>
      <div class="text-center">
        <img width="500" v-if="type === 'image'" :src="document" :alt="fileName" />
        <vue-pdf-embed v-else-if="type === 'pdf'" :width="800" :source="document" />
        <div v-else>
          <i class="fa fa-file" style="font-size: 300px"></i>
          <div class="text-center mt-2">{{ fileName }}</div>
        </div>
        <div class="d-flex justify-content-center align-items-center mt-4">
          <a class="btn btn-primary d-block btn-ok" @click="toggleModal(false)">{{ $t('OK') }}</a>
        </div>
      </div>
      <a ref="downloadLink" :href="document" :download="fileName"> </a>
    </div>
  </v-modal>
</template>

<script>
import VuePdfEmbed from 'vue-pdf-embed/dist/vue2-pdf-embed'

export default {
  name: 'certificate-preview-modal',
  components: {
    VuePdfEmbed,
  },
  props: {
    document: String,
    type: String,
    fileName: String,
  },
  methods: {
    toggleModal(val) {
      this.$emit('toggleModal', val)
    },
  },
}
</script>

<style lang="scss" scoped>
.modal-help {
  animation: swal2-show 0.3s;

  .modal-body > div {
    padding: 20px 20px 0;
    height: 80vh;
    overflow-y: scroll;
  }
}
.modal-mask {
  top: 0;
}

.btn-ok {
  width: min-content;
}

.heading {
  font-size: 1.5rem;
  font-weight: 400;
}
</style>
