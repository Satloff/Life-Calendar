import type { Stationery } from '../computer/stationery'
import type { ThemeName } from '../themes'

export type Design = {
  id: string
  name: string
  description: string
}
export type Settings = {
  theme: ThemeName | 'random'
  birth?: string
  photo?: string
  color?: string
  note?: Stationery
  wear?: boolean
  details?: boolean
  facts?: boolean
  polaroid?: boolean
}

// The preview date belongs only on the displayed image, never on a daily Shortcut.
export function collectionPath(
  design: Design,
  size: { width: number; height: number },
  settings: Settings,
  tz: string,
) {
  const { theme, birth, photo, color, note, details, facts, polaroid } = settings
  const params = new URLSearchParams({
    width: String(size.width),
    height: String(size.height),
    theme,
  })
  if (tz) params.set('tz', tz)
  if (birth) params.set('birthdate', birth)
  if (facts === false) params.set('notes', '0')
  if (design.id === 'theos-desk') {
    if (color) params.set('color', color.slice(1))
    if (note && note !== 'rotate') params.set('sticky', note)
    if (settings.wear) params.set('wear', '1')
    if (details === false && settings.wear) params.set('desk', '0')
    if (polaroid === false) params.set('print', '0')
  }
  if (photo?.trim() && (design.id !== 'theos-desk' || polaroid !== false)) params.set('bg', photo.trim())
  return '/api/collection/' + design.id + '?' + params
}
