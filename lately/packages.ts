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
