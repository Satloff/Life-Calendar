import { wallpaper } from '@/lib/wallpaper'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function GET(req: Request) {
  return wallpaper(req, 'quarters')
}
