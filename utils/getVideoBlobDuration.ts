// Not useful as chromium return infinity duration for some reason. Use the import getBlobDuration from 'get-blob-duration' npm module instead

export const getVideoBlobDuration = (blob: File | string): Promise<number> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');

    video.onloadedmetadata = () => {
      const duration = video.duration;
      URL.revokeObjectURL(video.src);
      video.remove();
      console.log(duration)
      resolve(duration);
    };

    video.onerror = () => {
      reject(new Error('Error loading video'));
    };

    if (typeof blob === 'string') {
      video.src = blob;
    } else {
      video.src = URL.createObjectURL(blob);
    }

    video.preload = 'metadata';
  });
};