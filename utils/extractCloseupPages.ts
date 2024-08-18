import type { CandidateDetailsPrivateResponse } from '~/ts/types/candidate.types'

export const extractCloseupPages = (closeup: CandidateDetailsPrivateResponse) => {
  if (!closeup || !closeup.CloseupPages.length) return []
  const pages: Array<'page1' | 'page2' | 'page3' | 'page4' | 'page5' | 'page6' | 'page7' | 'page8'> = [
    'page1',
    'page2',
    'page3',
    'page4',
    'page5',
    'page6',
    'page7',
    'page8',
  ]
  return pages.map(page => closeup.CloseupPages[0][page]).filter(page => page)
}
