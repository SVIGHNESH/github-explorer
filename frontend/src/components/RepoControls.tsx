import type { RepoFilters, SortKey } from '../lib/repos.ts'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'pushed', label: 'Last pushed' },
  { value: 'stars', label: 'Most stars' },
  { value: 'created', label: 'Newest' },
  { value: 'name', label: 'Name' },
]

interface Props {
  filters: RepoFilters
  onChange: (change: Partial<RepoFilters>) => void
}

export function RepoControls({ filters, onChange }: Props) {
  return (
    <div className="controls">
      <input
        type="search"
        aria-label="Filter repositories"
        placeholder="Filter repositories"
        value={filters.query}
        onChange={(event) => onChange({ query: event.target.value })}
      />
      <label className="controls__sort">
        Sort by
        <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as SortKey })}>
          {SORTS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="controls__forks">
        <input
          type="checkbox"
          checked={filters.includeForks}
          onChange={(event) => onChange({ includeForks: event.target.checked })}
        />
        Include forks
      </label>
    </div>
  )
}
