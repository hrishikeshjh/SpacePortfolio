const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/**
 * Strips ASCII control characters (including CR, LF, and NUL) from user input.
 */
export function stripControlChars(value: string): string {
  return value.replace(/[\x00-\x1F\x7F]/g, '')
}

/**
 * Escapes HTML special characters to prevent HTML injection in email templates.
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char)
}
