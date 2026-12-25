import type { LanguageCount } from '../api/types.ts'
import { languageColor } from '../lib/languages.ts'

const SHOWN = 8

interface Props {
  languages: LanguageCount[]
  selected: string | null
  onSelect: (language: string | null) => void
}

export function LanguageBreakdown({ languages, selected, onSelect }: Props) {
  return (
    <section className="languages">
      <h2>Languages</h2>
      <p>Main language of each repository, forks left out. Pick one to filter.</p>
      <div className="languages__bar" aria-hidden="true">
        {languages.map(({ name, repos }) => (
          <span key={name} style={{ flexGrow: repos, background: languageColor(name) }} />
        ))}
      </div>
      <ul>
        {languages.slice(0, SHOWN).map(({ name, repos }) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={selected === name}
              onClick={() => onSelect(selected === name ? null : name)}
            >
              <span className="swatch" style={{ background: languageColor(name) }} />
              {name}
              <span className="languages__count">{repos}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
