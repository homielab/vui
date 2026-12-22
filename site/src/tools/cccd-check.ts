// Why parseCCCD turned a number down, so the page can say what to look at again.
import { parseCCCD } from '../../../registry/vui/lib/vn-id'

export type CccdProblem = 'length' | 'province' | 'century' | 'year'

/** null: the number has the right structure. */
export function cccdProblem(text: string, now: Date = new Date()): CccdProblem | null {
  const digits = text.replace(/\D/g, '')
  if (digits.length !== 12) return 'length'
  if (parseCCCD(digits, now)) return null
  // The same province code in a number that is right otherwise
  if (!parseCCCD(`${digits.slice(0, 3)}000000000`, now)) return 'province'
  return Number(digits[3]) > 3 ? 'century' : 'year'
}

/** Made up: a valid structure ending in zeros, nobody's card. */
export const EXAMPLE_CCCD = '001190000000'
