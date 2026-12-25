import type { ApiError, ErrorCode } from '../api/client.ts'
import { formatTime } from '../lib/format.ts'

interface Props {
  error: ApiError
  username: string
  onRetry: () => void
}

interface Copy {
  title: string
  detail: string
  canRetry: boolean
}

export function ErrorMessage({ error, username, onRetry }: Props) {
  const { title, detail, canRetry } = describe(error, username)
  return (
    <section className="notice" role="alert">
      <h1>{title}</h1>
      <p>{detail}</p>
      {canRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </section>
  )
}

function describe({ code, retryAt }: ApiError, username: string): Copy {
  const copy: Record<ErrorCode, Copy> = {
    USER_NOT_FOUND: {
      title: `No one on GitHub is called “${username}”`,
      detail: 'Check the spelling. You need the username, not the display name.',
      canRetry: false,
    },
    INVALID_USERNAME: {
      title: `“${username}” can’t be a GitHub username`,
      detail: 'Usernames use letters, numbers and hyphens, up to 39 characters.',
      canRetry: false,
    },
    RATE_LIMITED: {
      title: 'GitHub needs a short break',
      detail: retryAt
        ? `Too many lookups this hour. GitHub will answer again at ${formatTime(retryAt)}.`
        : 'Too many lookups this hour. Try again in a few minutes.',
      canRetry: true,
    },
    GITHUB_UNAVAILABLE: {
      title: 'GitHub isn’t answering',
      detail: 'The request to GitHub failed. This usually passes quickly.',
      canRetry: true,
    },
    OFFLINE: {
      title: 'Couldn’t reach the server',
      detail: 'Check your connection, then try again.',
      canRetry: true,
    },
    UNEXPECTED: {
      title: 'The server didn’t respond properly',
      detail: 'If you are running this locally, make sure the backend is started on port 8080.',
      canRetry: true,
    },
  }
  return copy[code]
}
