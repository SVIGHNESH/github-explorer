export interface User {
  login: string
  name: string | null
  bio: string | null
  location: string | null
  website: string | null
  avatarUrl: string
  url: string
  followers: number
  following: number
  publicRepos: number
  createdAt: string
}

export interface Repo {
  name: string
  description: string | null
  language: string | null
  url: string
  stars: number
  forks: number
  fork: boolean
  archived: boolean
  createdAt: string
  pushedAt: string | null
}

export interface LanguageCount {
  name: string
  repos: number
}

export interface Profile {
  user: User
  repos: Repo[]
  languages: LanguageCount[]
}
