import { useCallback, useEffect, useState } from 'react'

const PARAM = 'user'

const read = () => new URLSearchParams(window.location.search).get(PARAM)?.trim() ?? ''

/** Keeps the searched username in the URL, so lookups can be shared and Back works. */
export function useUsernameParam() {
  const [username, setUsername] = useState(read)

  useEffect(() => {
    const sync = () => setUsername(read())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const navigate = useCallback((next: string) => {
    if (next !== read()) {
      const url = next ? `?${new URLSearchParams({ [PARAM]: next })}` : window.location.pathname
      window.history.pushState(null, '', url)
    }
    setUsername(next)
  }, [])

  return [username, navigate] as const
}
