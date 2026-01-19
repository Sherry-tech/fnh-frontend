<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div class="inbox-page">
            <div class="top-header-block clearfix mb-0">
              <h3 class="fleft">{{ $t('Inbox') }}</h3>
              <div class="spinner-wrap">
                <v-spinner type="v-spinner--icon" v-if="$wait.is('inbox')"></v-spinner>
              </div>
            </div>
            <div
              :class="{
                'inbox-panel': filteredMessages.length > 0,
                'inbox-panel inbox-panel-blurred': filteredMessages.length === 0,
              }"
            >
              <div class="disconnected" v-if="!isWebsocketOpen()">
                <button class="refresh" @click="reconnectChat">
                  <i class="fa fa-2x fa-refresh"></i>
                </button>
              </div>
              <div class="inbox-main-box">
                <div class="left-panel">
                  <div class="top-header">
                    <div class="clearfix">
                      <button
                        :disabled="$data.$userType === 'Candidate'"
                        @click="createNewMessage()"
                        class="btn btn-primary btn-new-message"
                      >
                        {{ $t('New Message') }}
                      </button>
                      <filter-dropdown @sortMessages="sortMessages" />
                    </div>
                    <div class="filter-text" :title="$t('Filter Messages')">
                      <input
                        type="text"
                        class="form-control"
                        :placeholder="$t('Browse Messages')"
                        v-model="search"
                        v-on:input="filterList"
                      />
                      <span
                        v-if="this.search.length > 0"
                        class="fa fa-times"
                        @click="clearSearch"
                      ></span>
                    </div>
                  </div>
                  <div class="body">
                    <div v-if="filteredMessages.length > 0">
                      <div
                        id="message-list-item"
                        v-for="(message, index) in filteredMessages"
                        :class="{
                          unread: message.unreadCount > 0,
                          selected: selectedMessage === message.id,
                        }"
                        @click="messageSelectedByEmail(message.id)"
                        :key="index"
                      >
                        <div class="profile-pic">
                          <img :src="message.profilePic + '?' + new Date().getTime()" alt="User" />
                        </div>
                        <div class="message-details">
                          <div class="name">{{ message.name }}</div>
                          <div class="company">{{ message.company }}</div>
                          <div class="subject truncate">{{ message.subject }}</div>
                          <span class="date" v-tooltip="$date(message.date)">{{
                            determineDateFormat(message.date) === 'Yesterday'
                              ? 'Yesterday'
                              : $date(message.date).format(determineDateFormat(message.date))
                          }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="no-message" v-else>
                      <img src="/assets/img/empty_chat_icon.png" alt="No messages" />
                      <p>{{ $t('You have not received any messages yet') }}</p>
                    </div>
                  </div>
                </div>
                <div class="right-panel">
                  <div class="no-messages" v-if="filteredMessages.length === 0"></div>
                  <div class="top-header" v-if="filteredMessages.length > 0">
                    <div class="sender-info" v-if="selectedMessageInfo">
                      <div class="profile-pic">
                        <img
                          :src="selectedMessageInfo.profilePic + '?' + new Date().getTime()"
                          alt="User"
                        />
                      </div>
                      <div class="message-meta">
                        <div class="subject">{{ selectedMessageInfo.subject }}</div>
                        <div class="name">{{ selectedMessageInfo.name }}</div>
                        <div class="company">{{ selectedMessageInfo.company }}</div>
                      </div>
                      <div class="actions">
                        <div class="actions--loading">
                          <div v-if="$wait.is('uploadingAttachment')">
                            <v-spinner spinner-type="v-spinner--icon"></v-spinner>
                          </div>
                        </div>
                        <div class="actions--more" v-tooltip="$t('More Actions')">
                          <div class="dropdown">
                            <button
                              @click="toggleMessageMenu"
                              class="dropdownMenuButton"
                              type="button"
                              data-toggle="dropdown"
                              aria-haspopup="true"
                              aria-expanded="false"
                            >
                              <embed src="/assets/img/ico-more.svg" />
                            </button>
                            <ul
                              v-if="openMessageMenu"
                              class="dropdown-menu setting-dropdown dropdown-menu-right"
                            >
                              <li>
                                <a @click="delChatHistory" class="dropdown-item">{{
                                  $t('Delete')
                                }}</a>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <!-- <div class="actions--attach" v-tooltip="$t('Attach a file')">
                          <a @click="selectAttachment">
                            <input
                              @change="uploadFile"
                              type="file"
                              style="display: none"
                              ref="attach"
                              name="attach"
                              accept=".xlsx, .xls, image/*, .doc, .docx, .ppt, .pptx, .txt, .pdf"
                            />
                            <embed src="/assets/img/ico-attach.svg" />
                          </a>
                        </div> -->
                      </div>
                    </div>
                  </div>
                  <div class="top-header" v-else>
                    <div class="sender-info">
                      <div class="profile-pic">
                        <img
                          :src="
                            dummyMessages.selectedMessageInfo.profilePic +
                            '?' +
                            new Date().getTime()
                          "
                          alt="User"
                        />
                      </div>
                      <div class="message-meta">
                        <div class="subject">{{ dummyMessages.selectedMessageInfo.subject }}</div>
                        <div class="name">{{ dummyMessages.selectedMessageInfo.name }}</div>
                        <div class="company">{{ dummyMessages.selectedMessageInfo.company }}</div>
                      </div>
                      <div class="actions">
                        <div class="actions--loading">
                          <div v-if="$wait.is('uploadingAttachment')">
                            <v-spinner spinner-type="v-spinner--icon"></v-spinner>
                          </div>
                        </div>
                        <div class="actions--more" v-tooltip="$t('More Actions')">
                          <div class="dropdown">
                            <button
                              class="dropdownMenuButton"
                              type="button"
                              data-toggle="dropdown"
                              aria-haspopup="true"
                              aria-expanded="false"
                            >
                              <embed src="/assets/img/ico-more.svg" />
                            </button>
                            <ul class="dropdown-menu setting-dropdown dropdown-menu-right">
                              <li>
                                <a @click="delChatHistory" class="dropdown-item">{{
                                  $t('Delete')
                                }}</a>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <!-- <div class="actions--attach" v-tooltip="$t('Attach a file')">
                          <a @click="selectAttachment">
                            <input
                              @change="uploadFile"
                              type="file"
                              style="display: none"
                              ref="attach"
                              name="attach"
                              accept=".xlsx, .xls, image/*, .doc, .docx, .ppt, .pptx, .txt, .pdf"
                            />
                            <embed src="/assets/img/ico-attach.svg" />
                          </a>
                        </div> -->
                      </div>
                    </div>
                  </div>
                  <div v-if="selectedMessageInfo && $wait.is('chatMessages')" class="spinner-wrap">
                    <v-spinner spinner-type="v-spinner--icon"></v-spinner>
                  </div>
                  <div class="body" v-chat-scroll="{ always: false, smooth: true }">
                    <div v-if="filteredMessages.length === 0">
                      <div
                        class="chat-list-item"
                        v-for="(chat, index) in dummyMessages.chats"
                        :class="{
                          sender: chat.fromEmail !== fromEmail,
                          attachment: dummyMessages.chats[index].isAttachment,
                        }"
                        :key="index"
                      >
                        <div
                          v-if="selectedMessageInfo && chat.fromEmail !== fromEmail"
                          class="profile-pic"
                        >
                          <img
                            :src="selectedMessageInfo.profilePic + '?' + new Date().getTime()"
                            alt="User"
                          />
                        </div>
                        <div class="chat-meta">
                          <div class="text">
                            <a
                              :href="chat.attachmentLink"
                              class="file-preview-wrap"
                              v-if="chat.isAttachment"
                            >
                              <img
                                class="file-preview"
                                :src="chat.attachmentLink"
                                alt
                                v-if="
                                  imageExtensions.indexOf(chat.attachmentLink.split('.').pop()) > -1
                                "
                              />
                              <span
                                class="file-icon file-icon-lg"
                                :data-type="chat.attachmentLink.split('.').pop()"
                                v-else
                              ></span>
                            </a>
                            {{ chat.msgBody }}
                          </div>
                          <div class="time" v-tooltip="$date(chat.createdDate)">
                            {{
                              determineDateFormat(chat.createdDate) === 'Yesterday'
                                ? $date(chat.createdDate).calendar()
                                : $date(chat.createdDate).format(
                                    determineDateFormat(chat.createdDate)
                                  )
                            }}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="chat-list-item"
                      v-for="(chat, index) in chats"
                      :class="{
                        sender: chat.fromEmail !== fromEmail,
                        attachment: chats[index].isAttachment,
                      }"
                      :key="index"
                    >
                      <div
                        :class="{ mt45: newDays[index].isNewDay }"
                        v-if="selectedMessageInfo && chat.msgBody !== ''"
                      >
                        <p class="chats-header-day" v-if="newDays[index].isNewDay">
                          {{
                            $date(chat.createdDate).calendar(null, {
                              sameDay: '[Today]',
                              lastDay: '[Yesterday]',
                              lastWeek: '[Last] dddd',
                              sameElse: 'DD/MM/YYYY',
                            })
                          }}
                        </p>
                        <div
                          v-if="selectedMessageInfo && chat.fromEmail !== fromEmail"
                          class="profile-pic"
                        >
                          <img
                            :src="selectedMessageInfo.profilePic + '?' + new Date().getTime()"
                            alt="User"
                          />
                        </div>
                        <div class="chat-meta">
                          <div class="text">
                            <a
                              :href="chat.attachmentLink"
                              class="file-preview-wrap"
                              v-if="chat.isAttachment"
                            >
                              <img
                                class="file-preview"
                                :src="chat.attachmentLink"
                                alt
                                v-if="
                                  imageExtensions.indexOf(chat.attachmentLink.split('.').pop()) > -1
                                "
                              />
                              <span
                                class="file-icon file-icon-lg"
                                :data-type="chat.attachmentLink.split('.').pop()"
                                v-else
                              ></span>
                            </a>
                            {{ chat.msgBody }}
                          </div>
                          <div class="time" v-tooltip="$date(chat.createdDate)">
                            {{
                              determineDateFormat(chat.createdDate) === 'Yesterday'
                                ? $date(chat.createdDate).calendar()
                                : formatLocalStr(chat.createdDate)
                            }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="right-bottom-panel">
                    <textarea
                      class="common-textarea"
                      name="message"
                      id="message"
                      :placeholder="$t('Write Message...')"
                      v-model="newChatMessage"
                      v-validate="'required|max:2000'"
                    ></textarea>
                    <button
                      @click="sendChatMessage"
                      class="btn-transparent"
                      :disabled="!selectedMessageInfo || !newChatMessage"
                    >
                      {{ $t('Send') }}
                    </button>
                    <v-spinner v-if="$wait.is('sending')"></v-spinner>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal -->
    <create-message
      v-if="showNewMessagePopup"
      @closePopup="closeNewMessagePopup"
      @sendNewMessage="sendNewMessage"
    />
  </div>
</template>

<script>
import config from '@/config'
import { mapGetters, mapActions } from 'vuex'
import { compareValues, getCookieValue, getTimezone } from '../../utils'

export default {
  name: 'inboxPage',
  components: {
    'create-message': () =>
      import('@/components/shared/create-message-popup/create-message.component.vue'),
    'filter-dropdown': () => import('./filter-dropdown.component.vue'),
  },
  data() {
    return {
      attachment: null,
      openMessageMenu: false,
      imageExtensions: ['jpg', 'jpeg', 'bmp', 'png', 'gif', 'tif'],
      defaultProfilePic: config.DEFAULT_PROFILE_PIC,
      selectedMessage: null,
      selectedMessageInfo: null,
      receiverAvatar: null,
      senderAvatar: null,
      toEmail: '',
      search: '',
      roomMembers: [],
      allMessages: [],
      filteredMessages: [],
      chatInstance: null,
      chats: [],
      newChatMessage: '',
      newMessageReceiver: null,
      showNewMessagePopup: false,
      queryParamEmail: null,
      recrEmail: '',
    }
  },
  computed: {
    ...mapGetters('inboxModule', ['messages']),
    ...mapActions('inboxModule', [
      'getChatGroupList',
      'getChatHistory',
      'deleteChatGroup',
      'attachFile',
      'seenChatFlag',
    ]),
    fromEmail: function () {
      return this.$data.$userEmail
    },
    newDays: function () {
      // this function compares the dates inside each chat messages and based on that determine if it is a new day or not.
      // We can use this info to group same day messages.
      let lastDate = null
      const newChats = this.chats.slice()
      this.chats.map((c, i) => {
        if (lastDate !== this.$date(c.createdDate).format('DD/MM/YYYY')) {
          // when newDay becomes true, use this to add an attr in the chat element
          newChats[i].isNewDay = true
        }
        lastDate = this.$date(c.createdDate).format('DD/MM/YYYY')
      })

      return newChats
    },
    dummyMessages: function () {
      return {
        selectedMessageInfo: {
          id: 'metrub3@mailinator.com',
          unreadCount: 0,
          subject: 'Important Message',
          userEmail: 'metrub3@mailinator.com',
          roomMembers: ['jupiterbarua@gmail.com', 'metrub3@mailinator.com'],
          name: 'MarcFynn Sieberns',
          company: 'Motion TV Pictures',
          profilePic: '/assets/img/dummy-recruiter.png',
          date: 1541071024741,
        },
        chats: [
          {
            id: '5bdae065b4ff826ebdff826e',
            fromEmail: 'j@gmail.com',
            isAttachment: false,
            msgBody: 'Hello',
            createdDate: 1541070949438,
          },
          {
            id: '5bdae0b0b4ff826ebfff826e',
            fromEmail: this.$data.$userEmail,
            isAttachment: false,
            msgBody: 'Hi, How are you doing? Long time no see!',
            createdDate: 1541071024895,
          },
          {
            id: '5bdae0b0b4ff826ebfff82uu',
            fromEmail: this.$data.$userEmail,
            isAttachment: false,
            msgBody: 'Is everything alright?',
            createdDate: 1541071024895,
          },
        ],
      }
    },
  },
  beforeCreate() {
    this.$i18n.add('en', require('./lang/en.json'))
    this.$i18n.add('de', require('./lang/de.json'))
    this.$i18n.add('fr', require('./lang/fr.json'))
  },
  watch: {
    $route() {
      // currently, this has issues like disconnecting already connected chat. Need to find a better solution
      //  this.reconnectChat()
    },
  },
  beforeMount() {
    this.inboxInit()
  },
  // mounted() {
  //   this.recrEmail = this.$route.query && this.$route.query.email
  // },
  methods: {
    inboxInit: function () {
      const me = this
      this.getMessages().then(response => {
        this.sortMessages('date', 'desc')

        if (this.$route.query.email) {
          this.queryParamEmail = decodeURIComponent(this.$route.query.email)
        } else {
          this.selectLatestMessage()
        }

        if (this.queryParamEmail) {
          this.messageSelectedByEmail(this.queryParamEmail)
        }

        this.getChat()

        this.chatInstance = this.$chat
        const websocket = this.chatInstance.ws
        websocket.onopen = () => {
          if (this.toEmail) {
            this.chatInstance.join(this.toEmail, this.roomMembers)
          }
        }

        websocket.onmessage = event => {
          const message = JSON.parse(event.data)
          if (message.msg) {
            this.$chat.receive({
              fromEmail: message.username,
              recipient: message.recev,
              isMsg: true,
            })

            this.$wait.end('sending')
            this.getChat(false)
            this.getMessages().then(() => {
              this.sortMessages('date', 'desc')

              if (this.newMessageReceiver) {
                if (message.recev.indexOf(this.newMessageReceiver) > -1) {
                  this.messageSelectedByEmail(this.newMessageReceiver)
                  this.showNewMessagePopup = false
                  this.newMessageReceiver = null
                }
              }
            })

            if (message.username !== this.fromEmail) {
              this.notification(`New message from ${message.username}`, {
                action: {
                  text: this.$i18n.translate('View Message'),
                  onClick: function () {
                    me.$router.push(`/chat?email=${message.username}`)
                  },
                },
              })
            }

            this.newChatMessage = null
          }
        }
      })
    },
    getMessages: function () {
      return new Promise(resolve => {
        this.$store.dispatch('inboxModule/getChatGroupList', [this.fromEmail]).then(response => {
          const userList = []

          const getUnseenCount = (messageIndex, seenByEmail) => {
            let count = 0
            if (response[messageIndex].unseen.length) {
              response[messageIndex].unseen.map((seenBy, u) => {
                seenBy._id.seenBy.map(seenByUserEmail => {
                  if (seenByUserEmail.userEmail === seenByEmail) {
                    count = seenBy.count
                  }
                })
              })
            }
            return count
          }

          const getUsers = (message, messageIndex, user) => {
            if (user.userEmail !== this.fromEmail && userList.indexOf(user.userEmail) < 0) {
              userList.push(user.userEmail)

              return {
                id: user.userEmail,
                unreadCount: getUnseenCount(messageIndex, user.userEmail),
                subject: message.firstSub,
                userEmail: user.userEmail,
                roomMembers: message.roomMembers,
                name: user.userFirstName + ' ' + user.userLastName,
                company: user.companyName ? user.companyName : null,
                profilePic: user.userProfilePic ? user.userProfilePic : this.defaultProfilePic,
                date: new Date(message.lastDateTime.$date).getTime(),
              }
            } else {
              return null
            }
          }

          const users = []

          response.map((item, index) => {
            item.room.map((room, roomIndex) => {
              room._id.toEmail.map((user, userIndex) => {
                const userDetails = getUsers(room, index, user)
                if (userDetails !== null) {
                  users.push(userDetails)
                }
              })
            })
          })

          this.allMessages = users.slice()

          this.filterList()

          resolve(this.allMessages)
        })
      })
    },
    convertTimezone: function (date, timeZone) {
      return date.toLocaleString(getCookieValue('lang'), {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
      })
    },
    formatLocalStr: function (time) {
      return this.convertTimezone(new Date(time), getTimezone())
    },
    getChat: function (loading = true) {
      if (this.roomMembers.length === 0) return
      if (loading) {
        this.$wait.start('chatMessages')
      }
      this.$store
        .dispatch('inboxModule/getChatHistory', this.roomMembers)
        .then(response => {
          this.$wait.end('chatMessages')

          this.chats = response.map((c, index) => {
            return {
              id: c._id.$oid,
              fromEmail: c.fromEmail,
              isAttachment: c.attachment,
              attachmentLink: c.attachLink,
              msgBody: c.message,
              createdDate: new Date(c.serverDateTime.$date).getTime(),
            }
          })
          this.chats = this.chats.reverse()

          const chat = this.$chat
          chat.join(this.toEmail, this.roomMembers)

          this.$store.dispatch('inboxModule/seenChatFlag', this.roomMembers)
        })
        .catch(e => {
          this.$wait.end('chatMessages')
        })
    },
    selectLatestMessage: function () {
      const latestMessageID = this.filteredMessages.length && this.filteredMessages[0].id
      this.messageSelectedByEmail(latestMessageID)
    },
    createNewMessage: function () {
      this.showNewMessagePopup = true
    },
    closeNewMessagePopup: function () {
      this.showNewMessagePopup = false
    },
    sortMessages: function (sortBy) {
      if (sortBy === 'unread') {
        this.filteredMessages.sort(compareValues('unread', 'desc'))
      } else if (sortBy === 'read') {
        this.filteredMessages.sort(compareValues('unread', 'asc'))
      } else {
        this.filteredMessages.sort(compareValues('date', 'desc'))
      }
    },
    clearSearch: function () {
      this.search = ''
      this.filterList()
    },
    filterList: function () {
      if (this.search.length > 0) {
        const validFilterKeys = ['name', 'company', 'subject', 'userEmail']

        this.filteredMessages = this.allMessages.filter((item, index) => {
          return validFilterKeys.find((validFilterKey, keyIndex) => {
            if (item[validFilterKey]) {
              const stringToSearchIn = item[validFilterKey].toString().toLowerCase()
              const searchedQuery = this.search.toLowerCase()

              return stringToSearchIn.indexOf(searchedQuery) > -1
            }
          })
        })
      } else {
        this.filteredMessages = this.allMessages.slice()
      }
    },
    determineDateFormat(date) {
      const messageDate = this.$date(date).endOf('day')
      const currentDate = this.$date(new Date()).endOf('day')

      const diff = currentDate.diff(messageDate, 'days')

      if (diff < 1) {
        return 'HH:mm'
      } else if (diff === 1) {
        return 'Yesterday'
      } else if (diff > 1 && diff <= 7) {
        return 'dddd'
      } else {
        return 'YYYY-MM-DD'
      }
    },
    // selectAttachment() {
    //   const elInput = this.$refs.attach
    //   elInput.click()
    //   elInput.value = null
    // },
    // uploadFile(e) {
    //   var file = e.target.files[0]

    //   if (file.size < 20 * 1024 * 1024) {
    //     this.attachment = {
    //       fileName: file.name,
    //       file: new File([file], file.name, {
    //         type: file.type,
    //       }),
    //     }

    //     this.sendFile(this.attachment)
    //   } else {
    //     this.attachmentError('The file is too big. Please attach a file less than 20 MB')
    //     this.attachment = null
    //   }
    // },
    // sendFile(attachfile) {
    //   const formData = new FormData()
    //   formData.append('roomMembers', this.roomMembers.toString())
    //   formData.append('attachfile', attachfile.file)
    //   formData.append('clientDate', new Date().toISOString())

    //   this.$wait.start('uploadingAttachment')
    //   this.$store
    //     .dispatch('inboxModule/attachFile', {
    //       formData,
    //     })
    //     .then(response => {
    //       this.$chat.send({
    //         attachBool: true,
    //         message: response.attachmentLink,
    //         isMsg: true,
    //         datetime: new Date(),
    //       })
    //       this.$wait.end('uploadingAttachment')
    //     })
    //     .catch(e => {
    //       this.$wait.end('uploadingAttachment')
    //     })
    // },
    messageSelectedByEmail: function (email) {
      this.selectedMessageInfo = this.allMessages.find((message, index) => {
        if (message.userEmail === email) {
          this.filteredMessages[index].unread = false
        }
        return message.userEmail === email
      })
      if (this.selectedMessageInfo) {
        this.selectedMessage = this.selectedMessageInfo.id
        this.toEmail = this.selectedMessageInfo.userEmail
        this.roomMembers = this.selectedMessageInfo.roomMembers
        this.getChat()
      }
    },
    reconnectChat: function () {
      this.$chat.reconnect()
      this.inboxInit()
    },
    sendChatMessage: function () {
      this.$wait.start('sending')
      this.$chat.send({
        message: this.newChatMessage,
        isMsg: true,
        datetime: new Date(),
      })
    },
    sendNewMessage: function ({ toEmail, message, isMsg, subject }) {
      const chat = this.$chat
      chat.join(toEmail, [this.fromEmail, toEmail])

      this.newMessageReceiver = toEmail

      this.$chat.send({
        message,
        isMsg,
        subject,
        datetime: new Date(),
      })
    },
    delChatHistory: function () {
      this.$swal({
        title: this.$i18n.translate('Delete Chat History?'),
        text: this.$i18n.translate('Are you sure you want to delete this chat history?'),
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#35A49D',
        cancelButtonColor: '#FABC60',
        confirmButtonText: this.$i18n.translate('Yes'),
        cancelButtonText: this.$i18n.translate('Cancel'),
        reverseButtons: true,
      }).then(result => {
        if (result.value) {
          this.$wait.start('chatMessages')
          this.$store
            .dispatch('inboxModule/deleteChatGroup', this.roomMembers)
            .then(response => {
              this.$wait.end('chatMessages')
              this.chats = []
              this.toEmail = null
              this.showGenericSuccess({
                icon: 'success',
                title: this.$i18n.translate('Success'),
                text: this.$i18n.translate('The chat was successfully deleted!'),
              })

              this.removeDeletedItem()
            })
            .catch(e => {
              this.$wait.end('chatMessages')
            })
        }
      })
    },
    removeDeletedItem: function () {
      for (let i = this.allMessages.length - 1; i >= 0; --i) {
        if (this.allMessages[i].id === this.selectedMessage) {
          this.allMessages.splice(i, 1)
        }
      }

      for (let i = this.filteredMessages.length - 1; i >= 0; --i) {
        if (this.filteredMessages[i].id === this.selectedMessage) {
          this.filteredMessages.splice(i, 1)
        }
      }

      this.selectedMessage = null
      this.selectedMessageInfo = null
    },
    toggleMessageMenu: function () {
      this.openMessageMenu = !this.openMessageMenu
    },
    isWebsocketOpen: function () {
      if (this.$chat.ws) {
        return this.$chat.ws.readyState === 1
      }
    },
    attachmentError: function (text) {
      this.showGenericError({
        icon: 'error',
        title: this.$i18n.translate('Error'),
        text,
      })
    },
  },
}
</script>

<style lang="scss" scoped>
@import 'inbox.component.scss';
</style>
