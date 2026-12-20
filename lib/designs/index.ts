import { catalog, deskDesign } from './catalog'
import type { Design } from './link'

const slug = (study: (typeof catalog)[number]) =>
  study === deskDesign ? 'theos-desk' : study.name.toLowerCase()
export const byId = new Map(catalog.map((study) => [slug(study), study]))

// Start with a mix of calendars and illustrations on the first preview page.
const first = ['days', 'theos-desk', 'orbit', 'matches']
const rank = (id: string) => (first.includes(id) ? first.indexOf(id) : first.length)
export const designs = catalog
  .map<Design>((study) => ({
    id: slug(study),
    name: study.name,
    description: study.description,
  }))
  .sort((a, b) => rank(a.id) - rank(b.id))
