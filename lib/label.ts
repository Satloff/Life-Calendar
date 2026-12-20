import { dialGlyph } from './font'

// Measure with the same glyph advances and tracking used by the SVG renderer.
export function labelWidth(text: string, size: number, tracking: number) {
  const letters = Array.from(text, dialGlyph)
  return (
    letters.reduce((width, glyph) => width + (glyph.width * size) / 1000, 0) +
    Math.max(0, letters.length - 1) * tracking
  )
}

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
  anchor: 'baseline' | 'middle' = 'baseline',
) {
  const letters = Array.from(text, dialGlyph)
  const advance = (tracking * 1000) / size
  const width = letters.reduce((sum, g) => sum + g.width + advance, -advance)
  const scale = Math.min(size / 1000, max / width)
  // Center the actual outlines, including descenders, after fitting long headings.
  if (anchor === 'middle') {
    const top = Math.min(...letters.map((g) => g.top))
    const bottom = Math.max(...letters.map((g) => g.bottom))
    y -= ((top + bottom) / 2) * scale
  }
  let cursor = -width / 2
  const parts = letters.map(({ width, path }) => {
    const start = cursor
    cursor += width + advance
    return path ? `<path transform="translate(${start} 0)" d="${path}"/>` : ''
  })
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${ink}" stroke="${ink}" stroke-width="${(weight * 1000) / size}" stroke-linejoin="round">${parts.join('')}</g>`
}
