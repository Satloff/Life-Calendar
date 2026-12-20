'use client'

import { useEffect, useRef, useState } from 'react'
import { desktopBlue, paint } from '@/lib/computer/palette'
import { isComputer, layouts, type Layout } from '@/lib/constants'
import { todayIn, parseDate, thanksgiving, calendarDate } from '@/lib/calendar'
import { themes, type ThemeName } from '@/lib/themes'
import { phones, shortcutPath } from '@/lib/shortcut'
import { LockControls } from '@/lib/lock-controls'
import './page.css'

const palette = Object.keys(themes) as ThemeName[]
const options = [...palette, 'random'] as const
const instructions: Record<Layout, string> = {
  days: 'Read left to right. The open square marks today.',
  months: 'Weeks start on Sunday. The ring marks today.',
  quarters: 'Four quarters, one dot per day. Weeks start on Sunday. The ring marks today.',
  life: 'Each mark is one week up to age 90. Each band spans a decade.',
  classic: 'The bar fills each day. Birthdays and holidays light up the screen.',
  wear: 'The case ages each day and starts fresh on January 1.',
  orbit: 'Start at the top and read clockwise. Each tick is one day. The long hand marks today.',
}

const format = (d: Date) => d.toISOString().slice(0, 10)
const label = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
})

export default function Home() {
  const [layout, setLayout] = useState<Layout>('days')
  const [phone, setPhone] = useState(phones[0])
  const [theme, setTheme] = useState<(typeof options)[number]>('amber')
  const [randomPreview, setRandomPreview] = useState<ThemeName>('amber')
  const previewTheme = theme === 'random' ? randomPreview : theme
  const computer = isComputer(layout)
  const [color, setColor] = useState(desktopBlue)
  const [facts, setFacts] = useState(true)
  const [notes, setNotes] = useState(false)
  const [birth, setBirth] = useState('')
  const [photo, setPhoto] = useState('')
  const [previewPhoto, setPreviewPhoto] = useState('')
  const [preview, setPreview] = useState('')
  const [local, setLocal] = useState({ origin: '', today: '', tz: '' })
  const [message, setMessage] = useState('')
  const [hearts, setHearts] = useState(0)
  const [failed, setFailed] = useState('')
  const phoneImage = useRef<HTMLImageElement>(null)
  const proof = useRef<HTMLCanvasElement>(null)
  const largePreview = useRef<HTMLDialogElement>(null)
  const link = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function refresh() {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      setLocal({ origin: location.origin, tz, today: format(todayIn(new Date(), tz)) })
    }
    refresh()
    const timer = setInterval(refresh, 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    const timer = setTimeout(() => setPreviewPhoto(photo), 450)
    return () => clearTimeout(timer)
  }, [photo])

  const url = local.origin
    ? local.origin +
      shortcutPath(layout, phone, theme, birth, photo, local.tz, computer ? facts : notes, color)
    : ''
  const date = parseDate(preview) ?? parseDate(local.today)
  const src = date
    ? shortcutPath(
        layout,
        phone,
        previewTheme,
        birth,
        previewPhoto,
        local.tz,
        computer ? facts : notes,
        color,
      ) +
      '&date=' +
      format(date)
    : ''
  const year = date?.getUTCFullYear() ?? 0
  const dark = ['amber', 'rose', 'midnight'].includes(previewTheme)
  const ink = computer && color ? paint(color).done : dark ? '#fff' : '#1c1b19'

  useEffect(() => {
    setMessage('')
  }, [url])
  // Reuse the decoded PNG, including any photo. Zoom must not trigger another render.
  function expand() {
    const image = phoneImage.current
    const canvas = proof.current
    if (!image?.naturalWidth || !canvas) return
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')?.drawImage(image, 0, 0)
    largePreview.current?.showModal()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('URL copied')
    } catch {
      link.current?.select()
      setMessage('Select Copy to save the highlighted URL.')
    }
  }

  return (
    <main>
      <header>
        <div className="brand">
          <svg viewBox="0 0 29 29" width="30" height="30" fill="currentColor" aria-hidden>
            {Array.from({ length: 9 }, (_, i) => (
              <rect
                key={i}
                x={(i % 3) * 10}
                y={Math.floor(i / 3) * 10}
                width="8"
                height="8"
                opacity={i < 6 ? 1 : 0.32}
              />
            ))}
          </svg>
          Life Calendar
        </div>
        <a href="#install">
          Setup guide <span aria-hidden>↓</span>
        </a>
      </header>
      <section className="studio">
        <div className="preview">
          <div className="device" style={{ aspectRatio: phone.width + '/' + phone.height, color: ink }}>
            {src && (
              <img
                ref={phoneImage}
                key={src}
                src={src}
                alt={layout + ' wallpaper for ' + format(date!)}
                onLoad={() => setFailed('')}
                onError={() => setFailed(src)}
              />
            )}
            {date && (
              <div className="clock" aria-hidden="true">
                <span>{label.format(date)}</span>
                <b>9:41</b>
              </div>
            )}
            <div className="island" />
            <LockControls />
            <button
              className="expand"
              aria-label="Enlarge wallpaper"
              disabled={!src || src === failed}
              onClick={expand}
            />
            {src && src === failed && (
              <div className="error" role="alert">
                Preview unavailable
              </div>
            )}
          </div>
          <dialog
            ref={largePreview}
            aria-label="Wallpaper preview"
            onClick={() => largePreview.current?.close()}
          >
            <div className="proof" style={{ color: ink }}>
              <canvas ref={proof} role="img" aria-label={layout + ' wallpaper'} />
              <LockControls />
            </div>
            <button aria-label="Close preview">×</button>
          </dialog>
          <div className="preview-controls">
            <label htmlFor="preview">Preview date</label>
            <input
              id="preview"
              type="date"
              min="0001-01-01"
              max="9999-12-31"
              value={preview || local.today}
              onChange={(e) => setPreview(e.target.value)}
            />
            <button onClick={() => setPreview('')}>Today</button>
          </div>
          {date && (
            <div className="samples">
              <button onClick={() => setPreview(format(calendarDate(Math.min(year + 1, 9999), 1, 1)))}>
                New Year
              </button>
              <button onClick={() => setPreview(format(calendarDate(year, 3, 14)))}>Pi Day</button>
              <button onClick={() => setPreview(format(calendarDate(year, 10, 31)))}>Halloween</button>
              <button onClick={() => setPreview(format(thanksgiving(year)))}>Thanksgiving</button>
            </div>
          )}
        </div>
        <div className="controls">
          <h1>Your life in pixels.</h1>
          <p>Watch your year unfold on your lock screen. One Shortcut updates your wallpaper each morning.</p>
          <fieldset>
            <legend>Calendar</legend>
            <div className="tabs" aria-label="Calendar layout">
              {layouts.map((l) => (
                <button key={l} aria-pressed={l === layout} onClick={() => setLayout(l)}>
                  {l}
                </button>
              ))}
            </div>
            <small>{instructions[layout]}</small>
            {(layout === 'orbit' || computer) && (
              <label className="notes">
                <input
                  type="checkbox"
                  checked={computer ? facts : notes}
                  onChange={(e) => (computer ? setFacts : setNotes)(e.target.checked)}
                />
                {computer ? 'Show daily facts' : 'Show the illustrated daily note'}
              </label>
            )}
          </fieldset>
          <fieldset>
            <legend>
              Color <span>{computer && color ? color : theme}</span>
            </legend>
            <div className="swatches">
              {options.map((key) => (
                <button
                  key={key}
                  aria-label={key}
                  title={key}
                  aria-pressed={!(computer && color) && key === theme}
                  onClick={() => {
                    if (key === 'random')
                      setRandomPreview(palette[Math.floor(Math.random() * palette.length)])
                    if (computer) setColor('')
                    setTheme(key)
                  }}
                  style={{
                    background:
                      key === 'random'
                        ? 'conic-gradient(#ffa342,#fc94d0,#7289f6,#93cc99,#ffa342)'
                        : themes[key].bg,
                  }}
                >
                  {key === 'random' ? '?' : <i style={{ background: themes[key].done }} />}
                </button>
              ))}
            </div>
            {computer && (
              <div className="custom-color">
                <label htmlFor="paint">Custom background</label>
                <input
                  id="paint"
                  type="color"
                  value={color || themes[previewTheme].bg}
                  onChange={(e) => setColor(e.target.value)}
                />
                <button onClick={() => setColor(desktopBlue)}>Mac blue</button>
              </div>
            )}
          </fieldset>
          <label htmlFor="phone">iPhone model</label>
          <select id="phone" value={phone.name} onChange={(e) => setPhone(phones[e.target.selectedIndex])}>
            {phones.map((p) => (
              <option key={p.name}>{p.name}</option>
            ))}
          </select>
          <div className="personal">
            <div>
              <label htmlFor="birthday">
                Birthday <span>optional</span>
              </label>
              <input
                id="birthday"
                type="date"
                value={birth}
                max={local.today}
                onChange={(e) => setBirth(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="photo">
                {computer ? 'Polaroid URL' : 'Photo URL'} <span>optional</span>
              </label>
              <input
                id="photo"
                type="url"
                value={photo}
                placeholder="https://example.com/photo.jpg"
                onChange={(e) => setPhoto(e.target.value)}
              />
            </div>
          </div>
          {layout === 'life' && !birth && <small>Using January 1, 1990 until you enter a birthday.</small>}
          {computer && <small>A public photo URL fills the Polaroid with a centered square crop.</small>}
          {(birth || photo) && <small>Your link contains the details you enter. Keep it private.</small>}
          <div className="output">
            <label htmlFor="shortcut">Daily Shortcut URL</label>
            <div className="copy">
              <input
                id="shortcut"
                ref={link}
                value={url}
                readOnly
                onClick={(e) => e.currentTarget.select()}
              />
              <button disabled={!url} onClick={copy}>
                Copy URL
              </button>
            </div>
            <small role="status">
              {message ||
                'Updates daily in ' +
                  (local.tz || 'your time zone') +
                  '. Preview dates stay out of the link.'}
            </small>
          </div>
        </div>
      </section>
      <section id="install">
        <h2>On your iPhone</h2>
        <ol>
          <li>
            <b>Set a daily time</b>In Shortcuts, open Automation and tap +. Choose Time of Day, Daily, then
            Run Immediately.
          </li>
          <li>
            <b>Fetch the wallpaper</b>Create a new shortcut. Add Get Contents of URL and paste your daily link
            above.
          </li>
          <li>
            <b>Update your lock screen</b>Add Set Wallpaper Photo, choose Lock Screen and turn off Crop to
            Subject and Show Preview.
          </li>
        </ol>
      </section>
      <footer>
        Made with{' '}
        <button aria-label="Count a pixel heart" onClick={() => setHearts((n) => n + 1)}>
          ♥{hearts || ''}
        </button>{' '}
        by <a href="https://www.linkedin.com/in/theo-satloff/">Theo Satloff</a>
      </footer>
    </main>
  )
}
