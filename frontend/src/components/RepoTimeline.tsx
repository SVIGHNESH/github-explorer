import { useState, type CSSProperties } from 'react'
import type { Repo } from '../api/types.ts'
import { formatCount, formatMonth } from '../lib/format.ts'
import { languageColor } from '../lib/languages.ts'
import { lifeline, yearTicks, type Timeline } from '../lib/timeline.ts'

const PAGE = 30

interface Props {
  repos: Repo[]
  timeline: Timeline
}

export function RepoTimeline({ repos, timeline }: Props) {
  const [limit, setLimit] = useState(PAGE)
  const ticks = yearTicks(timeline)
  const hidden = repos.length - limit

  return (
    <>
      <div className="axis" aria-hidden="true">
        <div className="axis__years">
          {ticks.map(({ year, at }) => (
            <span key={year} style={{ left: `${at}%` }}>
              {year}
            </span>
          ))}
        </div>
      </div>
      <ol className="repos">
        {repos.slice(0, limit).map((repo, index) => (
          <RepoRow key={repo.name} repo={repo} timeline={timeline} ticks={ticks} index={index % PAGE} />
        ))}
      </ol>
      {hidden > 0 && (
        <button type="button" className="button" onClick={() => setLimit(limit + PAGE)}>
          Show {Math.min(PAGE, hidden)} more
        </button>
      )}
    </>
  )
}

interface RowProps {
  repo: Repo
  timeline: Timeline
  ticks: { year: number; at: number }[]
  index: number
}

function RepoRow({ repo, timeline, ticks, index }: RowProps) {
  const { from, to } = lifeline(repo, timeline)
  const line = {
    '--from': `${from}%`,
    width: `${to - from}%`,
    '--color': languageColor(repo.language),
    '--index': index,
  } as CSSProperties

  return (
    <li className="repo">
      <div className="repo__info">
        <h3>
          <a href={repo.url} target="_blank" rel="noreferrer">
            {repo.name}
          </a>
          {repo.fork && <span className="tag">Fork</span>}
          {repo.archived && <span className="tag">Archived</span>}
        </h3>
        {repo.description && <p className="repo__description">{repo.description}</p>}
        <p className="repo__meta">
          {repo.language && <span>{repo.language}</span>}
          {repo.stars > 0 && <span>{formatCount(repo.stars)} {repo.stars === 1 ? 'star' : 'stars'}</span>}
          <span>
            {formatMonth(repo.createdAt)}
            {repo.pushedAt && to > from && formatMonth(repo.pushedAt) !== formatMonth(repo.createdAt) && (
              <> to {formatMonth(repo.pushedAt)}</>
            )}
          </span>
        </p>
      </div>
      <div className="repo__track" aria-hidden="true">
        {ticks.map(({ year, at }) => (
          <i key={year} style={{ left: `${at}%` }} />
        ))}
        <span className="lifeline" style={line} />
      </div>
    </li>
  )
}
