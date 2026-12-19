import type { Theme } from './themes'
import { grid, lifeRows } from './grid'
import { lettering } from './font'

type Ink = Record<keyof Theme, string>

// Bundle like-colored cells into paths so even the Life view has just a few layers.
export function field(current: number, special: number, colors: Ink) {
  const paths = { done: '', future: '', now: '', special: '' }
  let center = ''
  function mark(index: number, x: number, y: number, size: number, round = false, stretch = 1) {
    const today = index === current
    const birthday = index === special
    const state = birthday ? 'special' : today ? 'now' : index < current ? 'done' : 'future'
    const r = size * (today ? 0.72 : state === 'future' ? 0.4 : 0.5)
    const d = r * 2
    const w = r * stretch
    if (birthday && !today) {
      paths.special += `M${x} ${y - d * 0.7}l${d * 0.7} ${d * 0.7}l-${d * 0.7} ${d * 0.7}l-${d * 0.7} -${d * 0.7}Z`
    } else if (round) {
      paths[state] += `M${x - r} ${y}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0Z`
    } else {
      paths[state] += `M${x - w} ${y - r}h${2 * w}v${d}h-${2 * w}Z`
    }
    if (today)
      center = round
        ? `<circle cx="${x}" cy="${y}" r="${r * 0.51}" fill="${colors.bg}"/>`
        : `<rect x="${x - w * 0.51}" y="${y - r * 0.51}" width="${w * 1.02}" height="${r * 1.02}" fill="${colors.bg}"/>`
  }
  function render() {
    return (
      (Object.keys(paths) as (keyof typeof paths)[])
        .map((state) => (paths[state] ? `<path fill="${colors[state]}" d="${paths[state]}"/>` : ''))
        .join('') + center
    )
  }
  return { mark, render }
}

export function dayGrid(total: number, current: number, special: number, colors: Ink) {
  const dots = field(current, special, colors)
  for (let i = 0; i < total; i++) {
    dots.mark(i, -357 + (i % 18) * 42, 156 + Math.floor(i / 18) * 41, 26)
  }
  return dots.render()
}

export function monthGrid(year: number, current: number, special: number, colors: Ink, text = lettering) {
  const dots = field(current, special, colors)
  let labels = ''
  grid('months', year).panels.forEach(({ first, count, label, offset }, m) => {
    const x = -362 + (m % 3) * 271
    const y = 146 + Math.floor(m / 3) * 226
    const active = current >= first && current < first + count
    if (active) labels += `<rect x="${x - 11}" y="${y - 7}" width="90" height="39" fill="${colors.now}"/>`
    labels += text(label, x + 34, y + 24, 34, active ? colors.bg : colors.done)
    for (let i = 0; i < count; i++) {
      const slot = offset + i
      dots.mark(first + i, x + (slot % 7) * 30, y + 55 + Math.floor(slot / 7) * 25, 17, true)
    }
  })
  return labels + dots.render()
}

export function quarterBands(year: number, current: number, special: number, colors: Ink, text = lettering) {
  const dots = field(current, special, colors)
  let labels = ''
  grid('quarters', year).panels.forEach(({ first, count, label, offset }, q) => {
    const y = 150 + q * 231
    const active = current >= first && current < first + count
    const ink = active ? colors.now : colors.done
    labels += text(label, -374, y + 78, 76, ink, 'left')
    const completed = Math.min(count, Math.max(0, current - first + 1))
    labels += text(Math.floor((completed * 100) / count) + '%', -370, y + 130, 37, ink, 'left')
    for (let i = 0; i < count; i++) {
      const slot = offset + i
      const x = -215 + Math.floor(slot / 7) * 44
      const cy = y + (slot % 7) * 27
      dots.mark(first + i, x, cy, 16, false, 1.7)
    }
  })
  return labels + dots.render()
}

export function weekGrid(birth: Date, current: number, colors: Ink, text = lettering) {
  const dots = field(current, -1, colors)
  let labels = ''
  for (const { age, first, count } of lifeRows(birth)) {
    const y = 149 + age * 8 + Math.floor(age / 10) * 18
    if (age % 10 === 0) {
      labels += text(String(age).padStart(2, '0'), -374, y + 23, 32, colors.done, 'left')
    }
    const active = current >= first && current < first + count
    if (active) labels += `<path d="M-326 ${y - 11}l16 11-16 11z" fill="${colors.now}"/>`
    for (let i = 0; i < count; i++) {
      const x = -297 + i * 12 + Math.min(3, Math.floor(i / 13)) * 14
      dots.mark(first + i, x, y, 5.5, false, 1.3)
    }
  }
  return labels + dots.render()
}
