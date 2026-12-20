import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from '@shuding/opentype.js'

// Local vector outlines keep the same lettering on every host. The literal
// path also lets Next trace this asset into the deployed function.
const font = parse(
  Uint8Array.from(readFileSync(join(process.cwd(), 'public/fonts/DepartureMono-Regular.otf'))).buffer,
)

export function lettering(
  value: string,
  x: number,
  baseline: number,
  size: number,
  color: string,
  align: 'left' | 'right' | 'center' = 'center',
  maxWidth = Infinity,
  weight = 0,
) {
  const width = font.getAdvanceWidth(value, size)
  const scale = Math.min(1, maxWidth / width)
  const offset = align === 'center' ? width / 2 : align === 'right' ? width : 0
  const path = font.getPath(value, x - offset * scale, baseline, size * scale).toPathData(2)
  return `<path fill="${color}" stroke="${color}" stroke-width="${weight}" d="${path}"/>`
}

// The dial and daily captions share Geist from the pinned Next installation.
function loadDialFace() {
  try {
    return parse(
      Uint8Array.from(
        readFileSync(join(process.cwd(), 'node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf')),
      ).buffer,
    )
  } catch {
    // Keep Shortcuts working if a future Next version moves its bundled font.
    return font
  }
}
let dialFace: ReturnType<typeof parse> | undefined
const glyphs = new Map<string, { width: number; path: string; top: number; bottom: number }>()
export function dialGlyph(character: string) {
  const hit = glyphs.get(character)
  if (hit) return hit
  dialFace ??= loadDialFace()
  const outline = dialFace.getPath(character, 0, 0, 1000)
  const ys = outline.commands.flatMap(({ y }) => y === undefined ? [] : [y])
  const glyph = {
    width: dialFace.getAdvanceWidth(character, 1000),
    path: outline.toPathData(2),
    top: Math.min(0, ...ys),
    bottom: Math.max(0, ...ys),
  }
  glyphs.set(character, glyph)
  return glyph
}
