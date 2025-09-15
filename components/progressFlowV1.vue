<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section">
        <div class="main-content-block">
          <div class="settings-block">
            <div class="top-tab-block">
              <navbar></navbar>
            </div>
            <div id="accountTab" class="tab-pane in active">
              <div class="common-panel">
                <div class="panel-header">
                  <div class="border-bottom-green pb10 heading-con">
                    <div>
                      <h4 class="fleft pb10 mr-2">Progressflow</h4>
                      <img
                        src="/assets/img/progressFlow/info.svg"
                        alt="infoIcon"
                        @click="showInfo()"
                        v-if="isPFEnabled"
                        style="cursor: pointer"
                        v-tooltip="$t('Info')"
                        width="32"
                        height="32"
                      />
                    </div>
                  </div>
                  <div v-loading="$wait.is('loading')" v-if="isPFEnabled" class="docs-con">
                    <template v-if="docs.length !== 0">
                      <div class="doc" v-for="(doc, index) in docs" :key="index.toString()">
                        <span :class="{ 'right-space': index + 1 < 10 }">{{ index + 1 }}.</span>
                        <div class="d-flex flex-column w-100">
                          <el-input
                            v-model="doc.pfTitle"
                            :name="`deName${index}`"
                            :placeholder="$t('Enter the designator')"
                            :readonly="!doc.edit"
                            :class="{ 'edit-border': edit, 'edit-mode': doc.edit }"
                            :ref="`input${index}`"
                            v-validate="'required'"
                          ></el-input>
                          <span class="error-msg">{{
                            errors.first(`deName${index}`) ? $t('name is required') : ''
                          }}</span>
                        </div>
                        <!-- </el-form-item> -->
                        <!-- </el-form> -->
                        <div class="action-con">
                          <i
                            @click="moveDown(index)"
                            v-if="index + 1 !== docs.length && doc.pfId && docs[index + 1].pfId"
                            class="fa fa-arrow-down toggle-arrow"
                            v-tooltip="$t('move down')"
                          />
                          <i
                            @click="moveUp(index)"
                            v-if="index !== 0 && doc.pfId"
                            class="fa fa-arrow-up toggle-arrow"
                            v-tooltip="$t('move up')"
                          />
                          <i
                            v-if="doc.pfId"
                            @click="deleteDoc(index)"
                            class="fa fa-trash delete-icon"
                            v-tooltip="$t('delete')"
                          />
                          <i
                            @click="toggleEdit(true, index)"
                            v-if="!doc.edit"
                            class="fa fa-pencil-alt delete-icon"
                            v-tooltip="$t('edit')"
                          />
                          <i
                            @click="doc.pfId ? handleSave(index) : createNewDoc(doc.pfTitle, index)"
                            v-else
                            class="fa fa-save delete-icon"
                            v-tooltip="$t('save')"
                          />
                        </div>
                      </div>
                    </template>
                    <p v-else-if="!$wait.is('loading')" style="text-align: center; width: 100%">
                      {{ $t('No designators are added.') }}
                    </p>
                    <div class="options-con">
                      <div style="cursor: pointer" @click="addDoc">
                        <inline-svg src="/assets/img/progressFlow/plus.svg" width="20" />
                        <span class="ml-2">{{ $t('Add document') }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="explainer" v-else>
                    <h4>
                      {{
                        $t(
                          'Change the upload area of your candidates and add a list of related document designators. '
                        )
                      }}
                    </h4>
                    <p>
                      {{
                        $t(
                          'The metru document upload area  allows the candidate to upload any PDF document with any given name. The  Progressflow  offers the CI recruiter the possibility to define designators, to which the candidates upload their documents. This also limits the amount of documents a candidate can upload to the number of designators configured. '
                        )
                      }}
                    </p>
                    <p>
                      {{ $t('To enable this feature, please contact metru via email:')
                      }}<a href="mailto:sales@metru.io">sales@metru.io</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
export default {
  name: 'progressFlow',
  data() {
    return {
      docs: [],
      dbDocs: [],
      edit: false,
      rules: {
        nameDes: [{ required: true, message: this.$t('name is required') }],
      },
    }
  },
  async mounted() {
    try {
      this.$wait.start('loading')
      await this.getDocs()
      this.$wait.end('loading')
    } catch (e) {
      e.response
    }
  },
  components: {
    navbar: () => import('./navbar.component.vue'),
  },
  computed: {
    ...mapGetters('adminPanelModule', ['companyInfo']),
    ...mapGetters('pfModule', ['pfDocs']),
    isDocWithoutNames() {
      return this.docs.some(doc => doc.pfTitle === '')
    },
    isUnsavedDoc() {
      return this.docs.some(doc => !doc.pfId)
    },
    isPFEnabled() {
      return this.companyInfo?.progressFlowEnabled
    },
  },
  watch: {
    pfDocs(newVal) {
      let withEditState = [...newVal]
      withEditState.forEach(doc => (doc.edit = false))
      let sorted = withEditState.sort((a, b) => a.pfSLNo - b.pfSLNo)
      let string = JSON.stringify(newVal)
      this.dbDocs = JSON.parse(string)
      this.docs = sorted
    },
  },
  methods: {
    ...mapActions('pfModule', ['getDocs', 'updateDoc', 'createDoc', 'reorderDoc']),
    isDocWithSameName(title) {
      console.log('dbDocs: ', this.dbDocs)
      return this.dbDocs.some(doc => doc.pfTitle === title)
    },
    toggleEdit(status, index) {
      this.docs[index].edit = status
      this.docs = [...this.docs]

      if (status) this.$refs['input' + index][0].focus()
      else this.$refs['input' + index][0].blur()
    },
    async handleSave(index) {
      let title = this.docs[index].pfTitle
      console.log('title: ', title)
      let isValidated = await this.$validator.validate(`deName${index}`)
      if (!isValidated) return
      if (this.isDocWithSameName(title)) {
        this.showGenericWarning({
          title: 'Designator already in use',
          text: 'Designator with same name already in use',
        })
        return
      }
      try {
        this.$wait.start('loading')
        await this.updateDoc({
          pfTitle: title,
          pfId: this.docs[index].pfId,
          pfSLNo: this.docs[index].pfSLNo,
        })
        await this.getDocs()
        this.$wait.end('loading')
      } catch (e) {
        console.log('e: ', e)
      }
    },
    async addDoc() {
      if (this.isDocWithoutNames) {
        this.showGenericWarning({
          title: 'Designator already added',
          text: 'please fill the already added designator before adding new.',
        })
        return
      }
      if (this.isUnsavedDoc) {
        this.showGenericWarning({
          title: 'Designator already added',
          text: 'please save the already added designator before adding new.',
        })
        return
      }
      this.docs.push({ pfTitle: '', edit: true })
      let lastIndex = this.docs.length - 1
      setTimeout(() => {
        this.$refs['input' + lastIndex][0].focus()
      }, 250)
    },
    async createNewDoc(title, index) {
      let isValidated = await this.$validator.validate(`deName${index}`)
      if (!isValidated) return
      if (this.isDocWithSameName(title)) {
        this.showGenericWarning({
          title: 'Designator already in use',
          text: 'Designator with same name already in use',
        })
        return
      }
      try {
        this.$wait.start('loading')
        await this.createDoc({ pfTitle: title })
        await this.getDocs()
        this.$wait.end('loading')
      } catch (e) {
        console.log('e: ', e)
      }
    },
    async deleteDoc(index) {
      try {
        this.$wait.start('loading')
        await this.updateDoc({
          pfTitle: this.docs[index].pfTitle,
          pfId: this.docs[index].pfId,
          pfSLNo: this.docs[index].pfSLNo,
          isDelete: true,
        })
        await this.getDocs()
        this.$wait.end('loading')
      } catch (e) {
        let error = e.response
        if (
          error.data === 'Progress flow id with file exist in candidate record' &&
          error.status === 403
        ) {
          this.showGenericError({
            title: this.$t('Designator in use'),
            text: this.$t(
              'This designator has documents uploaded by candidates, delete documents attached to this designator before deleting.'
            ),
          })
        }
        this.$wait.end('loading')
      }
    },
    async moveUp(index) {
      let docToBeMoved = this.docs[index]
      let movedWith = this.docs[index - 1]
      this.$wait.start('loading')
      await this.reorderDoc({
        pfId_1: docToBeMoved.pfId,
        pfSLNo_1: movedWith.pfSLNo,
        pfId_2: movedWith.pfId,
        pfSLNo_2: docToBeMoved.pfSLNo,
      })
      await this.getDocs()
      this.$wait.end('loading')
    },
    async moveDown(index) {
      let docToBeMoved = this.docs[index]
      let movedWith = this.docs[index + 1]
      this.$wait.start('loading')
      await this.reorderDoc({
        pfId_1: docToBeMoved.pfId,
        pfSLNo_1: movedWith.pfSLNo,
        pfId_2: movedWith.pfId,
        pfSLNo_2: docToBeMoved.pfSLNo,
      })
      await this.getDocs()
      this.$wait.end('loading')
    },
    async exitEdit() {
      this.docs.forEach(doc => (doc.edit = false))
      this.docs = [...this.docs]
      this.$wait.start('loading')
      await this.getDocs()
      this.$wait.end('loading')
      this.edit = false
    },
    showInfo() {
      this.showGenericInfo({
        title:
          'Change the upload area of your candidates and add a list of related document designators. ',
        btnColor: '#35A49D',
        imgUrl: '/assets/img/progressFlow/infoIcon.svg',
        text: 'The metru document upload area allows the candidate to upload any PDF document with any given name. The Progressflow offers the CI recruiter the possibility to define designators, to which the candidates upload their documents. This also limits the amount of documents a candidate can upload to the number of designators configured.',
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.heading-con {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.right-space {
  margin-right: 8px;
}

.edit-con {
  .edit-pf {
    color: $color-orange;
    font-size: 1.3rem;
    cursor: pointer;
  }
}

.docs-con {
  padding: 20px 15px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: flex-start;
  justify-content: center;
  // border: 2px solid red;

  .options-con {
    width: 100%;
    padding-left: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}

.doc {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: nowrap;
  .error-msg {
    font-size: 12px;
    color: red;
    font-weight: 500;
  }
  .toggle-arrow {
    color: $color-orange;
    font-size: 1.3rem;
    cursor: pointer;
  }
  .delete-icon {
    color: $color-blue2;
    font-size: 1.3rem;
    cursor: pointer;
  }

  span {
    color: $color-gray9;
    font-size: 1rem;
    font-weight: 700;
  }

  ::v-deep .edit-border .el-input__inner {
    -webkit-appearance: none;
    background-color: #ffffff;
    background-image: none;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    box-sizing: border-box;
    color: #606266;
    display: inline-block;
    font-size: inherit;
    height: 40px;
    line-height: 40px;
    outline: none;
    padding: 0 15px;
  }

  ::v-deep .edit-mode .el-input__inner {
    border: 1.5px solid !important;
  }

  .action-con {
    // // border: 1px solid;
    // text-align: right;
    min-width: 100px;
    margin-left: 10px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: nowrap;
  }
}

.explainer {
  h4 {
    font-size: 18px;
    margin: 1rem 0rem;
    font-weight: 700;
    line-height: 21.6px;
  }
  p {
    font-weight: 400;
    font-size: 16px;
    margin: 1rem 0rem;
    line-height: 19.2px;
  }

  a {
    color: $color-green2;
    margin-left: 10px;
    &:hover {
      color: $color-green2;
    }
  }
}
</style>
