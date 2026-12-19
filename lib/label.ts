import { dialGlyph } from './font'

// Use the same outlines for the PNG and offline dial, with no client font or
// network request. Scale long labels to fit their available space.
export function label(
  text: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  weight: number,
  tracking: number,
  max = Infinity,
) {
  const letters = Array.from(text, dialGlyph)
  const advance = (tracking * 1000) / size
  const width = letters.reduce((sum, g) => sum + g.width + advance, -advance)
  const scale = Math.min(size / 1000, max / width)
  let cursor = -width / 2
  const parts = letters.map(({ width, path }) => {
    const start = cursor
    cursor += width + advance
    return path ? `<path transform="translate(${start} 0)" d="${path}"/>` : ''
  })
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${ink}" stroke="${ink}" stroke-width="${(weight * 1000) / size}" stroke-linejoin="round">${parts.join('')}</g>`
}
