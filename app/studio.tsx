'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { parseDate, todayIn } from '@/lib/calendar'
import { desktopBlue } from '@/lib/computer/palette'
import { stationery, type Stationery } from '@/lib/computer/stationery'
import { collectionPath, type Design, type Settings } from '@/lib/designs/link'
import { themes, themeLabel, type ThemeName } from '@/lib/themes'
import { phones } from '@/lib/shortcut'
import { Credit, Setup } from './setup'
import { Previews } from './previews'
import { Choice } from './picker'
import { ColorPicker } from './color-picker'
import { DatePicker, iso } from './date-picker'

const palette = Object.keys(themes) as ThemeName[]
const phoneOptions = phones.map(({ name }) => ({ id: name, name }))
const notes = (Object.keys(stationery) as Stationery[]).map((id) => ({ id, name: stationery[id] }))

function useLocalDay(initialDate: string) {
  const [local, setLocal] = useState({ today: initialDate, origin: '', tz: '' })
  useEffect(() => {
    function refresh() {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      setLocal({ origin: location.origin, tz, today: iso(todayIn(new Date(), tz)) })
    }
    refresh()
    const timer = setInterval(refresh, 60000)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return local
}

function PhotoField({
  value,
  onChange,
  polaroid,
}: {
  value?: string
  onChange: (url: string) => void
  polaroid?: boolean
}) {
  const disabled = polaroid === false
  return (
    <label className="photo-field">
      {polaroid === undefined ? 'Photo URL' : 'Polaroid image URL'} <span>(optional)</span>
      <input
        type="url"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={polaroid === undefined ? 'https://' : 'https://example.org/me.jpg'}
        value={value ?? ''}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      {polaroid !== undefined && (
        <small>
          {disabled
            ? 'Turn on Polaroid to use a photo.'
            : 'Use a public image link. The photo is cropped to a square.'}
        </small>
      )}
    </label>
  )
}

function DeskOptions({
  settings,
  change,
}: {
  settings: Settings & { theme: ThemeName }
  change: (s: Partial<Settings>) => void
}) {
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
        <Choice
          label="Sticky note"
          options={notes}
          value={note ?? 'rotate'}
          onChange={(note) => change({ note })}
        />
        <div>
          <span className="field-label">Background</span>
          <div className="paint">
            <ColorPicker color={color || themes[settings.theme].bg} onChange={(color) => change({ color })} />
            {(color || settings.theme !== 'mac-blue') && (
              <button onClick={() => change({ color: color ? '' : desktopBlue })}>
                {color ? 'Use theme' : 'Mac Blue'}
              </button>
            )}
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
      <PhotoField
        polaroid={polaroid !== false}
        value={settings.photo}
        onChange={(photo) => change({ photo })}
      />
    </div>
  )
}

export function Studio({ designs, initialDate }: { designs: Design[]; initialDate: string }) {
  const local = useLocalDay(initialDate)
  const [index, setIndex] = useState(0)
  const [phone, setPhone] = useState(phones[0])
  const [settings, setSettings] = useState<Settings>({ theme: 'amber' })
  const [random, setRandom] = useState<ThemeName>('amber')
  const [preview, setPreview] = useState('')
  const design = designs[index]
  const desk = design.id === 'theos-desk'
  const date = parseDate(preview || local.today)!
  const theme = settings.theme === 'random' ? random : settings.theme
  const paletteStyle = themes[theme]
  const example = { ...settings, theme }
  const style = {
    '--paper': paletteStyle.bg,
    '--ink': theme === 'duck' ? '#082848' : theme === 'sage' ? '#4a2010' : paletteStyle.done,
    '--accent': paletteStyle.now,
    '--heading': paletteStyle.heading,
    colorScheme: ['amber', 'midnight', 'rose'].includes(theme) ? 'dark' : 'light',
  } as CSSProperties
  useEffect(() => {
    document.documentElement.style.backgroundColor = paletteStyle.bg
    document.documentElement.style.colorScheme = style.colorScheme ?? 'normal'
  }, [paletteStyle.bg, style.colorScheme])
  const url = local.origin ? local.origin + collectionPath(design, phone, settings, local.tz) : ''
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
  }
  return (
    <main style={style} data-theme={theme}>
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
              <Choice label="Layout Style" options={designs} value={design.id} onChange={select} />
              <small>
                {design.id === 'life' && settings.birth
                  ? 'One week per square over 90 years.'
                  : design.description}
              </small>
              {desk && <DeskOptions settings={example} change={change} />}
              <Choice
                label="iPhone Model"
                options={phoneOptions}
                value={phone.name}
                onChange={(name) => setPhone(phones.find((p) => p.name === name)!)}
              />
              <fieldset>
                <legend>
                  Theme <b>{themeLabel(settings.theme)}</b>
                </legend>
                <div className="swatches">
                  {[...palette, 'random' as const].map((key) => (
                    <button
                      key={key}
                      title={themeLabel(key)}
                      aria-label={themeLabel(key)}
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
              <div className={desk ? undefined : 'pair'}>
                <div>
                  <span className="field-label">
                    Birthdate <span>(optional)</span>
                  </span>
                  <DatePicker
                    value={settings.birth ?? ''}
                    today={local.today}
                    onChange={(birth) => change({ birth })}
                    birth
                  />
                </div>
                {!desk && <PhotoField value={settings.photo} onChange={(photo) => change({ photo })} />}
              </div>
              {(settings.birth || (settings.photo && (!desk || settings.polaroid !== false))) && (
                <small>Your link includes the details you enter. Keep it private.</small>
              )}
            </div>
          </section>
          <Previews
            designs={designs}
            selection={design}
            select={select}
            settings={example}
            phone={phone}
            date={date}
            today={local.today}
            changeDate={setPreview}
          />
          <section className="setup">
            <Setup url={url} tz={local.tz} />
          </section>
        </div>
        <Credit />
      </div>
    </main>
  )
}
