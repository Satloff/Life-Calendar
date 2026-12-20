import { useEffect, useRef, useState } from 'react'
import { birthday, calendarDate, parseDate, thanksgiving, yearProgress } from '@/lib/calendar'
import { paint } from '@/lib/computer/palette'
import { collectionPath, type Design, type Settings } from '@/lib/designs/link'
import { LockControls } from '@/lib/lock-controls'
import { themes, type ThemeName } from '@/lib/themes'

export const iso = (date: Date) => date.toISOString().slice(0, 10)
export type PreviewDate = { date: string; sample?: string }
type ChangeDate = (selection: PreviewDate) => void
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
  page: number
  pages: number
  setPage: (page: number) => void
  date: Date
  phone: Size
  settings: Example
  sample: boolean
  changeDate: ChangeDate
}

export function Previews({
  designs,
  selection,
  select,
  page,
  pages,
  setPage,
  date,
  phone,
  settings,
  sample,
  changeDate,
}: PreviewProps) {
  const modal = useRef<HTMLDialogElement>(null)
  const [large, setLarge] = useState<Design | null>(null)
  const { year, day, total } = yearProgress(date)
  const value = iso(date)
  const step = (n: number) => changeDate({ date: iso(calendarDate(year, 1, n)) })
  return (
    <section className="previews" id="preview">
      <div className="preview-heading">
        <h2>Preview</h2>
        <div className="pager">
          <button aria-label="Previous designs" onClick={() => setPage((page + pages - 1) % pages)}>
            ←
          </button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <button aria-label="Next designs" onClick={() => setPage((page + 1) % pages)}>
            →
          </button>
        </div>
      </div>
      <div className="timeline">
        <input
          type="date"
          aria-label="Preview date"
          min="0001-01-01"
          max="9999-12-31"
          value={value}
          onChange={(e) => {
            if (parseDate(e.target.value)) changeDate({ date: e.target.value })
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
        <button onClick={() => changeDate({ date: '' })}>Today</button>
      </div>
      {sample && <small>Sample birthday for preview only.</small>}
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
              onClick={() => {
                setLarge(design)
                modal.current?.showModal()
              }}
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

function occasions(year: number, birth?: string) {
  const dob = parseDate(birth ?? '') ?? calendarDate(1992, 8, 12)
  const on = (month: number, day: number) => calendarDate(year, month, day)
  return [
    { name: 'New Year', date: on(1, 1), theme: 'sage' },
    { name: 'Valentine’s', date: on(2, 14), theme: 'rose' },
    {
      name: 'Birthday',
      date: birthday(dob, Math.max(dob.getUTCFullYear(), year))!,
      theme: 'retro',
      sample: birth ? undefined : iso(dob),
    },
    { name: 'Halloween', date: on(10, 31), theme: 'amber' },
    { name: 'Thanksgiving', date: thanksgiving(year), theme: 'midnight' },
    { name: 'Christmas', date: on(12, 25), theme: 'paper' },
  ] as const
}

export function Holidays({
  design,
  year,
  settings,
  changeDate,
}: {
  design: Design
  year: number
  settings: Example
  changeDate: ChangeDate
}) {
  return (
    <section className="holidays">
      <h2>Holiday Easter Eggs</h2>
      <p>Pick a day to preview it on {design.name}.</p>
      {settings.facts === false && (
        <small>These examples include daily facts. Your previews have them turned off.</small>
      )}
      <div className="events">
        {occasions(year, settings.birth).map((event) => {
          const sample = 'sample' in event ? event.sample : undefined
          const options = {
            ...settings,
            theme: event.theme,
            birth: sample || settings.birth,
            facts: true,
            photo: '',
            color: '',
          }
          return (
            <button
              key={event.name}
              onClick={() => {
                changeDate({ date: iso(event.date), sample })
                document.getElementById('preview')?.scrollIntoView()
              }}
            >
              <img
                alt=""
                loading="lazy"
                width="120"
                height="261"
                src={imagePath(design, { width: 300, height: 652 }, options, event.date)}
              />
              {event.name}
            </button>
          )
        })}
      </div>
    </section>
  )
}
