// What the "remove Vietnamese marks" tool returns, line by line as it was pasted.
import { boDau, khongDau } from '../../../registry/vui/lib/vi'

/** Without marks, case and line breaks kept. NFC again, so other scripts (Hangul…) stay whole. */
export const plainText = (text: string) => boDau(text).normalize('NFC')

/** One slug per line: "Phở bò Hà Nội" → "pho-bo-ha-noi". */
export const slugLines = (text: string) =>
  text
    .split(/\r\n|\r|\n/)
    .map((line) => khongDau(line).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    .join('\n')
