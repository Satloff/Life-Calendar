import { instantPhoto } from '@/lib/background'
import { paint } from '@/lib/computer/palette'
import { stationery, type Stationery } from '@/lib/computer/stationery'
import { compose } from '@/lib/composition'
import { byId } from '@/lib/designs'
import { render } from '@/lib/designs/study'
import { getParams } from '@/lib/params'
import { themes } from '@/lib/themes'
import { pngResponse } from '@/lib/wallpaper'

export const runtime = 'nodejs'

export async function GET(req: Request, context: { params: Promise<{ design: string }> }) {
  const { design } = await context.params
  const q = new URL(req.url).searchParams
  const computer = design === 'theos-desk'
  const study = byId.get(design)
  if (!study) return new Response('Unknown wallpaper', { status: 404 })
  const p = getParams(req.url)
  const colors = computer && p.color ? paint(p.color) : themes[p.theme]
  const sticky = q.get('sticky') ?? 'rotate'
  const art = render(
    study,
    p.date,
    colors,
    !p.hideFacts,
    p.birthdate,
    computer
      ? {
          wear: q.get('wear') === '1',
          choice: Object.hasOwn(stationery, sticky) ? (sticky as Stationery) : 'rotate',
          details: q.get('desk') !== '0',
          photo: q.get('print') === '0' ? 'off' : await instantPhoto(p.bg),
        }
      : undefined,
  )
  const svg = Buffer.from(compose(p.width, p.height, art))
  return pngResponse(p, colors.bg, svg, computer)
}
