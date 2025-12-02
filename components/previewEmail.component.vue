<template>
  <div id="print-sec" class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div v-if="loading">
            <v-spinner></v-spinner>
          </div>
          <div v-else class="common-panel">
            <div class="panel-body panel-stretched p-2">
              <div class="d-flex justify-content-between align-items-center px-1">
                <div class="d-flex justify-content-center align-items-center">
                  <inline-svg
                    src="/assets/img/back.svg"
                    width="15px"
                    height="15px"
                    class="mr-2"
                    v-tooltip="$t('Back')"
                    style="cursor: pointer"
                    @click="$router.go(-1)"
                  />
                  <div>{{ $t('Subject') }}:</div>
                  <div class="ml-1">{{ email.subject }}</div>
                </div>
                <div class="d-flex justify-content-center align-items-center gap-2">
                  <a
                    class="btn btn-xs p-1"
                    @click="
                      $router.push({
                        name: 'compose-email',
                        query: { email: $route.query.sender, reply: true },
                      })
                    "
                  >
                    <i class="fa fa-reply" v-tooltip="$t('Reply')" />
                  </a>
                  <PinDropDown
                    v-if="email.attachments && email.attachments?.length"
                    :attachments="email.attachments"
                  />
                  <a class="btn btn-xs btn-action p-1" @click="isInviteVisible = true">
                    <i class="fa fa-user-plus" v-tooltip="$t('Invite')" />
                  </a>

                  <a class="btn btn-xs btn-action p-1" v-print="'#print-sec'">
                    <i class="fa fa-print" v-tooltip="$t('Print')" />
                  </a>
                  <a class="btn btn-xs btn-action p-1" @click="handleDelete">
                    <i class="fa fa-trash" v-tooltip="$t('Delete')" />
                  </a>
                </div>
              </div>
              <div
                class="d-flex justify-content-between align-items-center px-1 py-2 mt-2 text-white"
                style="background-color: var(--color-green2)"
              >
                <div class="d-flex justify-content-center align-items-center ml-3">
                  <div>{{ $t('From') }}:</div>
                  <div class="ml-1">
                    {{ $route.query.sender }}
                  </div>
                </div>
                <div class="mr-1">{{ getFormattedDate(email.date) }}</div>
              </div>
            </div>
            <textarea
              style="min-height: 350px"
              class="form-control mt-4 pl-4 bg-white"
              readonly
              rows="50"
              cols="50"
              v-model="body"
            />
          </div>
        </div>
      </div>
    </div>
    <InviteModal
      :isModalVisible="isInviteVisible"
      :canEmail="$route.query.sender"
      @close="isInviteVisible = false"
    />
  </div>
</template>

<script>
import { mapActions } from 'vuex'
import { formatDate } from '../../../../utils/index.js'
import InviteModal from '../../recruiting-search/RS-dashboard/inviteModal/InviteModal.vue'

export default {
  name: 'PreviewEmail',
  data() {
    return {
      email: {},
      loading: false,
      body: '',
      isInviteVisible: false,
    }
  },
  components: {
    PinDropDown: () => import('../pinDropDown/pinDropDown.vue'),
    InviteModal: InviteModal,
  },
  beforeCreate() {
    this.$i18n.add('de', require('../lang/de.json'))
  },
  async mounted() {
    this.loading = true
    const mail = await this.getEmail({
      email: this.$route.query.email,
      message_id: this.$route.query.id,
    })
    this.email = mail
    this.body = !mail.body || mail.body === '\r\n' ? this.$t('No email body available.') : mail.body
    this.loading = false
  },
  methods: {
    ...mapActions('emailModule', ['getEmail', 'deleteEmail']),
    getFormattedDate(date) {
      return formatDate(date, 'YYYY-MM-DD')
    },
    handleDelete() {
      this.showQuestionDialog(
        'question',
        this.$i18n.translate('Delete Email'),
        this.$i18n.translate(`Are you sure you want to delete this Email?`),
        'Yes',
        'No',
        true,
        async result => {
          if (!result.value) return
          await this.deleteEmail({
            name: this.$route.query.email,
            message_id: this.$route.query.id,
          })
          this.showGenericSuccess({
            title: this.$i18n.translate('Email deleted'),
            text: this.$i18n.translate('Email deleted successfully'),
          })
          this.$router.push({ name: 'emails' })
        }
      )
    },
  },
}
</script>
