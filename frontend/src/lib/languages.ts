/** GitHub's language hues, darkened where the original is too pale for a white page. */
const COLORS: Record<string, string> = {
  JavaScript: '#d9a900',
  TypeScript: '#3178c6',
  Python: '#2f6a9f',
  Java: '#b07219',
  Kotlin: '#a157f0',
  Go: '#00a5cf',
  Rust: '#c4683c',
  C: '#5c5c66',
  'C++': '#e0457b',
  'C#': '#178600',
  Ruby: '#8c1d18',
  PHP: '#5b67a8',
  Swift: '#f05138',
  Dart: '#009e93',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Shell: '#5fa826',
  Vue: '#2f9e6e',
  Svelte: '#ff3e00',
  'Jupyter Notebook': '#d4650a',
  Lua: '#1c1c96',
  Perl: '#0298c3',
  Assembly: '#7a5a1e',
  Makefile: '#427819',
}

const OTHER = '#8d897c'

export const languageColor = (language: string | null) => (language && COLORS[language]) || OTHER
