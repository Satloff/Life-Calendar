// Run locally with node --import tsx scripts/studies/generate.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { parse } from '@shuding/opentype.js'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LockControls } from '../../lib/lock-controls'
import { themes } from '../../lib/themes'
import { dialGlyph } from '../../lib/font'
import { months } from '../../lib/constants'
import { studies } from './art'

async function generate() {
  const controls = renderToStaticMarkup(createElement(LockControls))
  const options = Object.keys(themes)
    .map(
      (name) =>
        `<option value="${name}" ${name === 'paper' ? 'selected' : ''}>${name[0].toUpperCase() + name.slice(1)}</option>`,
    )
    .join('')
  const screens = studies.map(
    ([name, description], index) => `<figure><div class="screen" data-index="${index}">
    <span></span><b>9:41</b><svg class="scene" viewBox="-511 0 1022 1200" role="img"></svg>${controls}
    </div><figcaption><h2>${name}</h2><p>${description}</p></figcaption></figure>`,
  )
  const alphabet = new Set(months.join('') + '0123456789% days left Year complete')
  const outlines = Object.fromEntries(Array.from(alphabet, (char) => [char, dialGlyph(char)]))
  // Image-backed SVGs cannot fetch fonts. Embed just the printable glyphs
  // used by daily notes, at their native size, for a portable PNG export.
  const mono = parse(Uint8Array.from(readFileSync('public/fonts/DepartureMono-Regular.otf')).buffer)
  const characters = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i))
  const monoPaths = Object.fromEntries(
    characters.map((ch) => [ch, mono.getPath(ch, 0, 0, 1000).toPathData(3)]),
  )
  const bundle = await build({
    entryPoints: ['scripts/studies/browser.ts', 'scripts/studies/orbit.ts'],
    outdir: 'dist',
    bundle: true,
    write: false,
    platform: 'browser',
    minify: true,
    plugins: [
      {
        name: 'embedded-font',
        setup(b) {
          b.onResolve({ filter: /^\.\/font$/ }, (args) =>
            args.importer.endsWith('/lib/caption.ts')
              ? { path: 'caption-font', namespace: 'vector' }
              : undefined,
          )
          b.onLoad({ filter: /^caption-font$/, namespace: 'vector' }, () => ({
            contents: `
            const paths=${JSON.stringify(monoPaths)}
            const width=${mono.getAdvanceWidth('A', 1000)}
            export function lettering(text,x,y,size,color,align='left',maxWidth=Infinity){
              const scale=Math.min(size/1000,maxWidth/(text.length*width))
              const glyphs=Array.from(text,(ch,i)=>'<path transform="translate('+i*width+' 0)" d="'+paths[ch]+'"/>')
              return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill="'+color+'">'+glyphs.join('')+'</g>'
            }`,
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
  const orbit = readFileSync('scripts/studies/orbit.html', 'utf8')
    .replace('CONTROLS', controls)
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
