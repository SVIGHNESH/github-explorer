import type { Profile } from './types.ts'

const SERVER_CODES = ['INVALID_USERNAME', 'USER_NOT_FOUND', 'RATE_LIMITED', 'GITHUB_UNAVAILABLE'] as const

/** The backend's error codes, plus the two failures only the browser can see. */
export type ErrorCode = (typeof SERVER_CODES)[number] | 'OFFLINE' | 'UNEXPECTED'

export class ApiError extends Error {
  readonly code: ErrorCode
  readonly retryAt: Date | null

  constructor(code: ErrorCode, retryAt: Date | null = null) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.retryAt = retryAt
  }
}

/** Rejects with an ApiError, or with the browser's AbortError if the signal fires. */
export async function fetchProfile(username: string, signal?: AbortSignal): Promise<Profile> {
  let response: Response
  try {
    response = await fetch(`/api/users/${encodeURIComponent(username)}`, { signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('OFFLINE')
  }

  if (!response.ok) throw await readError(response)

  try {
    return (await response.json()) as Profile
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('UNEXPECTED')
  }
}

async function readError(response: Response): Promise<ApiError> {
  // A proxy in front of a stopped backend answers without our JSON body.
  const body = (await response.json().catch(() => null)) as { code?: string; retryAt?: string } | null
  const code = SERVER_CODES.find((known) => known === body?.code) ?? 'UNEXPECTED'
  return new ApiError(code, body?.retryAt ? new Date(body.retryAt) : null)
}
