import type { Stationery } from '../../lib/computer/stationery'
import type { Print } from '../../lib/computer/instant-print'
import { desktopBlue, paint } from '../../lib/computer/palette'
import type { Theme } from '../../lib/themes'
import { mountPhoto } from './photo'

export function mountDesk(draw: () => void, stop: () => void, report: (message: string) => void) {
  const input = (id: string) => document.querySelector<HTMLInputElement>('#' + id)!
  const mode = document.querySelector<HTMLSelectElement>('#mode')!
  const count = input('count')
  const details = input('details')
  const choice = document.querySelector<HTMLSelectElement>('#note')!
  const color = input('color')
  const reset = document.querySelector<HTMLButtonElement>('#reset')!
  let custom: Theme | undefined
  let photo: Print = 'sample'
  function resetColor() {
    custom = undefined
    draw()
  }
  color.oninput = () => {
    custom = paint(color.value)
    draw()
  }
  reset.onclick = resetColor
  document.querySelector<HTMLButtonElement>('#blue')!.onclick = () => {
    custom = paint(desktopBlue)
    draw()
  }
  mode.onchange = count.onchange = details.onchange = choice.onchange = draw
  mountPhoto(
    stop,
    (value) => {
      photo = value
      draw()
    },
    report,
  )
  return {
    resetColor,
    options(theme: Theme) {
      const wear = mode.value === 'wear'
      details.disabled = !wear
      const colors = custom ?? theme
      color.value = colors.bg
      reset.disabled = !custom
      return {
        colors,
        wear,
        count: count.checked,
        details: details.checked,
        choice: choice.value as Stationery,
        photo,
      }
    },
  }
}
