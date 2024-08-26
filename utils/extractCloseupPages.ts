export const extractCloseupPages = (closeupPages: Record<string, any>[]) => {
  if (!closeupPages || !closeupPages.length) return []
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
  return pages.map(page => closeupPages[0][page]).filter(page => page)
}
