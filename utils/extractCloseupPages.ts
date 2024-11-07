import type { CloseupPages } from '~/ts/types/closeup.types'

export const extractCloseupPages = (closeupPages: CloseupPages): string[] => {
  if (!closeupPages) return []
  const pages = ['page1', 'page2', 'page3', 'page4', 'page5', 'page6', 'page7', 'page8']
  return pages
    .map(page => closeupPages[page as keyof typeof closeupPages])
    .filter(page => typeof page === 'string')
    .filter(page => page)
}
