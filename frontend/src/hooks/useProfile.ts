import { useCallback, useEffect, useState } from 'react'
import { ApiError, fetchProfile } from '../api/client.ts'
import type { Profile } from '../api/types.ts'

export type ProfileState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; profile: Profile }

/** A finished request, tagged with the lookup it answers. */
type Settled = { key: string } & ({ error: ApiError } | { profile: Profile })

export function useProfile(username: string) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)
  const key = `${username}#${attempt}`

  useEffect(() => {
    if (!username) return
    const controller = new AbortController()

    fetchProfile(username, controller.signal).then(
      (profile) => setSettled({ key, profile }),
      (error: unknown) => {
        if (controller.signal.aborted) return
        setSettled({ key, error: error instanceof ApiError ? error : new ApiError('UNEXPECTED') })
      },
    )

    return () => controller.abort()
  }, [username, key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return { state: toState(username, key, settled), retry }
}

/** Loading is derived: it is simply "the latest result is not for this lookup yet". */
function toState(username: string, key: string, settled: Settled | null): ProfileState {
  if (!username) return { status: 'idle' }
  if (settled?.key !== key) return { status: 'loading' }
  return 'error' in settled
    ? { status: 'error', error: settled.error }
    : { status: 'success', profile: settled.profile }
}
