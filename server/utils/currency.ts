import { CURRENCIES } from '../constants/currencies'

const VALID_CURRENCY_CODES = new Set(Object.keys(CURRENCIES))

export function isValidCurrencyCode(value: string): boolean {
  return (
    /^[A-Za-z]{3}$/.test(value) &&
    VALID_CURRENCY_CODES.has(value.toUpperCase())
  )
}

export function normalizeCurrencyCode(
  value: string | null | undefined
): string | null {
  if (!value || value.trim() === '') {
    return null
  }

  return value.trim().toUpperCase()
}
