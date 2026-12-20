import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Only Wear needs the grain map. The offline gallery inlines the same JPEG.
let texture: string | undefined
export function material() {
  return (texture ??=
    'data:image/jpeg;base64,' + readFileSync(join(process.cwd(), 'lib/computer/patina.jpg'), 'base64'))
}
