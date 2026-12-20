import type { mountDesk } from './computer-controls'
import { birthday, calendarDate, parseDate, yearProgress } from '../../lib/calendar'
import { compose } from '../../lib/composition'
import { themes, type ThemeName } from '../../lib/themes'
import { render, studyPalette, type Study } from '../../lib/designs/study'

export function mount(collection: Study[], groups: Record<string, Study[]> = {}, setup?: typeof mountDesk) {
  const filter = document.querySelector<HTMLSelectElement>('#group')
  const birth = document.querySelector<HTMLInputElement>('#birth')
  const slider = document.querySelector<HTMLInputElement>('#day')!
  const picker = document.querySelector<HTMLSelectElement>('#theme')!
  const notes = document.querySelector<HTMLInputElement>('#notes')!
  const preview = document.querySelector<HTMLInputElement>('#preview-date')!
  const now = new Date()
  let date = parseDate(preview.value) ?? calendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
  const previous = document.querySelector<HTMLButtonElement>('#previous')!
  const next = document.querySelector<HTMLButtonElement>('#next')!
  const section = document.querySelector('section')!
  const figures = Array.from(section.querySelectorAll('figure'))
  const footer = document.querySelector('footer')!
  const back = document.querySelector<HTMLButtonElement>('#all')!
  const save = document.querySelector<HTMLButtonElement>('#save')!
  const status = document.querySelector('small')!
  const hint = status.textContent
  const clock = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
  const width = 1206,
    height = 2622
  const panel = document.querySelector<HTMLDetailsElement>('#desk')
  const frame = document.querySelector<HTMLDialogElement>('#frame')
  const desk = setup?.(
    draw,
    () => {},
    (message) => {
      status.textContent = message
    },
  )
  let focused: number | null = null

  // Only redraw nearby phones when the slider moves. Life alone has over 4,600 cells.
  const visible = new Set<Element>()
  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) visible.add(entry.target)
              else visible.delete(entry.target)
            }
            draw()
          },
          { rootMargin: '320px 0px' },
        )
  figures.forEach((figure) => observer?.observe(figure))
  function draw() {
    const { year, day, total } = yearProgress(date)
    const dob = parseDate(birth?.value ?? null)
    const birthdate = dob && dob.getUTCFullYear() <= year ? dob : null
    const when = clock.format(date)
    preview.value = date.toISOString().slice(0, 10)
    if (birth) birth.max = preview.value.slice(0, 4) + '-12-31'
    previous.disabled = preview.value === preview.min
    next.disabled = preview.value === preview.max
    slider.max = String(total)
    slider.value = String(day)
    slider.setAttribute('aria-valuetext', when + ', ' + year)
    status.textContent =
      focused === null ? hint : 'The PNG includes only the wallpaper, without the clock and controls.'
    figures.forEach((figure, i) => {
      if (figure.hidden) return
      const palette = picker.value === 'mix' ? studyPalette(i) : themes[picker.value as ThemeName]
      const settings = groups.Computers?.includes(collection[i]) ? desk?.options(palette) : undefined
      if (observer && focused === null && !visible.has(figure)) return
      const theme = settings?.colors ?? palette
      const svg = compose(
        width,
        height,
        render(collection[i], date, theme, notes.checked, birthdate, settings),
        theme.bg,
      )
      const screen = figure.querySelector('button')!
      if (collection[i].name === 'Life') {
        figure.querySelector('p')!.textContent = birthdate
          ? 'One week per square. Each row is a year, grouped into decades.'
          : collection[i].description
      }
      screen.style.color = theme.done
      screen.setAttribute(
        'aria-label',
        (focused === null ? 'Enlarge ' : 'Close ') + collection[i].name + ', ' + when,
      )
      screen.querySelector('span')!.textContent = when
      screen.querySelector('img')!.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    })
  }

  let overviewY = 0
  function focusOn(index: number | null) {
    if (focused === null) overviewY = window.scrollY
    focused = index
    section.classList.toggle('focused', index !== null)
    const group = filter?.value ? groups[filter.value] : collection
    section.classList.toggle('solo', index === null && group === groups.Computers)
    section.classList.toggle('core', index === null && group === collection)
    figures.forEach(
      (figure, i) => (figure.hidden = index !== null ? index !== i : !group.includes(collection[i])),
    )
    if (desk && panel) {
      panel.hidden = !groups.Computers.some((item) =>
        index === null ? group.includes(item) : collection[index] === item,
      )
      panel.open = !panel.hidden && (index !== null || group === groups.Computers)
    }
    footer.hidden = index === null
    draw()
    window.scrollTo(0, index === null ? overviewY : 0)
  }
  figures.forEach(
    (figure, i) => (figure.querySelector('button')!.onclick = () => focusOn(focused === null ? i : null)),
  )
  if (filter)
    filter.onchange = () => {
      focusOn(null)
      window.scrollTo(0, 0)
    }
  if (birth) birth.onchange = draw
  const showBirthday = document.querySelector<HTMLButtonElement>('#birthday')
  if (birth && showBirthday) {
    showBirthday.onclick = () => {
      const sample = !birth.value
      if (sample) birth.value = '1992-08-12'
      const year = date.getUTCFullYear()
      const occasion = birthday(parseDate(birth.value), year)
      if (!occasion) {
        status.textContent = 'Enter a birthdate in ' + year + ' or earlier.'
        return
      }
      date = occasion
      draw()
      if (sample) status.textContent = 'Using August 12, 1992 as a sample birthday. Enter yours to change it.'
    }
  }
  back.onclick = () => focusOn(null)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !frame?.open && focused !== null) focusOn(null)
  })
  function step(amount: number) {
    date = calendarDate(date.getUTCFullYear(), 1, Number(slider.value) + amount)
    draw()
  }
  previous.onclick = () => step(-1)
  next.onclick = () => step(1)
  preview.onchange = () => {
    date = parseDate(preview.value) ?? date
    draw()
  }
  slider.oninput = () => {
    date = calendarDate(date.getUTCFullYear(), 1, Number(slider.value))
    draw()
  }
  notes.onchange = draw
  picker.onchange = desk?.resetColor ?? draw
  save.onclick = async () => {
    if (focused === null) return
    const image = new Image()
    image.src = figures[focused].querySelector('img')!.src
    const filename = collection[focused].name + '-' + preview.value + '.png'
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
      status.textContent = 'Could not save the PNG. Open this file in a browser and try again.'
    }
  }
  if (filter?.value) focusOn(null)
  else draw()
}
