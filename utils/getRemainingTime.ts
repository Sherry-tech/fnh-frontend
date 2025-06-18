import dayjs from '#build/dayjs.imports.mjs'

export const getRemainingRuntime = (createdDate: Date, runtime: number) => {
  const diff = dayjs.utc().diff(dayjs.utc(createdDate), 'days')
  return runtime - diff
}
