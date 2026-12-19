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
