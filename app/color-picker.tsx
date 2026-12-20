import { useState } from 'react'
import { Picker } from './picker'

type ColorProps = { color: string; onChange: (color: string) => void }

export function ColorPicker({ color, onChange }: ColorProps) {
  return (
    <Picker
      label={'Background color, ' + color}
      kind="color"
      trigger={<span style={{ background: color }} />}
    >
      {(close) => <ColorEditor color={color} onChange={onChange} close={close} />}
    </Picker>
  )
}

function ColorEditor({ color, onChange, close }: ColorProps & { close: () => void }) {
  const [hex, setHex] = useState(color.slice(1))
  const valid = /^[\da-f]{6}$/i.test(hex)
  const current = valid ? hex : color.slice(1)
  const channels = [0, 2, 4].map((i) => parseInt(current.slice(i, i + 2), 16))
  function apply() {
    if (!valid) return
    onChange('#' + hex)
    close()
  }
  return (
    <>
      <div className="hex">
        <span style={{ background: '#' + current }} />
        <label>
          #
          <input
            type="text"
            aria-label="Hex color"
            value={hex}
            spellCheck={false}
            autoComplete="off"
            maxLength={7}
            onChange={(e) => setHex(e.target.value.replace(/^#/, '').slice(0, 6))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') apply()
            }}
          />
        </label>
      </div>
      {['Red', 'Green', 'Blue'].map((name, i) => (
        <label key={name}>
          {name}
          <input
            data-focus={i === 0 || undefined}
            type="range"
            min="0"
            max="255"
            value={channels[i]}
            onChange={(e) =>
              setHex(
                channels
                  .map((v, j) => (i === j ? Number(e.target.value) : v).toString(16).padStart(2, '0'))
                  .join(''),
              )
            }
          />
          <span>{channels[i]}</span>
        </label>
      ))}
      <div className="picker-actions">
        <button onClick={close}>Cancel</button>
        <button disabled={!valid} onClick={apply}>
          Apply
        </button>
      </div>
    </>
  )
}
