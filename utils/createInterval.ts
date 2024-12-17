/**
 * This function creates an object that contains an interval method and a stop method
 * @param {Function} callback The callback function that will be called in the interval
 * @param {*} ms The interval in milliseconds
 */
export const createInterval = (callback: () => void, ms?: number) => {
  let intervalId: NodeJS.Timeout
  const isRunning = ref(false)
  return {
    start: () => {
      intervalId = setInterval(callback, ms);
      isRunning.value = true
    },
    stop: () => {
      clearInterval(intervalId);
      isRunning.value = false
    },
    isRunning
  };
}