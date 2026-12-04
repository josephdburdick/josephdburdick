import { describe, expect, it } from 'bun:test'

import { packageNames } from './packages'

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
