import { CURRENCIES } from '@lifeforge/ui'

const VALID_CURRENCY_CODES = new Set(Object.keys(CURRENCIES))

export function isValidCurrencyCode(value: string): boolean {
  return (
    /^[A-Za-z]{3}$/.test(value) &&
    VALID_CURRENCY_CODES.has(value.toUpperCase())
  )
}

export function formatPostcardPrice(
  price: number | null | undefined,
  currency: string | null | undefined
): string | null {
  const normalizedCurrency = currency?.trim().toUpperCase() || null

  if (price === null || price === undefined) {
    return normalizedCurrency
  }

  if (normalizedCurrency) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: normalizedCurrency
      }).format(price)
    } catch {
      return `${normalizedCurrency} ${price.toFixed(2)}`
    }
  }

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(price)
}
