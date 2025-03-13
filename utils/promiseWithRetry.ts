import promiseRetry from 'promise-retry'

export enum IMPORTANCE {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export const promiseWithRetry = (
  promiseFn: () => Promise<any>,
  importance: IMPORTANCE = IMPORTANCE.LOW,
  onSuccess?: () => void,
) => {
  let retries, factor
  switch (importance) {
    case 'high':
      retries = 10
      factor = 1.36916 // 1 min
      break
    case 'medium':
      retries = 5
      factor = 1.65726 // 30 secs
      break
    case 'low':
      retries = 3
      factor = 1.36549 // 15 secs
      break
    default:
      retries = 10
      factor = 1.36916 // 1 min
  }
  return promiseRetry(
    (retry, _number) =>
      promiseFn()
        .then(() => {
          if (onSuccess) onSuccess()
        })
        .catch(e => {
          retry(e)
        }),
    {
      retries,
      factor,
      minTimeout: 1000,
      randomize: false,
    },
  )
}
