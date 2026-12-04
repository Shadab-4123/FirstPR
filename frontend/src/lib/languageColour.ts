/** GitHub's own language colours (github-linguist), so a language looks the way it does on GitHub. */
const COLOURS: Record<string, string> = {
  python: '#3572A5',
  javascript: '#f1e05a',
  typescript: '#3178c6',
  go: '#00ADD8',
  rust: '#dea584',
  java: '#b07219',
  'c++': '#f34b7d',
  'c#': '#178600',
  c: '#555555',
  ruby: '#701516',
  php: '#4F5D95',
  kotlin: '#A97BFF',
  swift: '#F05138',
  dart: '#00B4AB',
  scala: '#c22d40',
  elixir: '#6e4a7e',
  haskell: '#5e5086',
  lua: '#000080',
  shell: '#89e051',
  html: '#e34c26',
  css: '#563d7c',
  vue: '#41b883',
  svelte: '#ff3e00',
  'jupyter notebook': '#DA5B0B',
  zig: '#ec915c',
  nix: '#7e7eff',
  r: '#198CE7',
  julia: '#a270ba',
  clojure: '#db5855',
  'objective-c': '#438eff',
  perl: '#0298c3',
  ocaml: '#ef7a08',
  mdx: '#fcb32c',
}

/** A stable colour for any language; unknown ones get one picked from their name. */
export const languageColour = (name: string | null | undefined): string => {
  if (!name) return '#9aa4b5'
  const known = COLOURS[name.toLowerCase()]
  if (known) return known
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return `hsl(${hash % 360} 55% 50%)`
}
