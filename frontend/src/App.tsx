import { useEffect } from 'react'
import { ProfileSkeleton } from './components/ProfileSkeleton.tsx'
import { ProfileView } from './components/ProfileView.tsx'
import { SearchForm } from './components/SearchForm.tsx'
import { ErrorMessage } from './components/ErrorMessage.tsx'
import { useProfile } from './hooks/useProfile.ts'
import { useUsernameParam } from './hooks/useUsernameParam.ts'

const EXAMPLES = ['torvalds', 'gaearon', 'sindresorhus', 'SVIGHNESH']

export default function App() {
  const [username, setUsername] = useUsernameParam()
  const { state, retry } = useProfile(username)
  const idle = state.status === 'idle'

  useEffect(() => {
    document.title = username ? `${username} · GitHub Explorer` : 'GitHub Explorer'
  }, [username])

  return (
    <>
      <header className={idle ? 'masthead masthead--open' : 'masthead'}>
        {idle && <Motif />}
        <div className="masthead__inner">
          <button type="button" className="brand" onClick={() => setUsername('')}>
            GitHub Explorer
          </button>
          {idle && <h1 className="pitch">See what someone has built, and for how long.</h1>}
          <SearchForm key={username} initial={username} onSearch={setUsername} />
          {idle && (
            <p className="examples">
              Try{' '}
              {EXAMPLES.map((name) => (
                <button key={name} type="button" onClick={() => setUsername(name)}>
                  {name}
                </button>
              ))}
            </p>
          )}
        </div>
      </header>

      <main className="page" aria-busy={state.status === 'loading'}>
        {idle && <HowToRead />}
        {state.status === 'loading' && <ProfileSkeleton username={username} />}
        {state.status === 'error' && <ErrorMessage error={state.error} username={username} onRetry={retry} />}
        {state.status === 'success' && <ProfileView key={state.profile.user.login} profile={state.profile} />}
      </main>
    </>
  )
}

/** [start, length] of each decorative line, as percentages. */
const MOTIF = [
  [0, 58],
  [22, 78],
  [12, 30],
  [48, 52],
  [34, 24],
  [66, 34],
  [58, 14],
  [80, 20],
]

function Motif() {
  return (
    <div className="motif" aria-hidden="true">
      {MOTIF.map(([start, length], index) => (
        <span key={start} style={{ marginLeft: `${start}%`, width: `${length}%`, animationDelay: `${index * 60}ms` }} />
      ))}
    </div>
  )
}

function HowToRead() {
  return (
    <section className="legend" aria-label="How to read the timeline">
      <div className="legend__line" aria-hidden="true">
        <span />
      </div>
      <p>
        <strong>First created</strong>
        <strong>Last pushed</strong>
      </p>
      <p className="legend__note">Every repository is one line. Its colour is the main language.</p>
    </section>
  )
}
