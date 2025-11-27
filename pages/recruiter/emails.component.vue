<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div class="jobmanage-page">
            <div v-if="loading">
              <v-spinner></v-spinner>
            </div>
            <div v-else class="common-panel">
              <div class="panel-header">
                <h4 class="d-flex justify-content-between align-items-center">
                  {{ !selectedSender ? $t('Incoming Overview') : $t('Inbox') }}
                  <div>
                    <button
                      v-if="selectedSender"
                      @click="$router.push({ query: {} })"
                      class="btn p-2 btn-blue mr-2"
                    >
                      {{ $t('Back') }}
                    </button>
                    <router-link class="p-2 btn btn-light-green2" to="/emails/compose-email">
                      {{ $t('Compose email') }}
                    </router-link>
                    <button class="p-2 ml-2 mr-2 btn btn-orange" @click="fetchEmails">
                      {{ $t('Reload') }}
                    </button>
                    <img
                      src="/assets/img/closeup/infoIcon.png"
                      alt="infoIcon"
                      @click="isInfoModalVisible = true"
                      style="cursor: pointer"
                      width="32"
                      height="32"
                    />
                  </div>
                </h4>
              </div>
              <div class="panel-body panel-stretched">
                <div class="table table-responsive showroom-table job-table active-table">
                  <v-client-table
                    ref="tableActive"
                    :columns="tableColumns"
                    :data="selectedSender ? senderEmails : uniqueEmails"
                    :options="table.active.options"
                    class="email__table"
                  >
                    <span
                      slot="Name"
                      slot-scope="props"
                      v-tooltip="props.row.name"
                      style="display: inline-block"
                      class="text-nowrap text-truncate w-100"
                      >{{ props.row.name }}</span
                    >
                    <span slot="Date" slot-scope="props">{{ _formatDate(props.row.date) }}</span>
                    <div
                      class="d-flex align-items-center justify-content-start"
                      slot="Status"
                      slot-scope="props"
                    >
                      <span
                        class="circle"
                        :class="{
                          blue: props.row.status === 'User',
                          green: props.row.status.includes('JC'),
                          orange: props.row.status.includes('JA'),
                        }"
                      ></span>
                      <span :style="{ fontWeight: 'bold' }">{{ props.row.status }}</span>
                    </div>

                    <button
                      slot="Invite"
                      slot-scope="props"
                      class="p-2 ml-2 btn btn-light-green2 invite-btn"
                      @click="inviteCandidate(props.row.name)"
                    >
                      {{ $t('Invite') }}
                    </button>
                    <div slot="Progress" slot-scope="props" class="text-left">
                      {{ getProgress(props.row) }}
                    </div>
                    <span
                      slot="Options"
                      slot-scope="props"
                      class="d-flex align-items-center justify-content-end"
                    >
                      <a
                        v-if="props.row.status.includes('CP')"
                        v-tooltip="$t('Open CP')"
                        class="btn btn-xs btn-action"
                      >
                        <i class="fa fa-user"></i>
                      </a>
                      <a
                        v-if="!selectedSender"
                        @click="$router.push({ query: { email: props.row.name } })"
                        class="btn btn-xs btn-action"
                        v-tooltip="$t('Open inbox')"
                      >
                        <i class="fa fa-long-arrow-alt-right"></i>
                      </a>
                      <a
                        class="btn btn-xs btn-action"
                        v-tooltip="$t('Open email')"
                        @click="
                          $router.push({
                            name: 'preview-email',
                            query: {
                              email: imapConfig.imap_email,
                              id: props.row.message_id,
                              sender: props.row.name,
                            },
                          })
                        "
                      >
                        <i class="fa fa-envelope"></i>
                      </a>
                      <a
                        class="btn btn-xs btn-action"
                        @click="handleDelete(props.row)"
                        v-tooltip="$t('Delete')"
                      >
                        <i class="fa fa-trash"></i>
                      </a>
                    </span>
                  </v-client-table>

                  <p
                    class="text-center pb15 bg-gray pt15"
                    v-if="selectedSender ? senderEmails.length === 0 : emailsList.length === 0"
                  >
                    {{ $t('You have not created any e-mails yet!') }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <InviteModal
      :isModalVisible="isModalVisible"
      :canEmail="canEmail"
      @close="isModalVisible = false"
    />
    <InfoModal v-if="isInfoModalVisible" @toggleModal="isInfoModalVisible = false" />
  </div>
</template>

<script>
import { mapActions, mapGetters, mapMutations } from 'vuex'
import emailService from '../../../api/emailClient.service'
import { formatDate } from '../../../utils'
import InviteModal from '../recruiting-search/RS-dashboard/inviteModal/InviteModal.vue'
import InfoModal from './infoModal/infoModal.vue'

export default {
  name: 'emails',
  components: {
    InviteModal,
    InfoModal,
  },
  data() {
    return {
      loading: false,
      canEmail: '',
      imapConfig: {},
      selectedSender: undefined,
      senderEmails: [],
      uniqueEmails: [],
      isInfoModalVisible: false,
      isModalVisible: false,
      table: {
        active: {
          options: {
            headings: {
              Name: this.$t('Name'),
              Date: this.$t('Date'),
              subject: this.$t('Subject'),
              Status: this.$t('Status'),
              Invite: this.$t('Invite'),
              Progress: this.$t('Progress'),
              Options: this.$t('Options'),
            },
            templates: {
              targetFirstName: function (h, row, index) {
                return row.targetFirstName + ' ' + row.targetLastName
              },
            },
            perPage: 1000,
            sortable: ['name', 'date', 'subject'],
          },
        },
      },
    }
  },
  beforeCreate() {
    this.$i18n.add('de', require('./lang/de.json'))
  },
  watch: {
    '$route.query': {
      handler(newQuery, oldQuery) {
        if (newQuery.email) {
          this.selectedSender = newQuery.email
          return
        } else if (this.emailsList.length) {
          this.uniqueEmails = this.getUniqueEmails(this.emailsList)
          this.selectedSender = undefined
        }
      },
      immediate: true,
    },
    selectedSender(newVal) {
      if (newVal) {
        this.senderEmails = this.emailsList.filter(email => email.name === newVal)
      }
    },
    emailsList(newVal) {
      if (newVal.length && this.selectedSender)
        this.senderEmails = newVal.filter(email => email.name === this.selectedSender)
    },
  },
  async mounted() {
    try {
      await this.getConfigs()
      if (!this.emailsList.length) await this.fetchEmails()
      if (this.$route.query.email && this.emailsList) {
        this.selectedSender = this.$route.query.email
        this.senderEmails = this.emailsList.filter(email => email.name === this.selectedSender)
      }
    } catch (e) {
      console.error(e)
      this.loading = false
    }
  },
  computed: {
    ...mapGetters('emailModule', ['emailsList']),
    ...mapGetters('recruiterSettingsModule', ['recrInfo']),
    tableColumns() {
      return !this.selectedSender
        ? ['Name', 'Date', 'subject', 'Status', 'Invite', 'Progress', 'Options']
        : ['Name', 'Date', 'subject', 'Options']
    },
  },
  methods: {
    ...mapActions('emailModule', ['getEmails', 'deleteEmail']),
    ...mapMutations('emailModule', ['updateEmails']),
    _formatDate: date => {
      return formatDate(date, 'YYYY-MM-DD')
    },
    inviteCandidate(email) {
      this.canEmail = email
      this.isModalVisible = true
      this.$router.push({
        query: {
          can: email,
        },
      })
    },
    getProgress(data) {
      if (data.interview_booking && Object.keys(data.interview_booking).length) {
        const info = data.interview_booking.candidateList[0]
        if (!info) return ''
        if (info.sentReminder) return this.$i18n.translate('Reminder Sent')
        if (info.interviewDone) return this.$i18n.translate('Interview Done')
        if (info.recruiterCancelled) return this.$i18n.translate('Canceled by Recruiter')
        if (info.candidateCancelled) return this.$i18n.translate('Canceled by Candidate')
        if (info.emailSent && info.emailSent.length)
          return 'email' + ' ' + info.emailSent[info.emailSent.length - 1].emailNumber
      } else ''
    },
    handleDelete(rowData) {
      this.showQuestionDialog(
        'question',
        this.$i18n.translate('Delete Email'),
        this.$i18n.translate(`Are you sure you want to delete this Email?`),
        'Yes',
        'No',
        true,
        async result => {
          if (!result.value) return
          await this.deleteEmail(rowData)
          const filteredEmails = this.emailsList.filter(
            email => email.message_id !== rowData.message_id
          )
          this.updateEmails(filteredEmails)
          this.showGenericSuccess({
            title: this.$i18n.translate('Email deleted'),
            text: this.$i18n.translate('Email deleted successfully'),
          })
        }
      )
    },
    async fetchEmails() {
      try {
        this.loading = true
        const mails = await this.getEmails()
        this.uniqueEmails = this.getUniqueEmails(mails)
        this.loading = false
      } catch (e) {
        this.loading = false
        console.error(e)
      }
    },
    getUniqueEmails(emails) {
      const uniqueEmails = emails.reduce((acc, curr) => {
        if (!acc[curr.sender]) {
          acc[curr.sender] = curr
        }
        return acc
      }, {})

      return Object.values(uniqueEmails)
    },
    async reload() {
      try {
        this.loading = true
        await this.getEmails()
        this.loading = false
      } catch (e) {
        this.loading = false
        console.error(e)
      }
    },
    async getConfigs() {
      try {
        const imap = await emailService.getIMAPConfig()
        this.imapConfig = imap
        await emailService.getSMTPConfig()
      } catch (e) {
        if (e.status === 404) {
          this.showAsyncQuestionDialog({
            icon: 'warning',
            title: this.$t('Enable Email'),
            desc: this.$t(
              'Please configure IMAP/SMTP settings under Settings > Company to enable email functionality within metru.'
            ),
            confirmBtn: 'OK',
            cancelBtn: false,
            reverse: false,
          }).then(result => {
            if (result.isConfirmed) {
              this.$router.push('recruiter-settings/company')
            } else return
          })
        }
      }
    },
  },
}
</script>

<style lang="scss">
@import './emails.component.scss';
.job-preview-page {
  .job-code-question-box {
    background: transparent;
  }
  .col-img .img {
    background: transparent;
  }
  .bg-p10 {
    padding: 5px 10px 20px !important;
  }
}
.pb15.bg-gray.pt15 {
  margin-bottom: 5px;
}

.add-product-btn {
  color: var(--color-orange) !important;
}

.category-btns {
  color: var(--color-gray7) !important;
}

.VueTables__table .btn {
  min-height: 30px !important;
  font-size: 14px !important;
}
</style>
