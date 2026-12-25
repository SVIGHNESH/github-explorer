import type { Repo } from '../api/types.ts'

export type SortKey = 'pushed' | 'stars' | 'created' | 'name'

export interface RepoFilters {
  query: string
  language: string | null
  includeForks: boolean
  sort: SortKey
}

export const DEFAULT_FILTERS: RepoFilters = {
  query: '',
  language: null,
  includeForks: true,
  sort: 'pushed',
}

const byDateDesc = (a: string | null, b: string | null) => (b ?? '').localeCompare(a ?? '')

const COMPARATORS: Record<SortKey, (a: Repo, b: Repo) => number> = {
  pushed: (a, b) => byDateDesc(a.pushedAt, b.pushedAt),
  stars: (a, b) => b.stars - a.stars,
  created: (a, b) => byDateDesc(a.createdAt, b.createdAt),
  name: (a, b) => a.name.localeCompare(b.name),
}

export function selectRepos(repos: Repo[], filters: RepoFilters): Repo[] {
  const query = filters.query.trim().toLowerCase()
  return repos
    .filter((repo) => filters.includeForks || !repo.fork)
    .filter((repo) => !filters.language || repo.language === filters.language)
    .filter((repo) => !query || `${repo.name} ${repo.description ?? ''}`.toLowerCase().includes(query))
    .sort(COMPARATORS[filters.sort])
}
