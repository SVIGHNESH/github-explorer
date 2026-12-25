const ROWS = [
  [8, 46],
  [30, 52],
  [22, 20],
  [55, 38],
  [48, 14],
  [70, 26],
]

/** Mirrors the loaded layout so nothing jumps when the data arrives. */
export function ProfileSkeleton({ username }: { username: string }) {
  return (
    <div className="profile skeleton">
      <p className="sr-only" role="status">
        Loading {username}
      </p>
      <div className="person" aria-hidden="true">
        <div className="person__avatar bone" />
        <div className="person__intro">
          <div className="bone bone--title" />
          <div className="bone bone--text" />
        </div>
      </div>
      <div className="work" aria-hidden="true">
        <div className="bone bone--controls" />
        {ROWS.map(([from, width]) => (
          <div className="skeleton__row" key={from}>
            <div className="bone bone--text" />
            <div className="skeleton__track">
              <span className="bone" style={{ left: `${from}%`, width: `${width}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
