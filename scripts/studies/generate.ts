import { stationery } from '../../lib/computer/stationery'
import { material } from '../../lib/computer/wear-map'
import { editions } from '../../lib/computer/macintosh'
import { phones } from '../../lib/shortcut'
import { occasions } from './occasions'
// Run locally with node --import tsx scripts/studies/generate.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LockControls } from '../../lib/lock-controls'
import { themes, themeLabel, type ThemeName } from '../../lib/themes'
import { dialGlyph } from '../../lib/font'
import { studies } from './art'
import { catalog, groups } from '../../lib/designs/catalog'
import { objects } from './objects'
import { collection } from './collection'

async function generate() {
  const controls = renderToStaticMarkup(createElement(LockControls))
  const paletteOptions = (selected?: ThemeName) =>
    (Object.keys(themes) as ThemeName[])
      .map(
        (name) =>
          `<option value="${name}" ${name === selected ? 'selected' : ''}>${themeLabel(name)}</option>`,
      )
      .join('')
  const options = paletteOptions('paper')
  const screens = studies.map(
    ([name, description], index) => `<figure><div class="screen" data-index="${index}">
    <span></span><b>9:41</b><svg class="scene" viewBox="-511 0 1022 1200" role="img"></svg>${controls}
    </div><figcaption><h2>${name}</h2><p>${description}</p></figcaption></figure>`,
  )
  // The offline SVG uses the same outlines as the API, including the captions.
  const alphabet = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i))
  alphabet.push('·')
  const outlines = Object.fromEntries(alphabet.map((char) => [char, dialGlyph(char)]))
  const bundle = await build({
    entryPoints: [
      'scripts/studies/browser.ts',
      'scripts/studies/orbit.ts',
      'scripts/studies/four.ts',
      'scripts/studies/eight.ts',
      'scripts/studies/compare.ts',
      'scripts/studies/computers.ts',
    ],
    outdir: 'dist',
    bundle: true,
    write: false,
    platform: 'browser',
    minify: true,
    plugins: [
      {
        name: 'embedded-font',
        setup(b) {
          b.onLoad({ filter: /wear-map\.ts$/ }, () => ({
            contents: `export const material=()=>${JSON.stringify(material())}`,
          }))
          b.onLoad({ filter: /\/lib\/font\.ts$/ }, () => ({
            contents: `
        const outlines=${JSON.stringify(outlines)}
        export const dialGlyph=character=>outlines[character]
        export function lettering(value,x,y,size,color,align="center",max=Infinity,weight=0){
          const el=document.createElementNS("http://www.w3.org/2000/svg","text")
          const attrs={x,y,fill:color,stroke:color,"stroke-width":weight,"font-size":Math.min(size,max/(.61*value.length)),
          "text-anchor":{left:"start",center:"middle",right:"end"}[align]}
          for(const [key,v] of Object.entries(attrs))el.setAttribute(key,v)
          el.textContent=value
          return el.outerHTML
        }`,
          }))
        },
      },
    ],
  })
  const script = (name: string) => bundle.outputFiles.find((f) => f.path.endsWith('/' + name + '.js'))!.text
  const read = (file: string) => readFileSync('scripts/studies/' + file, 'utf8').trim()
  const deskControls = read('desk-controls.html').replace(
    'STATIONERY',
    Object.entries(stationery)
      .map(([key, label]) => `<option value="${key}">${label}</option>`)
      .join(''),
  )
  const deskStyle = read('desk-controls.css')
  const dialog = read('photo-dialog.html')
  const template = readFileSync('scripts/studies/viewer.html', 'utf8')
  for (const [entry, title, designs] of [
    ['four', 'Four studies', collection],
    ['eight', 'Eight new studies', objects],
    ['compare', 'All calendar designs', catalog],
  ] as const) {
    const newScreens = designs
      .map(
        ({ name, description }) =>
          `<figure><button class="screen" aria-label="Enlarge ${name}"><img alt=""><span></span><b>9:41</b>${controls}</button>
    <figcaption><h2>${name}</h2><p>${description}</p></figcaption></figure>`,
      )
      .join('')
    const all = designs === catalog
    const groupsFilter = all
      ? `<select id="group" aria-label="Filter designs"><option value="" selected>All ${catalog.length} designs</option>${Object.entries(
          groups,
        )
          .map(
            ([name, list]) =>
              `<option value="${name}">${name === 'Computers' ? "Theo's Desk" : name} (${list.length})</option>`,
          )
          .join('')}</select>`
      : ''
    const birthdayControls = designs.some(({ name }) => name === 'Matches')
      ? `<label>Birthdate<input id="birth" type="date" min="0001-01-01"></label>
         <button id="birthday" type="button" style="text-decoration:underline;text-underline-offset:4px">Show birthday</button>`
      : ''
    const viewer = template
      .replace('DESK_STYLE\n', all ? deskStyle + '\n' + read('compare.css') + '\n' : '')
      .replace(
        'DESK_CONTROLS\n',
        all
          ? '<details id="desk"><summary>Customize Theo&#39;s Desk</summary><div class="settings">' +
              deskControls +
              '</div></details>\n'
          : '',
      )
      .replace('PHOTO_DIALOG\n', all ? dialog + '\n' : '')
      .replace('Daily notes', all ? 'Daily facts' : 'Daily notes')
      .replace('FILTERS', groupsFilter + birthdayControls)
      .replace(
        'PALETTES',
        `<option value="mix" ${all ? '' : 'selected'}>Paper + Midnight</option>` +
          (all ? options : paletteOptions()),
      )
      .replace('TITLE', title)
      .replace('SCREENS', newScreens)
      .replace('LOGIC', () => script(entry))
    writeFileSync('docs/' + entry + '.html', viewer)
  }
  const jumps = Object.entries(occasions)
    .map(([value, [text]]) => `<option value="${value}">${text}</option>`)
    .join('')
  const computers = readFileSync('scripts/studies/computers.html', 'utf8')
    .replace('EVENTS', jumps)
    .replace('DESK_STYLE', deskStyle)
    .replace('PHOTO_DIALOG', dialog)
    .replace('DESK_CONTROLS', deskControls)
    .replace('PALETTES', paletteOptions('mac-blue'))
    .replace('SIZES', phones.map(({ width, height }) => `<option>${width} × ${height}</option>`).join(''))
    .replace(
      'PHONES',
      editions
        .map(
          (name) =>
            `<figure><div class="phone"><img alt="${name}"><div class="overlay"><span></span><b>9:41</b>${controls}</div></div><figcaption>${name}<button aria-label="Save ${name} wallpaper">Save PNG</button></figcaption></figure>`,
        )
        .join(''),
    )
    .replace('LOGIC', () => script('computers'))
  writeFileSync('docs/computers.html', computers)
  const orbit = readFileSync('scripts/studies/orbit.html', 'utf8')
    .replace('CONTROLS', controls)
    .replace('OCCASIONS', jumps)
    .replace('OPTIONS', options)
    .replace('LOGIC', () => script('orbit'))
  writeFileSync('docs/orbit.html', orbit)
  const page = readFileSync('scripts/studies/index.html', 'utf8')
    .replace('FONT_DATA', readFileSync('public/fonts/DepartureMono-Regular.otf', 'base64'))
    .replace('OPTIONS', options)
    .replace('LOGIC', () => script('browser'))
  const full = page.replace('LAYOUT', 'all').replace('SCREENS', screens.join(''))
  writeFileSync('docs/concepts.html', full)
  const pair = page
    .replace('LAYOUT', 'pair')
    .replace('Six views of 2027', 'Bloom and Hourglass')
    .replace('SCREENS', screens.slice(-2).join(''))
  writeFileSync('docs/bloom-hourglass.html', pair)
}
void generate()
