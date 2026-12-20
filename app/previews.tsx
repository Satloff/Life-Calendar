import { useEffect, useRef, useState } from 'react'
import { calendarDate, parseDate, yearProgress } from '@/lib/calendar'
import { paint } from '@/lib/computer/palette'
import { collectionPath, type Design, type Settings } from '@/lib/designs/link'
import { LockControls } from '@/lib/lock-controls'
import { themes, type ThemeName } from '@/lib/themes'

export const iso = (date: Date) => date.toISOString().slice(0, 10)
type Example = Settings & { theme: ThemeName }
type Size = { width: number; height: number }
const stamp = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

function imagePath(design: Design, size: Size, settings: Example, date: Date) {
  return collectionPath(design, size, settings, '') + '&date=' + iso(date)
}

function usePreview(src: string, photo?: string) {
  const [shown, setShown] = useState(src)
  const previous = useRef(photo)
  useEffect(() => {
    const timer = setTimeout(
      () => {
        setShown(src)
        previous.current = photo
      },
      previous.current === photo ? 100 : 450,
    )
    return () => clearTimeout(timer)
  }, [src, photo])
  return shown
}

function Screen({
  design,
  settings,
  phone,
  date,
  large = false,
}: {
  design: Design
  settings: Example
  phone: Size
  date: Date
  large?: boolean
}) {
  const { width, height } = phone
  const size = large ? phone : { width: 402, height: Math.round((402 * height) / width) }
  const src = usePreview(imagePath(design, size, settings, date), settings.photo)
  const palette =
    design.id === 'theos-desk' && settings.color ? paint(settings.color) : themes[settings.theme]
  const [failed, setFailed] = useState('')
  return (
    <span
      className="screen"
      style={{ aspectRatio: width + '/' + height, background: palette.bg, color: palette.done }}
    >
      <img
        src={src}
        alt={design.name + ' wallpaper'}
        onError={() => setFailed(src)}
        onLoad={() => setFailed('')}
      />
      <span className="clock" aria-hidden>
        {stamp.format(date)}
        <b>9:41</b>
      </span>
      <LockControls />
      {src === failed && <span className="error">Preview unavailable</span>}
    </span>
  )
}

interface PreviewProps {
  designs: Design[]
  selection: Design
  select: (id: string) => void
  date: Date
  phone: Size
  settings: Example
  changeDate: (date: string) => void
}

export function Previews({ designs, selection, select, date, phone, settings, changeDate }: PreviewProps) {
  const modal = useRef<HTMLDialogElement>(null)
  const [large, setLarge] = useState<Design | null>(null)
  const { year, day, total } = yearProgress(date)
  const value = iso(date)
  const step = (n: number) => changeDate(iso(calendarDate(year, 1, n)))
  function enlarge(design: Design) {
    setLarge(design)
    modal.current?.showModal()
  }
  return (
    <section className="previews" id="preview">
      <div className="preview-heading">
        <div className="preview-title">
          <h2>Previews</h2>
          <button onClick={() => enlarge(selection)}>Enlarge {selection.name}</button>
        </div>
        <div className="timeline">
          <input
            type="date"
            aria-label="Preview date"
            min="0001-01-01"
            max="9999-12-31"
            value={value}
            onChange={(e) => {
              if (parseDate(e.target.value)) changeDate(e.target.value)
            }}
          />
          <input
            type="range"
            aria-label="Day of the year"
            min="1"
            max={total}
            value={day}
            aria-valuetext={stamp.format(date)}
            onChange={(e) => step(Number(e.target.value))}
          />
          <button onClick={() => changeDate('')}>Today</button>
        </div>
      </div>
      <div className="preview-grid">
        {designs.map((design) => (
          <div key={design.id} className="tile">
            <button
              className="pick"
              aria-pressed={selection === design}
              aria-label={'Select ' + design.name}
              onClick={() => select(design.id)}
            >
              <span className="caption">{design.name}</span>
              <Screen design={design} settings={settings} phone={phone} date={date} />
            </button>
            <button
              className="enlarge"
              title="Enlarge"
              aria-label={'Enlarge ' + design.name}
              onClick={() => enlarge(design)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M1 6V1h5m2 0h5v5m0 2v5H8m-2 0H1V8" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <dialog
        ref={modal}
        aria-label="Wallpaper preview"
        onClose={() => setLarge(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close()
        }}
      >
        {large && (
          <>
            <Screen design={large} settings={settings} phone={phone} date={date} large />
            <div className="dialog-actions">
              <button onClick={() => modal.current?.close()}>Close</button>
              <a href={imagePath(large, phone, settings, date)} download={large.name + '-' + value + '.png'}>
                Save PNG
              </a>
            </div>
          </>
        )}
      </dialog>
    </section>
  )
}
