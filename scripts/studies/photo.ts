import type { Print } from '../../lib/computer/instant-print'

// The center stays in source pixels, independent of the display's pixel ratio.
export function cropSquare(width: number, height: number, zoom: number, x = width / 2, y = height / 2) {
  const side = Math.min(width, height) / zoom
  const left = Math.max(0, Math.min(width - side, x - side / 2))
  const top = Math.max(0, Math.min(height - side, y - side / 2))
  return { left, top, side }
}

type Crop = ReturnType<typeof cropSquare>
type Picture = { image: HTMLImageElement; crop: Crop; zoom: number }

export function mountPhoto(
  stop: () => void,
  change: (photo: Print) => void,
  report: (message: string) => void,
) {
  const file = document.querySelector<HTMLInputElement>('#photo')!
  const frame = document.querySelector<HTMLDialogElement>('#frame')!
  const canvas = document.querySelector<HTMLCanvasElement>('#crop')!
  const zoom = document.querySelector<HTMLInputElement>('#zoom')!
  const button = (id: string) => document.querySelector<HTMLButtonElement>('#' + id)!
  const choose = button('choose'),
    remove = button('remove'),
    recrop = button('recrop')
  let current: Picture | undefined
  let draft: Picture | undefined
  let drag: { id: number; x: number; y: number } | undefined
  let visible = true

  function commit(photo: Print, picture?: Picture) {
    current = picture
    visible = photo !== 'off'
    choose.textContent = current ? 'Change' : 'Choose photo'
    recrop.hidden = !current
    remove.textContent = current ? 'Remove' : visible ? 'Hide' : 'Show'
    change(photo)
  }
  function paint() {
    if (!draft) return
    const {
      image,
      crop: { left, top, side },
    } = draft
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fffdf6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, left, top, side, side, 0, 0, canvas.width, canvas.height)
  }
  function edit(picture: Picture) {
    stop()
    draft = { ...picture }
    zoom.value = String(picture.zoom)
    paint()
    frame.showModal()
    canvas.focus()
  }
  function adjust(dx = 0, dy = 0) {
    if (!draft) return
    const {
      image,
      crop: { left, top, side },
    } = draft
    draft.zoom = Number(zoom.value)
    draft.crop = cropSquare(
      image.naturalWidth,
      image.naturalHeight,
      draft.zoom,
      left + side * (0.5 - dx),
      top + side * (0.5 - dy),
    )
    paint()
  }
  zoom.oninput = () => adjust()
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    adjust((e.clientX - drag.x) / canvas.clientWidth, (e.clientY - drag.y) / canvas.clientHeight)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
  }
  canvas.onkeydown = (e) => {
    const amount = e.shiftKey ? 0.1 : 0.025
    switch (e.key) {
      case 'ArrowLeft':
        adjust(-amount, 0)
        break
      case 'ArrowRight':
        adjust(amount, 0)
        break
      case 'ArrowUp':
        adjust(0, -amount)
        break
      case 'ArrowDown':
        adjust(0, amount)
        break
      default:
        return
    }
    e.preventDefault()
  }
  choose.onclick = () => {
    stop()
    file.click()
  }
  file.onchange = async () => {
    const selected = file.files?.[0]
    if (!selected) return
    file.value = ''
    if (selected.type === 'image/svg+xml' || /\.svgz?$/i.test(selected.name)) {
      report('Choose a photo such as a JPEG or PNG.')
      return
    }
    choose.disabled = recrop.disabled = remove.disabled = true
    const url = URL.createObjectURL(selected)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      edit({ image, crop: cropSquare(image.naturalWidth, image.naturalHeight, 1), zoom: 1 })
    } catch {
      report('This photo could not be opened. Try a JPEG or PNG.')
    } finally {
      URL.revokeObjectURL(url)
      choose.disabled = recrop.disabled = remove.disabled = false
    }
  }
  recrop.onclick = () => {
    if (current) edit(current)
  }
  remove.onclick = () => commit(visible ? 'off' : 'sample')
  frame.onclose = () => {
    draft = undefined
    drag = undefined
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height)
  }
  button('cancel').onclick = () => frame.close()
  button('use').onclick = () => {
    if (!draft) return
    // Only the cropped pixels are embedded. Original metadata never enters the wallpaper.
    const jpg = canvas.toDataURL('image/jpeg', 0.94)
    commit(jpg as Print, draft)
    frame.close()
  }
}
