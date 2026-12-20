'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { parseDate, todayIn } from '@/lib/calendar'
import { desktopBlue } from '@/lib/computer/palette'
import { stationery, type Stationery } from '@/lib/computer/stationery'
import { collectionPath, type Design, type Settings } from '@/lib/designs/link'
import { themes, type ThemeName } from '@/lib/themes'
import { phones } from '@/lib/shortcut'
import { Credit, Setup } from './setup'
import { Previews, Holidays, iso, type PreviewDate } from './previews'

const palette = Object.keys(themes) as ThemeName[]
const pageSize = 4

function useLocalDay(initialDate: string) {
  const [local, setLocal] = useState({ today: initialDate, origin: '', tz: '' })
  useEffect(() => {
    function refresh() {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      setLocal({ origin: location.origin, tz, today: iso(todayIn(new Date(), tz)) })
    }
    refresh()
    const timer = setInterval(refresh, 60000)
    return () => clearInterval(timer)
  }, [])
  return local
}

function DeskOptions({ settings, change }: { settings: Settings; change: (s: Partial<Settings>) => void }) {
  const { wear, note, details, polaroid, color } = settings
  return (
    <div className="desk">
      <div className="modes">
        {['Classic', 'Wear'].map((mode) => (
          <button
            key={mode}
            aria-pressed={!!wear === (mode === 'Wear')}
            onClick={() => change({ wear: mode === 'Wear' })}
          >
            {mode}
          </button>
        ))}
      </div>
      <div className="pair">
        <label>
          Sticky note
          <select value={note ?? 'rotate'} onChange={(e) => change({ note: e.target.value as Stationery })}>
            {Object.entries(stationery).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <label htmlFor="color">Background</label>
          <div className="paint">
            <input
              id="color"
              type="color"
              value={color || themes[settings.theme === 'random' ? 'amber' : settings.theme].bg}
              onChange={(e) => change({ color: e.target.value })}
            />
            <button onClick={() => change({ color: color ? '' : desktopBlue })}>
              {color ? 'Use theme' : 'Mac blue'}
            </button>
          </div>
        </div>
      </div>
      <div className="checks">
        <label>
          <input
            type="checkbox"
            checked={polaroid !== false}
            onChange={(e) => change({ polaroid: e.target.checked })}
          />
          Polaroid
        </label>
        {wear && (
          <label>
            <input
              type="checkbox"
              checked={details !== false}
              onChange={(e) => change({ details: e.target.checked })}
            />
            Tea and desk details
          </label>
        )}
      </div>
    </div>
  )
}

export function Studio({ designs, initialDate }: { designs: Design[]; initialDate: string }) {
  const local = useLocalDay(initialDate)
  const [index, setIndex] = useState(0)
  const [page, setPage] = useState(0)
  const [phone, setPhone] = useState(phones[0])
  const [settings, setSettings] = useState<Settings>({ theme: 'amber' })
  const [random, setRandom] = useState<ThemeName>('amber')
  const [preview, setPreview] = useState<PreviewDate>({ date: '' })
  const design = designs[index]
  const desk = design.id === 'theos-desk'
  const date = parseDate(preview.date || local.today)!
  const theme = settings.theme === 'random' ? random : settings.theme
  const paletteStyle = themes[theme]
  const style = {
    '--paper': paletteStyle.bg,
    '--ink': paletteStyle.done,
    '--accent': paletteStyle.now,
    colorScheme: ['amber', 'midnight', 'rose'].includes(theme) ? 'dark' : 'light',
  } as CSSProperties
  const url = local.origin ? local.origin + collectionPath(design, phone, settings, local.tz) : ''
  const example = { ...settings, theme, birth: settings.birth || preview.sample }
  function change(patch: Partial<Settings>) {
    setSettings((prev) => ({ ...prev, ...patch }))
  }
  function chooseTheme(key: Settings['theme']) {
    if (key === 'random') setRandom(palette[Math.floor(Math.random() * palette.length)])
    change({ theme: key, color: '' })
  }
  function select(id: string) {
    const i = designs.findIndex((d) => d.id === id)
    if (i < 0) return
    setIndex(i)
    setPage(Math.floor(i / pageSize))
  }
  return (
    <main style={style}>
      <div className="container">
        <header>
          <h1>[ LIFE CALENDAR ]</h1>
          <p>Dynamic wallpapers to track your year and life progress</p>
        </header>
        <div className="content" id="install">
          <section className="settings">
            <h2>Installation Steps</h2>
            <h3>
              <span>1</span>Define your Wallpaper
            </h3>
            <div className="fields">
              <label>
                Layout Style
                <select value={design.id} onChange={(e) => select(e.target.value)}>
                  {designs.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <small>
                {design.id === 'life' && settings.birth
                  ? 'One week per square over 90 years.'
                  : design.description}
              </small>
              {desk && <DeskOptions settings={settings} change={change} />}
              <label>
                iPhone Model
                <select value={phone.name} onChange={(e) => setPhone(phones[e.target.selectedIndex])}>
                  {phones.map((p) => (
                    <option key={p.name}>{p.name}</option>
                  ))}
                </select>
              </label>
              <fieldset>
                <legend>
                  Theme <b>{settings.theme}</b>
                </legend>
                <div className="swatches">
                  {[...palette, 'random' as const].map((key) => (
                    <button
                      key={key}
                      title={key}
                      aria-label={key}
                      aria-pressed={settings.theme === key}
                      style={
                        key === 'random' ? {} : { backgroundColor: themes[key].bg, color: themes[key].done }
                      }
                      onClick={() => chooseTheme(key)}
                    >
                      {key === 'random' ? '?' : <i />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="checks">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.facts !== false}
                    onChange={(e) => change({ facts: e.target.checked })}
                  />
                  Daily facts and events
                </label>
              </div>
              <div className="pair">
                <label>
                  Birthdate <span>(optional)</span>
                  <input
                    type="date"
                    max={local.today}
                    value={settings.birth ?? ''}
                    onChange={(e) => {
                      change({ birth: e.target.value })
                      setPreview({ date: preview.date })
                    }}
                  />
                </label>
                {(!desk || settings.polaroid !== false) && (
                  <label>
                    {desk ? 'Polaroid URL' : 'Photo URL'} <span>(optional)</span>
                    <input
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      value={settings.photo ?? ''}
                      onChange={(e) => change({ photo: e.target.value })}
                    />
                  </label>
                )}
              </div>
              {(settings.birth || settings.photo) && (
                <small>Your link includes the details you enter. Keep it private.</small>
              )}
            </div>
          </section>
          <Previews
            designs={designs.slice(page * pageSize, (page + 1) * pageSize)}
            selection={design}
            select={select}
            page={page}
            pages={Math.ceil(designs.length / pageSize)}
            setPage={setPage}
            settings={example}
            phone={phone}
            date={date}
            changeDate={setPreview}
            sample={!!preview.sample}
          />
          <section className="setup">
            <Setup url={url} tz={local.tz} />
          </section>
        </div>
        <Holidays
          design={design}
          year={date.getUTCFullYear()}
          settings={{ ...settings, theme }}
          changeDate={(selection) => {
            setPage(Math.floor(index / pageSize))
            setPreview(selection)
          }}
        />
        <Credit />
      </div>
    </main>
  )
}
