export const themes = {
  /** Dark amber/orange theme */
  amber: { bg: '#1a1612', done: '#e89028', now: '#ff5500', future: '#60432a', special: '#e84393' },
  /** Dark theme with white text */
  midnight: { bg: '#1a1a1a', done: '#ffffff', now: '#ff6b47', future: '#505052', special: '#00d9ff' },
  /** Light cream with blue accents */
  retro: { bg: '#f0ede6', done: '#3d5a9f', now: '#e63946', future: '#acb9d0', special: '#9b59b6' },
  /** Light warm cream with dark text */
  terminal: { bg: '#d4cfc4', done: '#2a2a2a', now: '#c41e3a', future: '#a8a090', special: '#8e44ad' },
  /** Light paper-like with dark text */
  paper: { bg: '#f5f2eb', done: '#2d2d2d', now: '#e63946', future: '#b9b4aa', special: '#9b59b6' },
  /** Mustard orange with blue accents - vintage duck style */
  duck: { bg: '#d4a039', done: '#1a4a6e', now: '#0d3a5c', future: '#ad7328', special: '#922238' },
  /** Cream/beige with blueprint blue */
  blueprint: { bg: '#e8e0d0', done: '#2a4a8a', now: '#1a3a7a', future: '#a9adbb', special: '#8a2a4a' },
  /** Sage green with terracotta accents */
  sage: { bg: '#a8b8a8', done: '#743927', now: '#6a3a2a', future: '#809581', special: '#3a6a8b' },
  /** Pink/rose theme */
  rose: { bg: '#1a1216', done: '#e890a8', now: '#ff4080', future: '#613348', special: '#00d9ff' },
} as const

export type ThemeName = keyof typeof themes
export type Theme = Readonly<Record<keyof (typeof themes)[ThemeName], string>>

export function orbitAccent(theme: Theme) {
  return theme === themes.paper ? '#ff5108' : theme.now
}
