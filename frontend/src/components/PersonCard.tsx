import type { ReactNode } from 'react'
import type { User } from '../api/types.ts'
import { formatCount, formatMonth, toWebsite } from '../lib/format.ts'

export function PersonCard({ user }: { user: User }) {
  const website = toWebsite(user.website)
  return (
    <div className="person">
      <img className="person__avatar" src={user.avatarUrl} alt="" width={240} height={240} />
      <div className="person__intro">
        <h1>{user.name ?? user.login}</h1>
        <a href={user.url} target="_blank" rel="noreferrer">
          @{user.login}
        </a>
      </div>
      {user.bio && <p className="person__bio">{user.bio}</p>}
      <dl className="facts">
        <Fact label="Followers">{formatCount(user.followers)}</Fact>
        <Fact label="Following">{formatCount(user.following)}</Fact>
        <Fact label="Joined">{formatMonth(user.createdAt)}</Fact>
        {user.location && <Fact label="Location">{user.location}</Fact>}
        {website && (
          <Fact label="Website">
            <a href={website.href} target="_blank" rel="noreferrer">
              {website.label}
            </a>
          </Fact>
        )}
      </dl>
    </div>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
