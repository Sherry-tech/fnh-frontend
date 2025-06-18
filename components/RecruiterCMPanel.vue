<template>
  <CandidateDashboardProfileInfo :isEditable="true" :candidateDetails="candidateDetails">
    <template #rating>
      <BaseRating :value="4" :stars="5" readonly />
    </template>
    <template #actions>
      <div class="absolute right-0 flex items-center">
        <BaseIcon class="cursor-pointer text-2xl prime-share-alt" />
        <BaseIcon class="cursor-pointer text-2xl prime-file" />
        <BaseIcon
          class="cursor-pointer text-2xl prime-pencil"
          :class="{ 'bg-secondary-500': notesMode }"
          @click="notesMode = !notesMode"
        />
        <!-- <img src="/candidateManagement/ai-2.png" class="max-w-[25px]" /> -->
        <BaseIcon class="cursor-pointer bg-slate-400 text-2xl prime-chart-bar" />
        <BaseIcon class="cursor-pointer text-2xl prime-trash" />
      </div>
    </template>
  </CandidateDashboardProfileInfo>
  <template v-if="notesMode">
    <RecruiterCMNote
      v-for="num in 3"
      :key="num"
      image="https://s3.eu-central-1.amazonaws.com/metruproduction-v1/metru-candidate/profilepic/5DC7B179-E7AC-4F93-81F4-096E34B4F097.png"
      name="Dirk"
      date="2025-01-12T23:07:36.713Z"
      :rating="4"
      note="check this out"
    />
    <div class="mt-4">
      <BaseTextarea
        v-model="editedNote"
        name="rating-note"
        :placeholder="$t('candidateManagement.addNote')"
        class="mb-2 w-full"
        rows="4"
      />
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">{{ $t('candidateManagement.ratings') }}</span>
          <BaseRating :model-value="editedRating" :stars="5" />
        </div>
        <div>
          <BaseButton class="mr-2" :label="$t('global.general.cancel')" />
          <BaseButton severity="secondary" :label="$t('global.general.save')" />
        </div>
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
const notesMode = ref<boolean>(false)

const editedNote = ref<string>('')
const editedRating = ref<number>(0)

const candidateDetails = ref<any>({
  interCourseofStudies: '',
  reuseVideoInterview: false,
  corporateIdentityCandidate: false,
  preferdTypeOfHiring: 'Full Time',
  recruiterEdit: false,
  cProfilePic:
    'https://s3.eu-central-1.amazonaws.com/metruproduction-v1/metru-candidate/profilepic/5DC7B179-E7AC-4F93-81F4-096E34B4F097.png',
  cProfileView: 0,
  profileSharing: true,
  numberOfInterviewDone: 2,
  closeUpPurchase: '',
  candidateDOB: '1991-09-11T19:00:00.000Z',
  careerStage: 'Professional Experienced',
  interHigestGraduation: 'Bachelor of Arts',
  canSkill: [
    {
      _id: {
        $oid: '6777b5f9002af85cbf2ef85c',
      },
      userEmail: 'teamdemo1@yopmail.com',
      skillLabel: 'Vue',
      createdBy: '',
      createdDate: {
        $date: '2025-01-03T10:03:37.348Z',
      },
    },
    {
      _id: {
        $oid: '6777b5fc002af85cc12ef85c',
      },
      userEmail: 'teamdemo1@yopmail.com',
      skillLabel: 'JSX',
      createdBy: '',
      createdDate: {
        $date: '2025-01-03T10:03:40.222Z',
      },
    },
    {
      _id: {
        $oid: '6777b603002af85cc32ef85c',
      },
      userEmail: 'teamdemo1@yopmail.com',
      skillLabel: 'Javascript',
      createdBy: '',
      createdDate: {
        $date: '2025-01-03T10:03:47.999Z',
      },
    },
  ],
  canInfo: [
    {
      firstName: 'Nawazish',
      _id: {
        $oid: '6777b3117b2b237703332377',
      },
      lastName: 'Ali',
      email: 'teamdemo1@yopmail.com',
      isAuthProvider: false,
      defaultLanguage: 'en',
    },
  ],
  closeUP: true,
  closeUpConnected: true,
  profession: 'Front end developer',
  mergeProfileVideo: '',
  canDocs: [
    {
      createdDate: {
        $date: '2025-01-03T10:25:13.740Z',
      },
      _id: {
        $oid: '6777bb09400fda428f0fda42',
      },
      slNo: 1,
      docURL:
        'https://s3.eu-central-1.amazonaws.com/metruproduction-v1/metru-candidate/document/6777b3117b2b237703332377_NawazishAliCV1stNov2021.pdf',
      createdBy: 'teamdemo1@yopmail.com',
      docType: 'NawazishAliCV1stNov2021',
    },
  ],
  educationType: '',
  corporateInfo: [],
  CanProgressFlow: [],
  userFirstName: 'Nawazish',
  cTelephone: '03132345923',
  company: 'metru gmbh',
  cProfileVideoView: 0,
  closeUpView: 17,
  CandidateCloseUp: [
    {
      metruVideoCoverLetterPage: 1,
      evaluatedLanguage: '',
      closeUpExpired: false,
      evaluatedCount: 0,
      evaluatedResult: [],
      metruVideoCVPage: 2,
      metruVideoCV:
        'https://d1sge3z4c43rq6.cloudfront.net/metru-closeup/6ABEF384-F512-465B-B924-CC303346319A_metruVideoCV.mp4',
      updatedAt: {
        $date: '2025-01-03T12:20:41.035Z',
      },
      PurchaseRenewDate: {
        $date: '2025-01-03T12:10:22.422Z',
      },
      metruVideoCoverLetter:
        'https://d1sge3z4c43rq6.cloudfront.net/metru-closeup/F37DBA65-45D5-48A2-9B30-E482A2BA1B78_metruVideoCoverLetter.mp4',
      candidateVideoCV: '',
      coverLetterText:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
      candidateVideoSkills: '',
      updatedBy: 'teamdemo1@yopmail.com',
      cvText:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
      skillText:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
      createdAt: {
        $date: '2025-01-03T11:44:08.480Z',
      },
      candidateEmail: 'teamdemo1@yopmail.com',
      metruVideoSkillsPage: 4,
      metruPDF: 'https://d1sge3z4c43rq6.cloudfront.net/metru-closeup/6F168BD7-8B3E-4BBE-8191-4592DD9991DE_metruPDF.pdf',
      upgradeCount: 0,
      expiryNotyficationCount: 0,
      candidatePDF: '',
      createdBy: '',
      upgradeDone: false,
      metruAccessible: true,
      metruVideoSkills:
        'https://d1sge3z4c43rq6.cloudfront.net/metru-closeup/0E8AD295-3FCE-424E-986F-D159FC3F95EE_metruVideoSkills.mp4',
      candidateAccessible: true,
      candidateVideoCoverLetter: '',
      evaluatedField: '',
    },
  ],
  cAddress: 'R-160, Street-33, Saima Luxury Homes',
  canLang: [
    {
      expertLevel: 'Fluent',
      expertLevelScore: 70,
      createdDate: {
        $date: '2025-01-03T10:23:07.800Z',
      },
      _id: {
        $oid: '6777ba8b002af85cdf2ef85c',
      },
      userEmail: 'teamdemo1@yopmail.com',
      languageName: 'English',
      createdBy: '',
    },
    {
      expertLevel: 'Certified A1',
      expertLevelScore: 30,
      createdDate: {
        $date: '2025-01-03T10:23:16.853Z',
      },
      _id: {
        $oid: '6777ba94002af85ce12ef85c',
      },
      userEmail: 'teamdemo1@yopmail.com',
      languageName: 'Dutch',
      createdBy: '',
    },
  ],
  userEmail: 'teamdemo1@yopmail.com',
  userLastName: 'Ali',
  mergeStatus: '',
  dataStoredIndefinite: false,
  canPracExp: [
    {
      website: 'https://metru.io',
      toMonth: '-1',
      fromMonth: '10',
      employmentType: 'Full Time',
      typeOfHiring: '',
      numberofEmployees: '10-49 Employees',
      focus: 'Lead the frontend development at metru.',
      position: 'Lead Front end developer',
      toYear: '-1',
      fieldOfActivity: 'IT information technology',
      userEmail: 'teamdemo1@yopmail.com',
      createdBy: '',
      fromYear: '2020',
      companyName: 'metru Gmbh',
      careerStage: 'Professional Experienced',
      createdDate: {
        $date: '2025-01-03T10:09:21.535Z',
      },
      _id: {
        $oid: '6777b751002af85ccf2ef85c',
      },
      industry: 'Information technology',
      area: '',
    },
  ],
  rsLikes: 0,
  closeUpEnrollType: 'Basic',
  universityName: '',
  companyId: '',
  payMethodCloseUP: '100% voucher',
  canEdu: [
    {
      graduationType: 'Bachelor of Arts',
      courseFromYear: '2017',
      createdBy: 'teamdemo1@yopmail.com',
      courseToYear: '2018',
      createdDate: {
        $date: '2025-01-03T10:15:57.817Z',
      },
      _id: {
        $oid: '6777b8dd002af85cd12ef85c',
      },
      university: 'University of Karachi',
      courseName: 'Arts',
      focus: 'Arts',
      courseFromMonth: '01',
      courseToMonth: '02',
      userEmail: 'teamdemo1@yopmail.com',
    },
    {
      graduationType: 'Master of Arts',
      courseFromYear: '2024',
      createdBy: 'teamdemo1@yopmail.com',
      courseToYear: '2024',
      createdDate: {
        $date: '2025-01-03T10:20:06.640Z',
      },
      _id: {
        $oid: '6777b9d6002af85cd52ef85c',
      },
      university: 'Kinder garten',
      courseName: 'Crying',
      focus: 'Make parents cry with me.',
      courseFromMonth: '01',
      courseToMonth: '02',
      userEmail: 'teamdemo1@yopmail.com',
    },
  ],
  _id: {
    $oid: '6777b3117b2b237704332377',
  },
  candidateNationality: 'Pakistan',
  skillsIndex: ['Vue', 'JSX', 'Javascript'],
  cProfileVideo: '',
})
</script>
