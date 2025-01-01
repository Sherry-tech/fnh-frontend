export const timerFormat = (time: number) => {
  const { $dayjs } = useNuxtApp()
  return $dayjs.duration(time*1000).format('mm:ss')
}