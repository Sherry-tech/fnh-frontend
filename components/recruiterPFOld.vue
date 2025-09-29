<template>
  <div class="main-wrapper">
    <div class="container-common">
      <div class="main-section clearfix">
        <div class="main-content-block">
          <div class="top-header-block clearfix mb-4 custom-padding">
            <h3 class="m-0 heading">
              {{ $t('Progressflow') }}
            </h3>
          </div>
          <div class="top-header-block main-con">
            <div class="search-con mb-4">
              <h3 class="heading grey">
                {{ $t('Candidates activity') }}
              </h3>
              <el-input
                :placeholder="$t('Search candidates by email')"
                prefix-icon="el-icon-search"
                v-model="searchEmail"
                id="search"
              />
            </div>

            <div class="table-con">
              <template v-if="$wait.is('loading') && tableData.length === 0 && !initialFetch">
                <skeleton-loader></skeleton-loader>
              </template>

              <el-table
                v-else-if="tableData.length !== 0"
                :data="tableData"
                style="min-width: 700px"
              >
                <el-table-column :label="$t('Name')" align="center">
                  <template slot-scope="scope">
                    <span>{{ scope.row.firstName + ' ' + scope.row.lastName }}</span>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('Email')" prop="candidateEmail" align="center" />

                <el-table-column align="center">
                  <template slot="header">
                    <inline-svg src="/assets/img/progressFlow/clock.svg" />
                  </template>
                  <template slot-scope="scope">
                    <span>{{
                      scope.row.newFlag ? 'NEW' : getElapsedTime(scope.row.updatedDate.$date)
                    }}</span>
                  </template>
                </el-table-column>

                <el-table-column label="Options" align="center">
                  <template slot-scope="scope">
                    <inline-svg
                      v-tooltip="$t('view progressflow')"
                      src="/assets/img/progressFlow/avatar.svg"
                      @click="handleClick(scope.row)"
                    />
                  </template>
                </el-table-column>
              </el-table>

              <h5 style="text-align: center" v-else>
                {{ $t('No candidates available') }}
              </h5>
            </div>
          </div>

          <div class="pagination-wrap">
            <paginate
              v-model="currPage"
              :page-count="pageCount"
              :prev-text="'<'"
              :next-text="'>'"
              :click-handler="changePage"
              :container-class="'pagination'"
            ></paginate>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import moment from 'moment'
import { mapGetters, mapActions, mapMutations } from 'vuex'
export default {
  name: 'progressFlow',
  data() {
    return {
      tableData: [],
      initialFetch: false,
      interval_id: undefined,
      currentPage: 1,
      searchEmail: '',
      query: '',
    }
  },
  components: {
    'skeleton-loader': () => import('@/components/shared/skeleton'),
  },
  computed: {
    ...mapGetters('pfModule', ['pfCandidates', 'currPage', 'pageCount']),
  },
  beforeCreate() {
    this.$i18n.add('en', require('./lang/en.json'))
    this.$i18n.add('de', require('./lang/de.json'))
    this.$i18n.add('fr', require('./lang/fr.json'))
  },
  async mounted() {
    let ele = document.getElementById('search')
    ele.addEventListener('keydown', this.handleKeyPress)
    await this.getCandidates(this.currPage, this.searchEmail)
    this.initialFetch = true
    // let intervalId = setInterval(async () => {
    //   await this.getCandidates(this.currPage,this.query)
    // }, 5000)
    // this.interval_id = intervalId
  },
  beforeDestroy() {
    // clearInterval(this.interval_id)
    document.getElementById('search').removeEventListener('keydown', this.handleKeyPress)
    console.log('ele', document.getElementById('search'))
  },
  watch: {
    pfCandidates(newVal, oldVal) {
      if (newVal) this.tableData = newVal.SearchedResult ? newVal.SearchedResult : []
    },
    searchEmail(newVal, oldVal) {
      if (newVal === '') {
        this.query = ''
        this.getCandidates(this.currentPage, this.query)
      }
    },
  },
  methods: {
    ...mapActions('pfModule', ['getNewStatusCandidate', 'markSeen', 'getPfCandidatesActivities']),
    ...mapMutations('pfModule', ['updateCurrPage']),
    getElapsedTime(docUpdateDate) {
      let date = moment(docUpdateDate)
      return date.fromNow()
    },
    async handleKeyPress(e) {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        this.query = this.searchEmail
        await this.getCandidates(this.currentPage, this.query)
      }
    },
    async handleClick(row) {
      try {
        let promises = []
        row.fileDetails.forEach(file => {
          if (file.newFlag) {
            promises.push(this.markSeen({ pfId: file.pfId, candidateEmail: row.candidateEmail }))
          }
        })
        await Promise.all(promises)
        if (row.newFlag) await this.getPfCandidatesActivities()
        this.$router.push({
          name: 'candidate-details',
          params: { id: row.candidateId },
          query: { fromPf: true },
        })
      } catch (error) {
        console.log('ERROR in view', error)
      }
    },
    async changePage(pageNum) {
      this.updateCurrPage(pageNum)
      await this.getCandidates(pageNum)
    },
    async getCandidates(pageNum, searchEmail) {
      this.$wait.start('loading')
      await this.getNewStatusCandidate({ page: pageNum, count: 10, textSearch: searchEmail })
      this.$wait.end('loading')
    },
  },
}
</script>

<style lang="scss" scoped>
.heading {
  font-size: 25px;
  font-weight: 400;
}

.grey {
  color: $color-gray9;
  font-weight: 300;
  font-size: 22px;
}

.search-con {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 20px;
}

.main-con {
  padding: 0px;
}

.table-con {
  overflow-x: auto;
}

.table-con ::v-deep .el-table th.el-table__cell {
  background-color: var(--color-green3);
  color: white;
}

.table-con ::v-deep .el-table__header,
::v-deep .el-table__body,
::v-deep .el-table__footer {
  width: auto !important;
}

.search-con ::v-deep .el-input {
  max-width: 220px;
  border: 2px solid #cdcfd2 !important;
  border-radius: 5px;
  background-color: #f8f8f9;
}
</style>
