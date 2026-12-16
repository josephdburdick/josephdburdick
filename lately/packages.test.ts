import { describe, expect, it } from 'bun:test'

import { downloadRanges, packageNames } from './packages'

const search = (...pkgs: { name: string; maintainers: string[] }[]) => ({
  objects: pkgs.map((p) => ({
    package: { name: p.name, maintainers: p.maintainers.map((username) => ({ username })) },
  })),
})

describe('packageNames', () => {
  it('adds packages the maintainer publishes after the configured ones', () => {
    expect(
      packageNames(
        ['@present-day/drawer'],
        'present-day',
        search(
          { name: '@present-day/drawer', maintainers: ['present-day'] },
          { name: '@present-day/device', maintainers: ['present-day'] },
          { name: 'addtohome', maintainers: ['present-day'] },
        ),
      ),
    ).toEqual(['@present-day/drawer', '@present-day/device', 'addtohome'])
  })

  it("skips search hits the maintainer doesn't maintain", () => {
    expect(
      packageNames([], 'present-day', search({ name: 'react-day-picker', maintainers: ['gpbl'] })),
    ).toEqual([])
  })

  it('keeps the configured list when the search fails or is malformed', () => {
    for (const bad of [null, {}, { objects: 'x' }, { objects: [{ package: null }] }]) {
      expect(packageNames(['@present-day/drawer'], 'present-day', bad)).toEqual([
        '@present-day/drawer',
      ])
    }
  })

  it('ignores names that are not npm package names', () => {
    expect(
      packageNames([], 'present-day', search({ name: '../evil', maintainers: ['present-day'] })),
    ).toEqual([])
  })
})

describe('downloadRanges', () => {
  it('covers creation through today in ranges of at most a year, with no gaps or overlaps', () => {
    expect(downloadRanges('2024-03-10T08:00:00.000Z', new Date('2026-12-15T13:00:00.000Z'))).toEqual([
      '2024-03-10:2025-03-09',
      '2025-03-10:2026-03-09',
      '2026-03-10:2026-12-15',
    ])
  })

  it('is one range for a package younger than a year', () => {
    expect(downloadRanges('2026-11-20T00:00:00.000Z', new Date('2026-12-15T00:00:00.000Z'))).toEqual([
      '2026-11-20:2026-12-15',
    ])
  })

  it('is empty for a missing or unreadable creation date', () => {
    expect(downloadRanges(undefined, new Date())).toEqual([])
    expect(downloadRanges('soon', new Date())).toEqual([])
  })
})
