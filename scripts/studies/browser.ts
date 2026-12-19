import { illustration, studies } from './art'
import { calendarDate } from '../../lib/calendar'
import { themes, type ThemeName } from '../../lib/themes'

const slider = document.querySelector<HTMLInputElement>('#day')!
const palette = document.querySelector<HTMLSelectElement>('select')!
const output = document.querySelector('output')!
const dateLabel = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})
const screens = Array.from(document.querySelectorAll<HTMLElement>('.screen'))
function redraw() {
  const day = Number(slider.value)
  const date = calendarDate(2027, 1, day)
  const theme = palette.value as ThemeName
  const colors = themes[theme]
  const when = dateLabel.format(date)
  slider.setAttribute('aria-valuetext', when)
  output.textContent = when.split(', ')[1] + '  ·  ' + day + '/365'
  screens.forEach((el) => {
    const i = Number(el.dataset.index)
    el.style.background = colors.bg
    el.style.color = ['amber', 'midnight', 'rose'].includes(theme) ? '#fffaf2' : '#26221f'
    el.querySelector('span')!.textContent = when
    const scene = el.querySelector('.scene')!
    scene.setAttribute('aria-label', studies[i][0] + ', ' + when)
    scene.innerHTML = illustration(i, date, colors)
  })
}
let next = 0
slider.oninput = () => {
  cancelAnimationFrame(next)
  next = requestAnimationFrame(redraw)
}
palette.onchange = redraw
redraw()
