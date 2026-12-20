import { mountDesk } from './computer-controls'
import { desktop } from '../../lib/computer/palette'
import { themes, type ThemeName } from '../../lib/themes'
import { birthday, calendarDate, parseDate, yearProgress } from '../../lib/calendar'
import { phones } from '../../lib/shortcut'
import { compose } from '../../lib/composition'
import { macintosh, editions } from '../../lib/computer/macintosh'
import { jumpDate, occasions } from './occasions'
import { screenEvent } from '../../lib/computer/crt'

const input = (id: string) => document.querySelector<HTMLInputElement>('#' + id)!
const button = (id: string) => document.querySelector<HTMLButtonElement>('#' + id)!
const birth = input('birth'),
  calendar = input('date'),
  day = input('day'),
  facts = input('notes'),
  overlay = input('overlay')
const play = button('play'),
  previous = button('previous'),
  next = button('next')
const jump = document.querySelector<HTMLSelectElement>('#occasion')!
const palette = document.querySelector<HTMLSelectElement>('#theme')!
const size = document.querySelector<HTMLSelectElement>('#size')!
const status = document.querySelector('aside')!
const hint = status.textContent
const figures = Array.from(document.querySelectorAll('figure'))
const stamp = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})
const desk = mountDesk(draw, stop, (message) => {
  status.textContent = message
})
let date = parseDate(calendar.value)!
let timer: number | undefined
let paused = false
function stop(pause = false) {
  window.clearTimeout(timer)
  timer = undefined
  paused = pause
  play.textContent = paused ? 'Resume' : 'Play'
}
function draw() {
  const { day: ordinal, total } = yearProgress(date)
  const phone = phones[size.selectedIndex]
  const text = stamp.format(date)
  day.max = String(total)
  day.value = String(ordinal)
  calendar.value = date.toISOString().slice(0, 10)
  day.setAttribute('aria-valuetext', text)
  previous.disabled = ordinal === 1
  next.disabled = ordinal === total
  status.textContent = hint
  const settings = desk.options(themes[palette.value as ThemeName] ?? desktop)
  figures.forEach((figure, i) => {
    figure.hidden = (editions[i] === 'Wear') !== settings.wear
    const screen = figure.querySelector<HTMLElement>('.phone')!
    screen.style.color = settings.colors.done
    screen.style.aspectRatio = phone.width + '/' + phone.height
    figure.querySelector<HTMLElement>('.overlay')!.hidden = !overlay.checked
    figure.querySelector('span')!.textContent = text
    const content = macintosh(date, parseDate(birth.value), editions[i], {
      ...settings,
      facts: facts.checked,
    })
    const img = figure.querySelector('img')!
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(compose(phone.width, phone.height, content, settings.colors.bg))
    img.alt = editions[i] + ' on ' + text
  })
}
function select(ordinal: number) {
  date = calendarDate(date.getUTCFullYear(), 1, ordinal)
  draw()
}
day.oninput = () => {
  stop()
  select(Number(day.value))
}
calendar.onchange = () => {
  stop()
  if (calendar.validity.valid) date = parseDate(calendar.value) ?? date
  draw()
}
previous.onclick = () => {
  stop()
  select(Number(day.value) - 1)
}
next.onclick = () => {
  stop()
  select(Number(day.value) + 1)
}
palette.onchange = desk.resetColor
facts.onchange = overlay.onchange = size.onchange = draw
function advance() {
  // Hold greetings long enough to read them, then finish on the restored machine.
  const delay = screenEvent(date, parseDate(birth.value)) ? 900 : 60
  timer = window.setTimeout(() => {
    if (day.value === day.max) {
      stop()
      if (date.getUTCFullYear() < 9999) select(Number(day.max) + 1)
      return
    }
    select(Number(day.value) + 1)
    advance()
  }, delay)
}
play.onclick = () => {
  if (timer !== undefined) {
    stop(true)
    return
  }
  if (!paused) select(1)
  paused = false
  play.textContent = 'Pause'
  advance()
}
birth.onchange = () => {
  stop()
  const dob = parseDate(birth.value)
  date = birthday(dob, Math.max(date.getUTCFullYear(), dob?.getUTCFullYear() ?? 0)) ?? date
  draw()
}
jump.onchange = () => {
  stop()
  const kind = jump.value as keyof typeof occasions
  jump.value = ''
  if (!Object.hasOwn(occasions, kind)) return
  const sample = (kind === 'birthday' || kind === 'rocket') && !birth.value
  if (sample) birth.value = '1992-08-12'
  const dob = parseDate(birth.value)
  const target = jumpDate(kind, date, dob)
  if (!target) {
    status.textContent = 'Choose an earlier birthdate to preview this event.'
    return
  }
  const year = date.getUTCFullYear()
  date = target
  draw()
  if (sample) status.textContent = 'Using August 12, 1992 as a sample birthday. Enter yours to change it.'
  else if (kind !== 'birthday' && birthday(dob, date.getUTCFullYear())?.getTime() === date.getTime())
    status.textContent = 'Birthday wishes take priority. Clear the birthdate to see the holiday.'
  else if (date.getUTCFullYear() !== year)
    status.textContent = 'Showing ' + occasions[kind][0] + ' in ' + date.getUTCFullYear() + '.'
}
figures.forEach((figure, i) => {
  figure.querySelector('button')!.onclick = async () => {
    stop()
    const image = new Image()
    image.src = figure.querySelector('img')!.src
    const { width, height } = phones[size.selectedIndex]
    const filename = 'Theos-Desk-' + editions[i] + '-' + calendar.value + '.png'
    try {
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(image, 0, 0)
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = filename
      link.click()
    } catch {
      status.textContent = 'Open the gallery in a browser to save the wallpaper.'
    }
  }
})
draw()
