import { jumpDate, occasions } from './occasions'
import { dailyNote, noteTitle } from '../../lib/events'
import { orbit } from '../../lib/orbit'
import { compose } from '../../lib/composition'
import { birthday, calendarDate, parseDate, yearProgress } from '../../lib/calendar'
import { themes, type ThemeName } from '../../lib/themes'
import { phones } from '../../lib/shortcut'

const occasion = document.querySelector<HTMLSelectElement>('#occasion')!
const birth = document.querySelector<HTMLInputElement>('#birth')!
const day = document.querySelector<HTMLInputElement>('#day')!
const date = document.querySelector<HTMLInputElement>('#date')!
const palette = document.querySelector<HTMLSelectElement>('#palette')!
const size = document.querySelector<HTMLSelectElement>('#size')!
const screen = document.querySelector<HTMLElement>('.screen')!
const image = document.querySelector<HTMLImageElement>('img')!
const button = document.querySelector<HTMLButtonElement>('#save')!
const previous = document.querySelector<HTMLButtonElement>('#previous')!
const next = document.querySelector<HTMLButtonElement>('#next')!
const notes = document.querySelector<HTMLInputElement>('#notes')!
const noteDate = document.querySelector<HTMLElement>('#note-date')!
const noteText = document.querySelector<HTMLElement>('#note-text')!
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
  previous.disabled = ordinal === 1
  next.disabled = ordinal === total
  const birthdate = parseDate(birth.value)
  const note = dailyNote(selected, birthdate)
  noteDate.textContent = noteTitle(note) ?? ''
  noteText.textContent = note.text
  const svg = compose(width, height, orbit(selected, colors, birthdate, notes.checked), colors.bg)
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  status.textContent = hint
}
function selectDay(ordinal: number) {
  selected = calendarDate(selected.getUTCFullYear(), 1, ordinal)
  date.value = selected.toISOString().slice(0, 10)
  draw()
}
day.oninput = () => selectDay(Number(day.value))
previous.onclick = () => selectDay(Number(day.value) - 1)
next.onclick = () => selectDay(Number(day.value) + 1)
date.onchange = () => {
  selected = parseDate(date.value) ?? selected
  date.value = selected.toISOString().slice(0, 10)
  draw()
}
function showBirthday() {
  const value = parseDate(birth.value)
  if (!value) return draw()
  selected = birthday(value, Math.max(selected.getUTCFullYear(), value.getUTCFullYear()))!
  notes.checked = true
  date.value = selected.toISOString().slice(0, 10)
  draw()
}
birth.onchange = showBirthday
occasion.onchange = () => {
  const kind = occasion.value as keyof typeof occasions
  occasion.value = ''
  if (!Object.hasOwn(occasions, kind)) return
  if ((kind === 'birthday' || kind === 'rocket') && !birth.value) birth.value = '1992-08-12'
  const birthdate = parseDate(birth.value)
  const target = jumpDate(kind, selected, birthdate)
  if (!target) {
    status.textContent = 'Choose an earlier birthdate to preview this milestone.'
    return
  }
  const oldYear = selected.getUTCFullYear()
  selected = target
  notes.checked = true
  date.value = selected.toISOString().slice(0, 10)
  draw()
  if (dailyNote(selected, birthdate).celebration?.kind !== kind) {
    status.textContent = 'Your birthday takes priority here. Clear the birthdate to see the holiday.'
  } else if (oldYear !== selected.getUTCFullYear()) {
    status.textContent = 'Showing ' + occasions[kind][0] + ' in ' + selected.getUTCFullYear() + '.'
  }
}
notes.onchange = palette.onchange = size.onchange = draw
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
