import { parseDate, todayIn } from './calendar'
import { DEFAULTS } from './constants'
import { themes, type ThemeName } from './themes'

const names = Object.keys(themes) as ThemeName[]
function dimension(value: string | null, fallback: number) {
  const n = parseInt(value ?? '', 10)
  return n > 0 && n <= 8192 ? n : fallback
}

export function getParams(url: string, now = new Date()) {
  const q = new URL(url).searchParams
  const color = q.get('color') ?? ''
  const key = q.get('theme') || DEFAULTS.THEME
  const theme =
    key === 'random'
      ? names[Math.floor(Math.random() * names.length)]
      : Object.hasOwn(themes, key)
        ? (key as ThemeName)
        : DEFAULTS.THEME
  const width = dimension(q.get('width'), DEFAULTS.WIDTH)
  const height = dimension(q.get('height'), DEFAULTS.HEIGHT)
  const dimensions =
    width * height <= 16_777_216 ? { width, height } : { width: DEFAULTS.WIDTH, height: DEFAULTS.HEIGHT }
  return {
    ...dimensions,
    theme,
    date: parseDate(q.get('date')) ?? todayIn(now, q.get('tz') || 'UTC'),
    birthdate: parseDate(q.get('birthdate')),
    bg: q.get('bg'),
    notes: q.get('notes') === '1',
    hideFacts: q.get('notes') === '0',
    color: /^[0-9a-f]{6}$/i.test(color) ? '#' + color : null,
  }
}

export type WallpaperParams = ReturnType<typeof getParams>
