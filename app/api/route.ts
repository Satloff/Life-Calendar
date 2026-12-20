import { designs } from '@/lib/designs'
import { NextResponse } from 'next/server'

import { themes } from '@/lib/themes'

const DOCS = {
  name: 'Life Calendar API',
  description: 'Generate dynamic wallpapers to track your year and life progress',
  baseUrl: 'https://life-cal-theo.vercel.app',
  collection: {
    path: '/api/collection/{design}',
    designs: designs.map((item) => item.id),
    description: 'Daily PNGs with optional facts. Use notes=0 to hide facts.',
    desk: {
      path: '/api/collection/theos-desk',
      wear: '1 to age the computer. Defaults to Classic.',
      sticky: ['rotate', 'love', 'great', 'doodles', 'off'],
      desk: '0 to hide the tea and desk details in Wear',
      print: '0 to hide the Polaroid',
    },
  },
  endpoints: {
    '/api/days': {
      description: 'Year progress as a grid of 365 or 366 days',
      example: '/api/days?width=1206&height=2622&theme=amber',
    },
    '/api/months': {
      description: 'Year progress as 12 monthly grids (4×3 layout)',
      example: '/api/months?width=1206&height=2622&theme=midnight',
    },
    '/api/quarters': {
      description: 'Four quarterly dot grids in a 2 by 2 layout with Sunday as the first column',
      example: '/api/quarters?width=1206&height=2622&theme=retro',
    },
    '/api/life': {
      description: 'Life progress as weeks until age 90',
      example: '/api/life?width=1206&height=2622&theme=sage&birthdate=1990-01-15',
    },
    '/api/orbit': {
      description: 'A dial with one tick per day, divided into twelve months',
      example: '/api/orbit?width=1206&height=2622&theme=amber',
    },
    '/api/classic': {
      description: 'A vintage computer with a year progress bar, birthdays and daily facts',
      example: '/api/classic?width=1206&height=2622&color=809eb2',
    },
    '/api/wear': {
      description: 'A vintage computer that wears down over the year and resets on January 1',
      example: '/api/wear?width=1206&height=2622&theme=paper',
    },
  },
  parameters: {
    width: { type: 'number', default: 1179, description: 'Image width in pixels' },
    height: { type: 'number', default: 2556, description: 'Image height in pixels' },
    theme: {
      type: 'string',
      default: 'amber',
      description: 'Color theme',
      options: [...Object.keys(themes), 'random'],
    },
    notes: {
      type: 'string',
      description:
        'The collection, Classic and Wear show daily facts unless notes=0. Use notes=1 to enable facts on /api/orbit.',
    },
    color: {
      type: 'string',
      description:
        'Theo’s Desk, including /api/classic and /api/wear. Override the background with six hexadecimal digits, e.g. 809eb2.',
    },
    tz: {
      type: 'string',
      default: 'UTC',
      description: 'IANA time zone for today. Explicit dates take priority.',
    },
    date: { type: 'string', default: 'today', description: 'Current date (ISO format: 2024-01-15)' },
    birthdate: {
      type: 'string',
      default: 'null',
      description: 'Birth date for highlighting. Life defaults to 1990-01-01.',
    },
    bg: {
      type: 'string',
      default: 'null',
      description:
        'Public image URL. Both modes of Theo’s Desk put the photo in the Polaroid. Other layouts use it as the background.',
    },
  },
  usage: {
    'iOS Shortcuts':
      'Use "Get Contents of URL" action with your API URL, then "Set Wallpaper Photo" to Lock Screen',
    'Direct Link': 'Access any endpoint URL directly in a browser to download the image',
  },
}

export async function GET() {
  return NextResponse.json(DOCS, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}
