const products = [
  {
    canBeDisabled: false,
    name: 'Close-up <b>Basic</b>',
    price: 28.57,
    closeupenrolltype: 'Basic',
    description: 'CU.closeUpPackage',
    features: {
      title: 'CU.diySolution',
      list: [
        'CU.useDesignTemplates',
        'CU.recordAtHome',
        'Speech on cue, Eyes on your - Teleprompt it!',
        'CU.providePDFLink',
        'CU.closeUpYear',
      ],
    },
    imgUrl: '/candidate/closeup/closeupBasicBG.svg',
    iconUrl: '/candidate/closeup/closeupBasicIcon.svg',
    imgPosition: 'right',
  },
  {
    canBeDisabled: false,
    name: 'Close-up <b>Pro</b>',
    price: 83.19,
    closeupenrolltype: 'Pro',
    description: 'CU.closeUpGrading',
    features: {
      title: 'CU.supportYou',
      list: [
        'CU.useDesignTemplates',
        'CU.recordAtHome',
        'Speech on cue, Eyes on your - Teleprompt it!',
        'CU.providePDFLink',
        'CU.closeUpYear',
        'CU.aiOptimize',
        'CU.bestResult',
      ],
    },
    imgUrl: '/candidate/closeup/closeupProBG.svg',
    iconUrl: '/candidate/closeup/closeupProIcon.svg',
    imgPosition: 'right',
  },
  {
    canBeDisabled: false,
    name: 'Close-up <b>Premium</b>',
    price: 104.2,
    closeupenrolltype: 'Premium',
    description: 'Close-up + Color Grading + Video Production + Sound Design + AI Analysis!',
    features: {
      title: 'Get the whole package',
      list: [
        'CU.useDesignTemplates',
        'CU.recordAtHome',
        'Speech on cue, Eyes on your - Teleprompt it!',
        'CU.providePDFLink',
        'CU.closeUpYear',
        'CU.aiOptimize',
        'CU.bestResult',
        'CU.colorCorrection',
      ],
    },
    imgUrl: '/candidate/closeup/closeupPremiumBG.svg',
    iconUrl: '/candidate/closeup/closeupPremiumIcon.svg',
    imgPosition: 'left',
  },
]

export default products
