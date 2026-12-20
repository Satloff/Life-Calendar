import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LockControls } from '../lib/lock-controls'
import { readFileSync, writeFileSync } from 'node:fs'
import { layouts } from '../lib/constants'
import { getParams } from '../lib/params'
import { themes, orbitAccent, themeLabel, type ThemeName } from '../lib/themes'
import { artwork } from '../lib/wallpaper'

// This standalone proof embeds only the vector paths. Reusing the geometry
// keeps the gallery small and switching palettes doesn't need a server.
const dates = ['2027-05-29', '2027-07-20', '2027-08-12', '2027-10-31', '2027-12-31', '2028-02-29']
const defaultThemes: Record<(typeof layouts)[number], ThemeName> = {
  days: 'amber',
  months: 'midnight',
  quarters: 'retro',
  life: 'rose',
  orbit: 'paper',
  classic: 'sage',
  wear: 'midnight',
}
function palette(name: ThemeName) {
  return (
    Object.entries(themes[name])
      .map(([key, value]) => '--' + key + ':' + value)
      .join(';') +
    ';--orbit:' +
    orbitAccent(themes[name]) +
    ';--clock:' +
    (['rose', 'amber', 'midnight'].includes(name) ? '#fff8ee' : '#25201a')
  )
}
function example(date: string, layout: (typeof layouts)[number]) {
  const p = getParams('https://example.org/?width=1206&height=2622&birthdate=1992-08-12&date=' + date)
  let svg = artwork(layout, p).toString().replace('width="1206" height="2622"', 'viewBox="0 0 1206 2622"')
  for (const [key, value] of Object.entries(themes.amber))
    svg = svg.replaceAll(
      value,
      'var(--' +
        ((layout === 'orbit' || layout === 'quarters' || layout === 'classic' || layout === 'wear') &&
        key === 'now'
          ? 'orbit'
          : key) +
        ')',
    )
  // Every inline SVG needs its own clip paths, patterns and references.
  const prefix = layout + '-' + date + '-'
  return svg.replace(/[ \t]+$/gm, '').replace(/(id="|xlink:href="#|url\(#)([\w-]+)/g, '$1' + prefix + '$2')
}
const captions = dates.map((date) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'UTC',
  }).format(new Date(date)),
)
const choices = dates
  .map((date, i) => `<option value="${i}">${captions[i].split(', ')[1]}, ${date.slice(0, 4)}</option>`)
  .join('')
const switches = (Object.keys(themes) as ThemeName[])
  .map((key) => `<option value="${key}">${themeLabel(key)}</option>`)
  .join('')
const screens = layouts
  .filter((l) => l !== 'wear')
  .map((layout) => {
    const theme = defaultThemes[layout]
    const desk = layout === 'classic'
    return `<figure data-theme="${theme}" style="${palette(theme)}">
    <div class="screen">
      ${renderToStaticMarkup(createElement(LockControls))}
      <div class="clock"><span>${captions[0]}</span><b>9:41</b></div>
      ${dates.map((d, i) => `<div class="view" ${i ? 'hidden' : ''}>${example(d, layout)}${desk ? '<div hidden class="wear">' + example(d, 'wear') + '</div>' : ''}</div>`).join('')}
    </div>
    <figcaption>${desk ? "Theo's Desk" : layout}</figcaption>
    ${desk ? '<select aria-label="Desk mode" id="mode"><option>Classic</option><option>Wear</option></select>' : ''}
  </figure>`
  })
  .join('')
const styles = Object.fromEntries((Object.keys(themes) as ThemeName[]).map((key) => [key, palette(key)]))
const page = readFileSync('scripts/gallery.html', 'utf8')
  .replace('<!-- choices -->', choices)
  .replace('<!-- themes -->', switches)
  .replace('<!-- screens -->', screens)
  .replace('/* data */', 'const palettes=' + JSON.stringify(styles) + ', dates=' + JSON.stringify(captions))
writeFileSync('docs/gallery.html', page.replace(/[ \t]+$/gm, ''))
