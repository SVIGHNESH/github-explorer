import { useMemo, useState } from 'react'
import type { Profile } from '../api/types.ts'
import { plural } from '../lib/format.ts'
import { DEFAULT_FILTERS, selectRepos, type RepoFilters } from '../lib/repos.ts'
import { createTimeline } from '../lib/timeline.ts'
import { LanguageBreakdown } from './LanguageBreakdown.tsx'
import { PersonCard } from './PersonCard.tsx'
import { RepoControls } from './RepoControls.tsx'
import { RepoTimeline } from './RepoTimeline.tsx'

export function ProfileView({ profile }: { profile: Profile }) {
  const { user, repos, languages } = profile
  const [filters, setFilters] = useState<RepoFilters>(DEFAULT_FILTERS)
  const visible = useMemo(() => selectRepos(repos, filters), [repos, filters])
  // Built from every repo, so the scale holds still while filtering.
  const timeline = useMemo(() => createTimeline(repos), [repos])

  const update = (change: Partial<RepoFilters>) => setFilters((current) => ({ ...current, ...change }))

  // The language counts leave forks out, so the list has to as well for the numbers to agree.
  const selectLanguage = (language: string | null) =>
    update(language ? { language, includeForks: false } : { language })

  return (
    <div className="profile">
      <aside>
        <PersonCard user={user} />
        {languages.length > 0 && (
          <LanguageBreakdown
            languages={languages}
            selected={filters.language}
            onSelect={selectLanguage}
          />
        )}
      </aside>

      <section className="work" aria-label="Repositories">
        {repos.length === 0 ? (
          <div className="notice notice--inline">
            <h2>No public repositories yet</h2>
            <p>{user.name ?? user.login} hasn’t published anything on GitHub.</p>
          </div>
        ) : (
          <>
            <RepoControls filters={filters} onChange={update} />
            <p className="count" role="status">
              {visible.length < repos.length && `Showing ${visible.length} of `}
              {plural(repos.length, 'repository', 'repositories')}
              {user.publicRepos > repos.length &&
                `. ${user.login} has ${user.publicRepos.toLocaleString('en')} in total, and these were pushed to most recently.`}
            </p>
            {visible.length > 0 ? (
              <RepoTimeline key={JSON.stringify(filters)} repos={visible} timeline={timeline} />
            ) : (
              <div className="notice notice--inline">
                <h2>Nothing matches these filters</h2>
                <button type="button" className="button" onClick={() => setFilters(DEFAULT_FILTERS)}>
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
