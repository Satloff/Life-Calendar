import { isComputer, type Layout } from './constants'
import type { ThemeName } from './themes'

export const phones = [
  { name: 'iPhone 17 / 17 Pro / 16 Pro', width: 1206, height: 2622 },
  { name: 'iPhone 17 Pro Max / 16 Pro Max', width: 1320, height: 2868 },
  { name: 'iPhone 16 Plus / 15 Plus / 15 Pro Max / 14 Pro Max', width: 1290, height: 2796 },
  { name: 'iPhone 16 / 15 / 15 Pro / 14 Pro', width: 1179, height: 2556 },
  { name: 'iPhone 14 Plus / 13 Pro Max', width: 1284, height: 2778 },
  { name: 'iPhone 14 / 13 / 13 Pro', width: 1170, height: 2532 },
  { name: 'iPhone 13 mini', width: 1080, height: 2340 },
]

export function shortcutPath(
  layout: Layout,
  phone: (typeof phones)[number],
  theme: ThemeName | 'random',
  birthdate: string,
  bg: string,
  tz: string,
  notes = isComputer(layout),
  color = '',
) {
  const query = new URLSearchParams({ width: String(phone.width), height: String(phone.height), theme })
  if (birthdate) query.set('birthdate', birthdate)
  if (bg.trim()) query.set('bg', bg.trim())
  if (layout === 'orbit' && notes) query.set('notes', '1')
  if (isComputer(layout)) {
    if (!notes) query.set('notes', '0')
    if (/^#[0-9a-f]{6}$/i.test(color)) query.set('color', color.slice(1))
  }
  if (tz) query.set('tz', tz)
  return '/api/' + layout + '?' + query
}
