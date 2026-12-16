/**
 * Which npm packages the README lists: the ones in config.json, plus any
 * other package the npm maintainer publishes, so a new package shows up
 * without a config edit. The search response is untrusted shape: anything
 * malformed is skipped, and a failed search leaves the configured list.
 */

// Scoped or unscoped npm names; rejects anything that could break a URL.
const NPM_NAME = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/

export function packageNames(configured: string[], maintainer: string, search: unknown): string[] {
  const names = [...configured]
  const objects = (search as { objects?: unknown } | null)?.objects
  if (!Array.isArray(objects)) return names
  for (const obj of objects) {
    const pkg = (obj as { package?: unknown } | null)?.package as
      | { name?: unknown; maintainers?: unknown }
      | null
      | undefined
    if (!pkg || typeof pkg.name !== 'string' || !NPM_NAME.test(pkg.name)) continue
    const maintainers = Array.isArray(pkg.maintainers) ? pkg.maintainers : []
    const ours = maintainers.some((m) => (m as { username?: unknown } | null)?.username === maintainer)
    if (ours && !names.includes(pkg.name)) names.push(pkg.name)
  }
  return names
}

const DAY = 24 * 60 * 60 * 1000

/**
 * Date ranges (`YYYY-MM-DD:YYYY-MM-DD`, both ends inclusive) covering a
 * package's whole life, for npm's downloads API. npm answers at most 18
 * months per query, so a lifetime total takes one query per year.
 */
export function downloadRanges(created: unknown, now: Date): string[] {
  const start = typeof created === 'string' ? new Date(created) : null
  if (!start || Number.isNaN(start.getTime())) return []
  const day = (d: Date) => d.toISOString().slice(0, 10)
  const end = day(now)
  const ranges: string[] = []
  let from = new Date(`${day(start)}T00:00:00.000Z`)
  while (day(from) <= end) {
    const next = new Date(from)
    next.setUTCFullYear(next.getUTCFullYear() + 1)
    const to = new Date(next.getTime() - DAY)
    ranges.push(`${day(from)}:${day(to) < end ? day(to) : end}`)
    from = next
  }
  return ranges
}
