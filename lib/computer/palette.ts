import { themes, type Theme } from '../themes'

export const desktop = themes['mac-blue']
export const desktopBlue = desktop.bg

// Custom paint needs readable lettering on both light and dark backgrounds.
export function paint(bg: string): Theme {
  if (bg.toLowerCase() === desktopBlue) return desktop
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(bg.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const done = light < 0.179 ? '#ffffff' : light < 0.215 ? '#000000' : '#10151a'
  const now = light > 0.42 ? '#71371c' : light < 0.07 ? '#ffb28c' : done
  const heading = light > 0.42 ? now : light < 0.07 ? '#ffdaaf' : done
  return { ...themes.paper, bg, done, now, heading }
}
