export type AttachmentKind =
  | 'image'
  | 'pdf'
  | 'doc'
  | 'sheet'
  | 'slides'
  | 'text'
  | 'archive'
  | 'video'
  | 'audio'
  | 'file'

const kindsByExtension: Record<Exclude<AttachmentKind, 'file'>, string[]> = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'],
  pdf: ['pdf'],
  doc: ['doc', 'docx', 'odt', 'rtf'],
  sheet: ['xls', 'xlsx', 'ods', 'csv'],
  slides: ['ppt', 'pptx', 'odp'],
  text: ['txt', 'md'],
  archive: ['zip', 'rar', '7z', 'tar', 'gz'],
  video: ['mp4', 'mov', 'webm', 'avi', 'mkv'],
  audio: ['mp3', 'wav', 'ogg', 'm4a'],
}

// `icon` classes are iconify selectors: render them with <BaseIcon>, which adds the required `iconify` class
export const attachmentKindInfo: Record<AttachmentKind, { icon: string; name: string }> = {
  image: { icon: 'text-surface-500 ph-file-image', name: 'Image' },
  pdf: { icon: 'text-red-500 ph-file-pdf', name: 'PDF document' },
  doc: { icon: 'text-blue-600 ph-file-doc', name: 'Word document' },
  sheet: { icon: 'text-green-600 ph-file-xls', name: 'Spreadsheet' },
  slides: { icon: 'text-orange-500 ph-file-ppt', name: 'Presentation' },
  text: { icon: 'text-surface-500 ph-file-txt', name: 'Text file' },
  archive: { icon: 'text-amber-600 ph-file-zip', name: 'Archive' },
  video: { icon: 'text-purple-500 ph-file-video', name: 'Video' },
  audio: { icon: 'text-pink-500 ph-file-audio', name: 'Audio' },
  file: { icon: 'text-surface-500 ph-file', name: 'File' },
}

// Lower-cased extension of a file name or URL ('' when there is none)
export const getFileExtension = (value: string) => {
  const name = value.split(/[?#]/)[0].split('/').pop() || ''
  return name.includes('.') ? (name.split('.').pop() || '').toLowerCase() : ''
}

export const getAttachmentKind = (extension: string): AttachmentKind => {
  const entry = Object.entries(kindsByExtension).find(([, exts]) => exts.includes(extension))
  return (entry?.[0] as AttachmentKind) || 'file'
}

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
