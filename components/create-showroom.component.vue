<template>
  <div class="main-wrapper">
    <div>
      <div class="common-panel">
        <div class="panel-header clearfix">
          <h4 class="border-bottom-green">{{ $t('Create New Showroom') }}</h4>
        </div>

        <div class="panel-body">
          <div class="d-flex flex-row">
            <div class="w-50">
              <h3>{{ $t('Showroom Title') }}</h3>
            </div>
          </div>

          <div class="row">
            <div class="col">
              <div :class="`form-group ${errors.has(`jobcode-title`) ? 'has-error' : ''}`">
                <input
                  :placeholder="$t('Enter Showroom title')"
                  name="showroomTitle"
                  v-model="showroom.showroomTitle"
                  v-validate="'required|max:50'"
                  class="form-control"
                  type="text"
                  autocomplete="on"
                />
                <span>{{ parseErrorMsg(errors.first('jobcode-title')) }}</span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-row">
            <div class="w-50">
              <h3>{{ $t('Access information') }}</h3>
              <p>{{ $t('Enter the details to access the showroom') }}</p>
            </div>
            <div class="w-50 mt-4">
              <p class="d-inline mr-3">{{ $t('Public Showroom') }}</p>
              <el-switch
                v-model="showroom.linkTypePublic"
                @change="confirmShowroomType"
                :active-text="$t(`ON`)"
                :inactive-text="$t(`OFF`)"
              />
            </div>
          </div>

          <div class="row">
            <div class="col">
              <div :class="`form-group ${errors.has(`jobcode-title`) ? 'has-error' : ''}`">
                <p>{{ $t('First name') }}</p>
                <input
                  :placeholder="$t('Enter first name')"
                  name="firstname"
                  v-model="showroom.targetFirstName"
                  v-validate="'required|max:50'"
                  class="form-control"
                  type="text"
                  autocomplete="on"
                  :disabled="showroom.linkTypePublic"
                />
                <span>{{ parseErrorMsg(errors.first('jobcode-title')) }}</span>
              </div>
            </div>
            <div class="col">
              <div :class="`form-group ${errors.has(`jobcode-title`) ? 'has-error' : ''}`">
                <p>{{ $t('Last name') }}</p>
                <input
                  :placeholder="$t('Enter last name')"
                  name="lastname"
                  v-model="showroom.targetLastName"
                  v-validate="'required|max:50'"
                  class="form-control"
                  type="text"
                  autocomplete="on"
                  :disabled="showroom.linkTypePublic"
                />
                <span>{{ parseErrorMsg(errors.first('jobcode-title')) }}</span>
              </div>
            </div>
            <div class="col">
              <div :class="`form-group ${errors.has(`jobcode-title`) ? 'has-error' : ''}`">
                <p>{{ $t('Company') }}</p>
                <input
                  :placeholder="$t('Enter company')"
                  name="companyname"
                  v-model="showroom.targetCompanyName"
                  v-validate="'required|max:50'"
                  class="form-control"
                  type="text"
                  autocomplete="on"
                  :disabled="showroom.linkTypePublic"
                />
                <span>{{ parseErrorMsg(errors.first('jobcode-title')) }}</span>
              </div>
            </div>
            <div class="col">
              <div :class="`form-group ${errors.has(`jobcode-title`) ? 'has-error' : ''}`">
                <p>{{ $t('Email') }}</p>
                <input
                  :placeholder="$t('Enter email')"
                  name="email"
                  v-model="showroom.targetEmail"
                  v-validate="'required|email|max:50'"
                  class="form-control"
                  type="text"
                  autocomplete="on"
                  :disabled="showroom.linkTypePublic"
                />
                <span>{{ parseErrorMsg(errors.first('jobcode-title')) }}</span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-row mt-5">
            <div class="w-50">
              <h3>{{ $t('General Freelancer Information') }}</h3>
              <p>{{ $t('Select the application information, that you want to share') }}</p>
            </div>
            <div class="w-50 mt-4">
              <el-switch
                @change="toggleAllShareCandInfo"
                v-model="toggleShareCandInfo"
                :disabled="showroom.linkTypePublic"
                :active-text="$t(`Select All`)"
                :inactive-text="$t(`Select None`)"
              />
            </div>
          </div>

          <div class="row">
            <div class="col-md-2 col-sm-3" v-for="(val, key) of shareCandInfo" :key="`info-${key}`">
              <el-checkbox
                @change="toggleShareCandInfoSwitch"
                v-model="shareCandInfo[key]"
                :disabled="showroom.linkTypePublic"
                class="mt-3 text-capitalize text-bold"
                >{{ $t(formatModalText(key)) }}</el-checkbox
              >
            </div>
          </div>

          <div class="d-flex flex-row mt-5">
            <div class="w-50">
              <h3>{{ $t('Dossier information') }}</h3>
              <p>{{ $t('Select the candidate dossier information, that you want to share') }}</p>
            </div>
            <div class="mt-4 w-50">
              <el-switch
                @change="toggleAllShareCandProfile"
                v-model="toggleShareCandProfile"
                :disabled="showroom.linkTypePublic"
                :active-text="$t(`Select All`)"
                :inactive-text="$t(`Select None`)"
              />
            </div>
          </div>

          <div class="row">
            <div
              class="col-md-2 col-sm-3"
              v-for="(val, key) of shareCandProfile"
              :key="`info-${key}`"
            >
              <el-checkbox
                @change="toggleShareCandProfileSwitch"
                v-model="shareCandProfile[key]"
                :disabled="showroom.linkTypePublic"
                class="mt-3 text-capitalize text-bold"
                >{{ $t(formatModalText(key)) }}</el-checkbox
              >
            </div>
          </div>
        </div>
      </div>

      <div class="common-panel">
        <div class="panel-header clearfix">
          <h4 class="border-bottom-green">{{ $t('Candidate Selection') }}</h4>
        </div>

        <div class="panel-body">
          <p>{{ $t('Choose your candidates for the showroom') }}</p>
          <el-select
            class="mb-2"
            v-model="selectedJobCode"
            :placeholder="$t('Select a Jobcode')"
            @change="onJobCodeChange"
          >
            <el-option
              v-for="(item, index) in candidateSelections
                .map(cand => cand.Application[0].jobCodeTitle)
                .filter(
                  (title, index, self) =>
                    typeof title !== 'undefined' && self.indexOf(title) === index
                )"
              :key="index"
              :label="$t(`${item}`)"
              :value="item"
            ></el-option>
          </el-select>
          <div class="candidates-list">
            <div
              v-for="candidate in filteredCandidateSelections"
              :key="candidate._id"
              class="candidate d-flex flex-row align-items-center justify-content-between mb-1"
              :class="{ selected: candidate.selected }"
            >
              <div class="d-flex flex-row align-items-center">
                <img
                  width="35"
                  src="https://png.pngtree.com/png-clipart/20190924/original/pngtree-user-vector-avatar-png-image_4830521.jpg"
                />
                <p class="d-inline ml-4 mr-2 mb-0">
                  {{ candidate.User[0].firstName }} {{ candidate.User[0].lastName }}
                </p>
                |
                <p class="d-inline ml-2 mb-0">
                  JobCode: {{ candidate.Application[0].jobCodeTitle }}
                </p>
              </div>
              <div>
                <el-checkbox
                  v-model="candidate.selected"
                  class="mr-3 mb-0 text-capitalize text-bold"
                ></el-checkbox>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="common-panel" v-if="candidateSelections.filter(cand => cand.selected).length">
        <div class="panel-header clearfix">
          <h4 class="border-bottom-green">{{ $t('Check Selection') }}</h4>
        </div>

        <div class="panel-body">
          <p>{{ $t('Review your candidate selection') }}</p>
          <div class="candidates-list">
            <div
              v-for="candidate in candidateSelections.filter(cand => cand.selected)"
              :key="candidate._id"
              class="candidate d-flex flex-row align-items-center justify-content-between mb-1"
              :class="{ selected: candidate.selected }"
            >
              <div class="d-flex flex-row align-items-center">
                <img
                  width="35"
                  src="https://png.pngtree.com/png-clipart/20190924/original/pngtree-user-vector-avatar-png-image_4830521.jpg"
                />
                <p class="d-inline ml-4 mr-2 mb-0">
                  {{ candidate.User[0].firstName }} {{ candidate.User[0].lastName }}
                </p>
                |
                <p class="d-inline ml-2 mb-0">
                  JobCode: {{ candidate.Application[0].jobCodeTitle }}
                </p>
              </div>
              <div class="d-flex flex-row align-items-center">
                <el-checkbox
                  v-model="candidate.selected"
                  class="mr-3 mb-0 text-capitalize text-bold"
                ></el-checkbox>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="job-code-bottom-box common-panel">
        <div class="panel-body panel-bottom-actions">
          <h3>{{ $t('Link to the Showroom') }}</h3>
          <p>{{ $t('Use the link below to share the showroom') }}.</p>
          <div class="clearfix mt10">
            <a v-if="showroomId" :href="getUrlString" target="_blank" class="pull-left">{{
              getUrlString
            }}</a>
            <p v-else>{{ $t('Click on "Create" in order to generate a link') }}.</p>
            <button
              class="btn btn-secondary pull-right"
              :disabled="$wait.any"
              v-tooltip="$wait.any ? 'Please wait' : ''"
              v-clipboard:copy="getUrlString"
              v-clipboard:success="copied"
            >
              {{ $t('Copy Showroom URL') }}
            </button>
          </div>
          <div class="clearfix mt10">
            <div class="pull-left">
              <a class="btn btn-orange" @click="goBack">{{ $t('Cancel') }}</a>
            </div>
            <div class="pull-right">
              <button
                class="btn btn-purple ml10"
                :disabled="
                  $wait.any || candidateSelections.filter(cand => cand.selected).length === 0
                "
                v-tooltip="$wait.any ? 'Please wait' : ''"
                @click="save"
              >
                <v-spinner
                  spinner-type="v-spinner--btn-icon"
                  color="#fff"
                  v-if="$wait.any"
                ></v-spinner>
                {{ showroomId ? $t('Save') : $t('Create') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions, mapState } from 'vuex'
// import { uuid, createFormData, isEmpty } from '@/utils'
import candidateManagementService from '@/api/candidate-management.service'
import showroomService from '@/api/showroom.service'
import { capitalize } from '../../../../utils'
// import Config from '@/config'
export default {
  name: 'job-code-form',
  props: {
    bookingId: {
      type: String
    }
  },
  data() {
    return {
      toggleShareCandInfo: false,
      toggleShareCandProfile: false,
      selectedJobCode: '',
      showroomId: '',
      showroom: {
        showroomTitle: '',
        targetFirstName: '',
        targetLastName: '',
        targetCompanyName: '',
        targetEmail: '',
        linkTypePublic: false
      },
      shareCandInfo: {
        name: false,
        email: false,
        phoneNumber: false,
        videoInterview: false,
        address: false,
        graduation: false
      },
      shareCandProfile: {
        profileVideo: false,
        skills: false,
        practicalExperiences: false,
        education: false,
        certificates: false,
        languages: false,
        profileImage: false,
        precire: false
      },
      candidateSelections: [],
      filteredCandidateSelections: []
    }
  },
  created() {
    this.$i18n.add('en', require('../showroom/lang/en.json'))
    this.$i18n.add('de', require('../showroom/lang/de.json'))
    this.$i18n.add('fr', require('../showroom/lang/fr.json'))
    document.addEventListener('click', this.documentClick)
  },
  destroyed() {
    // important to clean up!!
    document.removeEventListener('click', this.documentClick)
  },
  computed: {
    ...mapGetters('adminPanelModule', ['companyInfo']),
    ...mapActions('adminPanelModule', ['getCompanyInfo']),
    getUrlString() {
      let string = window.location.origin + '/showroom?id=' + this.showroomId
      return string
    }
  },
  beforeMount() {
    candidateManagementService
      .getBothCandidateList(null, {
        companyId: this.companyInfo._id
      })
      .then(res => {
        // Filter out candidate entries without any attached applications 
        this.candidateSelections = res
          .map(cand => ({ ...cand, selected: false }))
          .filter(cand => cand.Application.length)

        //Create multiple entries for candidates with multiple applications.
        this.candidateSelections.forEach((cand, index, self) => {
          if (cand.Application.length > 1) {
            let arr = []
            cand.Application.forEach(application => {
              arr.push({ ...cand, Application: [application] })
            })
            self.splice(index, 1)
            self.splice(index, 0, ...arr)
          }
        })

        //Filter out candidates with no jobcode titles
        this.candidateSelections = this.candidateSelections.filter(cand => cand.Application[0].jobCodeTitle)

        this.filteredCandidateSelections = this.candidateSelections
      })
  },
  watch: {
    showroomId: function(newProps) {
      this.save()
    }
  },
  methods: {
    formatModalText(val) {
      // split on uppercase letter
      let index = val.search(/[A-Z]/)
      if (index === -1) return capitalize(val)
      let str = val.replace(val[index], ` ${val[index]}`).split(' ')
      str = `${capitalize(str[0])} ${capitalize(str[1])}`
      return str
      // console.log(str)
      // return this.$i18n.translate(str)
    },
    onJobCodeChange(value) {
      this.filteredCandidateSelections = this.candidateSelections.filter(
        cand => cand.Application[0].jobCodeTitle === value
      )
    },
    save() {
      this.$wait.start('creatingLink')
      let data = { ...this.showroom, ...this.shareCandInfo, ...this.shareCandProfile }
      // let bookingIdList = this.candidateSelections.filter(cand => cand.selected).map(cand => cand.bookingId)
      // let candidateEmailList = this.candidateSelections.filter(cand => cand.selected).map(cand => cand.candidateEmail)
      let bookingIdList = this.candidateSelections
        .filter(cand => cand.selected)
        .map(cand => cand.Application[0].bookingId)
      let candidateEmailList = this.candidateSelections
        .filter(cand => cand.selected)
        .map(cand => cand.userEmail)
      let companyId = this.companyInfo._id
      let generatedLink = this.getUrlString
      data = {
        ...data,
        bookingId: bookingIdList[0],
        bookingIdList,
        candidateEmailList,
        companyId,
        generatedLink
      }
      if (this.showroomId) data.id = this.showroomId
      showroomService.createLink(data).then(res => {
        this.$wait.end('creatingLink')
        this.showroomId = res
        this.showGenericSuccess({
          title: 'Create Showroom',
          text: 'Showroom created successfully'
        })
        this.goBack()
      })
    },
    goBack() {
      this.$router.go(-1)
    },
    toggleShareCandInfoSwitch(val) {
      let enableSwitch = true
      for (let key in this.shareCandInfo) {
        if (!this.shareCandInfo[key]) enableSwitch = false
      }
      this.toggleShareCandInfo = enableSwitch

    },
    toggleAllShareCandInfo() {
      for (let key in this.shareCandInfo) {
        this.shareCandInfo[key] = this.toggleShareCandInfo
      }
    },
    toggleShareCandProfileSwitch(val) {
      let enableSwitch = true
      for (let key in this.shareCandProfile) {
        if (!this.shareCandProfile[key]) enableSwitch = false
      }
      this.toggleShareCandProfile = enableSwitch
    },
    toggleAllShareCandProfile() {
      for (let key in this.shareCandProfile) {
        this.shareCandProfile[key] = this.toggleShareCandProfile
      }
    },
    confirmShowroomType(val) {
      if (val) {
        this.showQuestionDialog(
          'question',
          this.$i18n.translate('Change showroom type'),
          this.$i18n.translate(`Are you sure you want to convert this to a public showroom`),
          'Yes',
          'No',
          true,
          result => {
            if (!result.value) this.showroom.linkTypePublic = false
            // If yes write more code here.
          }
        )
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import './create-showroom.component.scss';
</style>
