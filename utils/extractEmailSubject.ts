interface EmailParsed {
  subject: string
  body: string
}

/**
 * Splits an AI-generated email into a subject and the remaining body text.
 */
export const parseEmailResponse = (text: string): EmailParsed => {
  // Regex Breakdown:
  // ^Subject:\s*(.*)  -> Group 1: Matches "Subject:", then captures everything on that line.
  // [\r\n]+           -> Matches the newline(s) separating subject from body.
  // ([\s\S]*)         -> Group 2: Captures everything else (including newlines) until the end.
  // Flags: 'i' for case-insensitive, 'm' for multiline.
  const regex = /^Subject:\s*(.*)[\r\n]+([\s\S]*)$/i

  const match = text.match(regex)

  if (match) {
    return {
      subject: match[1].trim(),
      body: match[2].trim(),
    }
  }

  // Fallback if the string doesn't follow the "Subject:" format
  return {
    subject: '',
    body: text.trim(),
  }
}
