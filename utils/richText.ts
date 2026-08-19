/**
 * The AI wizard hands us markdown-ish plain text — `formatJobDescription` in
 * `stores/genAIStore.ts` builds `Responsibilities:\n- item\n- item` — and that text is
 * saved to the job ad verbatim. Quill parses whatever it is given as HTML, so the
 * newlines collapse and every bullet runs into the previous one.
 *
 * Convert plain text to real markup before it reaches an editor. Anything that already
 * carries tags (the normal Quill output) is passed through untouched.
 */
const HTML_TAG = /<\/?[a-z][^>]*>/i
const BULLET = /^[-*•]\s+/
const ORDERED = /^\d+[.)]\s+/

type Block = { tag: 'p'; text: string } | { tag: 'ul' | 'ol'; items: string[] }

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// `**bold**` survives from the model output often enough to be worth honouring.
const inline = (text: string) => escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

export const ensureRichText = (value?: string | null): string => {
  const text = value?.trim()
  if (!text) return ''
  if (HTML_TAG.test(text)) return text

  const blocks: Block[] = []

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue

    const listTag = BULLET.test(line) ? 'ul' : ORDERED.test(line) ? 'ol' : null
    if (!listTag) {
      blocks.push({ tag: 'p', text: inline(line) })
      continue
    }

    const item = inline(line.replace(listTag === 'ul' ? BULLET : ORDERED, ''))
    const last = blocks.at(-1)
    if (last && last.tag !== 'p' && last.tag === listTag) last.items.push(item)
    else blocks.push({ tag: listTag, items: [item] })
  }

  return blocks
    .map(block =>
      block.tag === 'p'
        ? `<p>${block.text}</p>`
        : `<${block.tag}>${block.items.map(item => `<li>${item}</li>`).join('')}</${block.tag}>`,
    )
    .join('')
}
