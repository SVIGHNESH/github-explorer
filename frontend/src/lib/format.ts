const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const monthYear = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const clock = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' })

export const formatCount = (n: number) => compact.format(n)
export const formatMonth = (iso: string) => monthYear.format(new Date(iso))
export const formatTime = (date: Date) => clock.format(date)
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`

/** Users type anything into their website field, so only http(s) links are let through. */
export function toWebsite(value: string | null): { href: string; label: string } | null {
  const text = value?.trim()
  if (!text) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return { href: url.href, label: (url.host + url.pathname).replace(/^www\.|\/$/g, '') }
  } catch {
    return null
  }
}
