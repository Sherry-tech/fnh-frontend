export const checkMediaAccess = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })
    stream.getTracks().forEach(track => track.stop())
    return true
  } catch (e) {
    console.error(e)
    return false
  }
}
