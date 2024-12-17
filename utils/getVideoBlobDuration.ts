export const getVideoBlobDuration = (url: string) => {
  let duration = 0
  // let error = ''

  const calculateDuration = () => {
    const video = document.createElement('video')
    // video.src = URL.createObjectURL(blob)
    video.src = url

    video.addEventListener('loadedmetadata', () => {
      duration = video.duration
      URL.revokeObjectURL(video.src) // Release the object URL
      video.remove();
    })

    // video.addEventListener('error', () => {
    //   error = 'Error loading video metadata'
    //   URL.revokeObjectURL(video.src)
    //   video.remove();
    // })
  }

  calculateDuration()

  return duration
}
