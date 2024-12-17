// Platform Detection
export const isIos = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}

export const isAndroid = () => {
  return /Android/i.test(navigator.userAgent)
}
// Browser Detection
export const isSafari = () => {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
}
export const isSafariIos = () => {
  const ua = window.navigator.userAgent
  const iOS = !!ua.match(/iPad/i) || !!ua.match(/iPhone/i)
  const webkit = !!ua.match(/WebKit/i)
  const iOSSafari = iOS && webkit && !ua.match(/CriOS/i)
  return iOSSafari
}
export const isMobileAndroid = () => {
  return isAndroid() && isMobileWidth()
}
export const isMobileIos = () => {
  return isIos() && isMobileWidth()
}
export const isMobileWidth = () => {
  return window && window.innerWidth <= 576
}
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|BB|PlayBook|IEMobile|Windows Phone|Kindle|Silk|Opera Mini/i.test(
    navigator.userAgent
  )
}

export const isAllMobile = (width: number = 575) => {
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|BB|PlayBook|IEMobile|Windows Phone|Kindle|Silk|Opera Mini/i.test(
      navigator.userAgent
    ) && window.innerWidth <= (width)
  )
}