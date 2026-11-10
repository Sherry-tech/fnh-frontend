const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escapes text before it is placed into a string rendered with v-html. */
export const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => HTML_ESCAPES[char])
