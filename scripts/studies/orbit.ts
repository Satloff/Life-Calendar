import { dial } from '../../lib/dial'
import { compose } from '../../lib/composition'
import { calendarDate, parseDate, yearProgress } from '../../lib/calendar'
import { themes, type ThemeName } from '../../lib/themes'
import { phones } from '../../lib/shortcut'

const day = document.querySelector<HTMLInputElement>('#day')!
const date = document.querySelector<HTMLInputElement>('#date')!
const palette = document.querySelector<HTMLSelectElement>('#palette')!
const size = document.querySelector<HTMLSelectElement>('#size')!
const screen = document.querySelector<HTMLElement>('.screen')!
const image = document.querySelector<HTMLImageElement>('img')!
const button = document.querySelector('button')!
const status = document.querySelector('small')!
const hint = status.textContent
const label = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})
for (const { width, height } of phones) size.add(new Option(width + ' × ' + height))
let selected = parseDate(date.value)!
function draw() {
  const { width, height } = phones[size.selectedIndex]
  const { day: ordinal, total } = yearProgress(selected)
  const theme = palette.value as ThemeName
  const colors = themes[theme]
  day.max = String(total)
  day.value = String(ordinal)
  day.setAttribute('aria-valuetext', date.value)
  screen.style.aspectRatio = width + '/' + height
  screen.style.color = ['midnight', 'rose', 'amber'].includes(theme) ? '#fffaf2' : '#262624'
  screen.querySelector('span')!.textContent = label.format(selected)
  const svg = compose(width, height, dial(selected, colors), colors.bg)
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  status.textContent = hint
}
day.oninput = () => {
  selected = calendarDate(selected.getUTCFullYear(), 1, Number(day.value))
  date.value = selected.toISOString().slice(0, 10)
  draw()
}
date.onchange = () => {
  selected = parseDate(date.value) ?? selected
  date.value = selected.toISOString().slice(0, 10)
  draw()
}
palette.onchange = size.onchange = draw
button.onclick = async () => {
  const source = new Image()
  source.src = image.src
  const name = 'Orbit-' + palette.value + '-' + date.value + '.png'
  try {
    await source.decode()
    const canvas = document.createElement('canvas')
    canvas.width = source.naturalWidth
    canvas.height = source.naturalHeight
    canvas.getContext('2d')!.drawImage(source, 0, 0)
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = name
    link.click()
  } catch {
    status.textContent = 'Could not save the PNG. Open this file in a browser and try again.'
  }
}
draw()
