/** Accepts what people actually paste: "@name", a profile URL, or stray spaces. */
export function parseUsername(input: string): string {
  return input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '')
}
