import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile } from './client.ts'

const respond = (body: BodyInit, status: number) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status })))

afterEach(() => vi.unstubAllGlobals())

describe('fetchProfile', () => {
  it('returns the profile and encodes the username', async () => {
    respond(JSON.stringify({ repos: [] }), 200)
    await expect(fetchProfile('a/b')).resolves.toEqual({ repos: [] })
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe('/api/users/a%2Fb')
  })

  it('keeps the code and retry time the backend sends', async () => {
    respond(JSON.stringify({ code: 'RATE_LIMITED', retryAt: '2024-01-01T00:00:00Z' }), 429)
    await expect(fetchProfile('octocat')).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      retryAt: new Date('2024-01-01T00:00:00Z'),
    })
  })

  it('reports a response that is not from our backend', async () => {
    respond('<h1>Bad gateway</h1>', 502)
    await expect(fetchProfile('octocat')).rejects.toMatchObject({ code: 'UNEXPECTED' })
  })

  it('reports a failed connection', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(fetchProfile('octocat')).rejects.toMatchObject({ code: 'OFFLINE' })
  })

  it('passes an abort through untouched', async () => {
    const abort = new DOMException('Aborted', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort))
    await expect(fetchProfile('octocat', AbortSignal.abort())).rejects.toBe(abort)
  })
})
