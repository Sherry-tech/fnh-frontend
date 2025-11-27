<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div class="common-panel">
            <div class="panel-header">
              <h4 class="d-flex justify-content-between align-items-center">
                {{ $t('Compose email') }}
              </h4>
            </div>
            <div class="panel-body panel-stretched p-2">
              <div class="d-flex justify-content-center align-items-center px-1">
                <div style="width: 60px">{{ $t('To') }}:</div>
                <input
                  type="text"
                  class="form-control ml-2"
                  v-model="email"
                  :readonly="emailReadonly"
                  :placeholder="$t('Enter email address')"
                />
              </div>
              <div class="d-flex justify-content-center align-items-center px-1 mt-2">
                <div style="width: 60px">{{ $t('Subject') }}:</div>
                <input
                  type="text"
                  class="form-control ml-2 flex-grow-1"
                  v-model="subject"
                  :placeholder="$t('Enter subject')"
                />
                <i
                  v-tooltip="$t('Add attachments')"
                  class="fa fa-paperclip ml-2"
                  style="cursor: pointer"
                  @click="$refs.fileDoc.click()"
                ></i>
              </div>
              <div v-if="files.length" class="d-flex flex-row px-1 gap-2 flex-wrap">
                <div
                  class="d-flex justify-content-between align-items-center py-1 px-2 rounded mt-2 mr-2"
                  style="background-color: var(--color-gray5)"
                  v-for="file in files"
                >
                  <div class="text-white">{{ file.name }}</div>
                  <i class="fa fa-times ml-4" style="cursor: pointer" @click="handleRemove(file)" />
                </div>
              </div>
              <textarea
                style="min-height: 350px"
                class="form-control mt-4"
                rows="50"
                cols="50"
                v-model="body"
                :placeholder="$t('Type your message here...')"
              />
              <div class="d-flex justify-content-end align-items-center">
                <button class="btn btn-orange" @click="$router.go(-1)">{{ $t('Cancel') }}</button>
                <button class="btn btn-secondary btn-light-green2 ml-2" @click="send()">
                  {{ $t('Send') }}
                  <i v-if="loading" class="fa fa-spinner fa-spin ml-2"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <input
      style="visibility: hidden"
      type="file"
      ref="fileDoc"
      name="file"
      @click="uploadDocClick"
      @change="uploadDocChange"
      multiple
    />
  </div>
</template>

<script>
import { mapActions } from 'vuex'

import { objectToFormData } from '../../../../utils/index.js'

export default {
  name: 'ComposeEmail',
  data() {
    return {
      files: [],
      subject: '',
      email: this.$route.query.email || '',
      body: '',
      loading: false,
      showUploadModal: false,
    }
  },
  beforeCreate() {
    this.$i18n.add('de', require('../lang/de.json'))
  },
  computed: {
    emailReadonly() {
      return this.$route.query.reply
    },
  },
  methods: {
    ...mapActions('emailModule', ['getEmails', 'sendEmail']),
    uploadDocClick(e) {
      e.target.value = null
    },
    async send() {
      try {
        const payload = {
          to: this.email,
          subject: this.subject,
          body: this.body,
        }
        if (this.files.length) {
          payload.attachments = this.files
        }
        const formData = objectToFormData(payload)

        this.loading = true
        await this.sendEmail(formData)
        this.loading = false
        this.showGenericSuccess({
          title: this.$t('Email sent'),
          text: this.$t('Email was sent successfully!'),
        })
        this.$router.push({
          name: 'emails',
        })
      } catch (e) {
        this.loading = false
        console.error('e: ', e)
      }
    },
    uploadDocChange(e) {
      const files = e.target.files
      if (files.length) {
        this.files = [...this.files, ...files]
        this.showUploadModal = true
      }
    },
    handleRemove(file) {
      this.files = this.files.filter(_file => _file.name !== file.name)
    },
  },
}
</script>
