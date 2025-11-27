<template>
  <div class="dropdown">
    <a class="btn btn-xs p-1" :id="dropdownId" @click="toggleDropdown">
      <i class="fa fa-paperclip" v-tooltip="$t('Attachments')"></i
      ><sup v-if="attachments.length" class="ml-1 text-red">{{ attachments.length }}</sup>
    </a>

    <div
      class="dropdown-menu dropdown-menu-right _mydropdown"
      :aria-labelledby="dropdownId"
      :class="{ show: isDropdownOpen }"
    >
      <h6 class="dropdown-header">{{ $t('Attachments') }}</h6>
      <div
        v-for="(file, index) in files"
        :key="index"
        class="dropdown-item"
        @click="handleFilePreview(file)"
      >
        <i class="fa fa-file-pdf mr-1" v-if="file.content_type === 'application/pdf'"></i>
        <i class="fa fa-file-image mr-1" v-else-if="file.content_type.startsWith('image/')"></i>
        <i class="fa fa-file" v-else></i>
        {{ file.filename }}
      </div>
      <div v-if="files.length > 0" class="dropdown-divider"></div>
      <a v-if="!files.length" class="dropdown-item disabled" href="#">No attachments</a>
    </div>
    <AttachmentPreview
      v-if="isPreviewOpen"
      :document="document"
      :type="typeOfDoc"
      :fileName="fileName"
      @toggleModal="togglePreview"
    />
  </div>
</template>

<script>
export default {
  name: 'PinDropDown',
  components: {
    AttachmentPreview: () => import('../attachmentPreview/attachmentPreview.component.vue'),
  },
  data() {
    return {
      dropdownId: 'filesDropdown-' + Math.random().toString(36).substring(2, 15),
      isDropdownOpen: false,
      isPreviewOpen: false,
      document: undefined,
      typeOfDoc: undefined,
      fileName: undefined,
      files: this.attachments,
    }
  },
  methods: {
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen
    },
    togglePreview() {
      this.isPreviewOpen = !this.isPreviewOpen
    },
    handleFilePreview(file) {
      const byteArray = new Uint8Array(file.data)
      if (file.content_type.startsWith('image')) this.typeOfDoc = 'image'
      else if (file.content_type === 'application/pdf') this.typeOfDoc = 'pdf'
      else this.typeOfDoc = 'other'
      const blob = new Blob([byteArray], { type: file.content_type })
      const objectUrl = URL.createObjectURL(blob)
      console.log('objectUrl: ', objectUrl)
      this.document = objectUrl
      this.fileName = file.filename
      this.isPreviewOpen = true
    },
  },
  props: {
    attachments: {
      type: Array,
      default: () => [],
    },
  },
  watch: {
    // Your watch block for manual class toggling is correct for this approach.
    isDropdownOpen(newValue) {
      const dropdownMenu = this.$el.querySelector('.dropdown-menu')
      if (dropdownMenu) {
        if (newValue) {
          dropdownMenu.classList.add('show')
        } else {
          dropdownMenu.classList.remove('show')
        }
      }
    },
  },
  // Optional: Define scoped styles here or in a separate CSS file
}
</script>

<style lang="scss" scoped>
._mydropdown {
  display: none !important;
}
._mydropdown.show {
  display: block !important;
}
</style>
