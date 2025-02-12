export const toAmount = (num: number) => parseFloat((Math.round(num * 100) / 100).toString()).toFixed(2)
