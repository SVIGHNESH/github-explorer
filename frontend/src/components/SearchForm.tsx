import { useState, type FormEvent } from 'react'
import { parseUsername } from '../lib/username.ts'

interface Props {
  initial: string
  onSearch: (username: string) => void
}

export function SearchForm({ initial, onSearch }: Props) {
  const [value, setValue] = useState(initial)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const username = parseUsername(value)
    if (!username) return
    setValue(username)
    onSearch(username)
  }

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="username">
        GitHub username
      </label>
      <input
        id="username"
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="GitHub username"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        required
      />
      <button type="submit">Search</button>
    </form>
  )
}
