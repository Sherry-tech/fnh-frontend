import dayjs from 'dayjs'

export const getTimeAgo = (date: string | Date) => {
  const dayjsDate = dayjs(date)
  if (!dayjsDate.isValid()) return ''
  return dayjsDate.fromNow()
}