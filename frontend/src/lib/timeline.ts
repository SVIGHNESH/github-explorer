import type { Repo } from '../api/types.ts'

export interface Timeline {
  start: number
  end: number
}

const MAX_TICKS = 6

/** Spans from the start of the first repo's year until now. */
export function createTimeline(repos: Repo[], now = Date.now()): Timeline {
  const first = Math.min(now, ...repos.map((repo) => Date.parse(repo.createdAt)))
  return { start: Date.UTC(new Date(first).getUTCFullYear(), 0), end: now }
}

/** Where a repo's line starts and ends, as percentages of the timeline. */
export function lifeline(repo: Repo, { start, end }: Timeline): { from: number; to: number } {
  const position = (time: number) => Math.min(100, Math.max(0, ((time - start) / (end - start)) * 100))
  const created = Date.parse(repo.createdAt)
  // A fresh fork carries its parent's last push, which can predate the fork itself.
  const pushed = Math.max(created, repo.pushedAt ? Date.parse(repo.pushedAt) : created)
  return { from: position(created), to: position(pushed) }
}

/** Year labels, thinned out so they never crowd each other. */
export function yearTicks({ start, end }: Timeline): { year: number; at: number }[] {
  const firstYear = new Date(start).getUTCFullYear()
  const lastYear = new Date(end).getUTCFullYear()
  const step = Math.ceil((lastYear - firstYear + 1) / MAX_TICKS)
  const ticks = []
  for (let year = firstYear; year <= lastYear; year += step) {
    ticks.push({ year, at: ((Date.UTC(year, 0) - start) / (end - start)) * 100 })
  }
  return ticks
}
