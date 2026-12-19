import { readFileSync } from 'node:fs'

// generate.ts inlines this same map so the preview works offline.
export const material = 'data:image/jpeg;base64,' + readFileSync('scripts/studies/patina.jpg', 'base64')
