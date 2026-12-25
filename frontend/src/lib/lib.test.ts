import { describe, expect, it } from 'vitest'
import type { Repo } from '../api/types.ts'
import { toWebsite } from './format.ts'
import { DEFAULT_FILTERS, selectRepos } from './repos.ts'
import { createTimeline, lifeline, yearTicks } from './timeline.ts'
import { parseUsername } from './username.ts'

function repo(overrides: Partial<Repo>): Repo {
  return {
    name: 'repo',
    description: null,
    language: null,
    url: '',
    stars: 0,
    forks: 0,
    fork: false,
    archived: false,
    createdAt: '2020-01-01T00:00:00Z',
    pushedAt: '2020-01-01T00:00:00Z',
    ...overrides,
  }
}

const names = (repos: Repo[]) => repos.map((r) => r.name)

describe('selectRepos', () => {
  const repos = [
    repo({ name: 'web', language: 'TypeScript', stars: 5, pushedAt: '2024-01-01T00:00:00Z' }),
    repo({ name: 'api', language: 'Java', stars: 9, description: 'Web server', pushedAt: null }),
    repo({ name: 'linux', language: 'C', fork: true, pushedAt: '2025-01-01T00:00:00Z' }),
  ]

  it('sorts by last push, with never-pushed repos at the end', () => {
    expect(names(selectRepos(repos, DEFAULT_FILTERS))).toEqual(['linux', 'web', 'api'])
  })

  it('sorts by stars and by name', () => {
    expect(names(selectRepos(repos, { ...DEFAULT_FILTERS, sort: 'stars' }))).toEqual(['api', 'web', 'linux'])
    expect(names(selectRepos(repos, { ...DEFAULT_FILTERS, sort: 'name' }))).toEqual(['api', 'linux', 'web'])
  })

  it('searches names and descriptions, ignoring case', () => {
    expect(names(selectRepos(repos, { ...DEFAULT_FILTERS, query: ' WEB ' }))).toEqual(['web', 'api'])
  })

  it('filters by language and forks', () => {
    expect(names(selectRepos(repos, { ...DEFAULT_FILTERS, language: 'Java' }))).toEqual(['api'])
    expect(names(selectRepos(repos, { ...DEFAULT_FILTERS, includeForks: false }))).toEqual(['web', 'api'])
  })

  it('leaves the original list alone', () => {
    selectRepos(repos, { ...DEFAULT_FILTERS, sort: 'name' })
    expect(names(repos)).toEqual(['web', 'api', 'linux'])
  })
})

describe('timeline', () => {
  const now = Date.UTC(2024, 0)
  const timeline = createTimeline([repo({ createdAt: '2020-06-01T00:00:00Z' })], now)

  it('starts at the beginning of the first year', () => {
    expect(timeline).toEqual({ start: Date.UTC(2020, 0), end: now })
  })

  it('places a repo between its creation and last push', () => {
    const { from, to } = lifeline(repo({ createdAt: '2022-01-01T00:00:00Z', pushedAt: '2024-01-01T00:00:00Z' }), timeline)
    expect(from).toBeCloseTo(50, 0)
    expect(to).toBe(100)
  })

  it('never draws backwards when a fork predates itself', () => {
    const { from, to } = lifeline(repo({ createdAt: '2022-01-01T00:00:00Z', pushedAt: '2021-01-01T00:00:00Z' }), timeline)
    expect(to).toBe(from)
  })

  it('limits the number of year labels', () => {
    const long = createTimeline([repo({ createdAt: '2008-01-01T00:00:00Z' })], now)
    expect(yearTicks(long).length).toBeLessThanOrEqual(6)
    expect(yearTicks(long)[0].year).toBe(2008)
  })
})

describe('parseUsername', () => {
  it.each([
    [' octocat ', 'octocat'],
    ['@octocat', 'octocat'],
    ['https://github.com/octocat?tab=repositories', 'octocat'],
    ['github.com/octocat/hello-world', 'octocat'],
    ['   ', ''],
  ])('reads %j as %j', (input, expected) => {
    expect(parseUsername(input)).toBe(expected)
  })
})

describe('toWebsite', () => {
  it('adds a missing scheme', () => {
    expect(toWebsite('example.com/')).toEqual({ href: 'https://example.com/', label: 'example.com' })
  })

  it.each([null, '', '  ', 'javascript:alert(1)', 'data:text/html,hi'])('rejects %j', (value) => {
    expect(toWebsite(value)).toBeNull()
  })
})
