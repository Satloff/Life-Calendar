import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type PickerProps = {
  label: string
  trigger: ReactNode
  kind: 'calendar' | 'choices' | 'color'
  children: (close: () => void) => ReactNode
}

// Keep the panel under the theme root, and flip it above the field near the bottom of the screen.
export function Picker({ label, trigger, kind, children }: PickerProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  function close() {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    const menu = panel.current
    const anchor = button.current
    if (!open || !menu || !anchor) return
    const viewport = window.visualViewport
    function position() {
      if (!menu || !anchor) return
      const rect = anchor.getBoundingClientRect()
      const top = viewport?.offsetTop ?? 0
      const bottom = top + (viewport?.height ?? window.innerHeight)
      const left = viewport?.offsetLeft ?? 0
      const right = left + (viewport?.width ?? document.documentElement.clientWidth)
      const margin = 10
      const below = bottom - rect.bottom - margin
      const above = rect.top - top - margin
      const flip = below < menu.scrollHeight + 8 && above > below
      menu.style.maxHeight = Math.max(128, (flip ? above : below) - 6) + 'px'
      menu.style.maxWidth = right - left - 2 * margin + 'px'
      if (kind === 'choices') menu.style.width = rect.width + 'px'
      const x = Math.max(left + margin, Math.min(rect.left, right - menu.offsetWidth - margin))
      const y = flip ? rect.top - menu.offsetHeight - 6 : rect.bottom + 6
      menu.style.left = x + 'px'
      menu.style.top = Math.max(top + margin, Math.min(y, bottom - margin - menu.offsetHeight)) + 'px'
    }
    function dismiss(event: Event) {
      const target = event.target as Node
      if (!menu?.contains(target) && !anchor?.contains(target)) setOpen(false)
    }
    position()
    const active = menu.querySelector<HTMLElement>('[data-focus]')
    active?.focus({ preventScroll: true })
    if (active && menu.scrollHeight > menu.clientHeight)
      menu.scrollTop = active.offsetTop - (menu.clientHeight - active.offsetHeight) / 2
    const observer = new ResizeObserver(position)
    observer.observe(menu)
    window.addEventListener('scroll', position, true)
    window.addEventListener('resize', position)
    viewport?.addEventListener('resize', position)
    viewport?.addEventListener('scroll', position)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', position, true)
      window.removeEventListener('resize', position)
      viewport?.removeEventListener('resize', position)
      viewport?.removeEventListener('scroll', position)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open, kind])
  const role = kind === 'choices' ? 'listbox' : 'dialog'
  return (
    <div
      className={'picker ' + kind}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          close()
        }
      }}
    >
      <button
        type="button"
        ref={button}
        className="trigger"
        aria-label={label}
        aria-haspopup={role}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        {trigger}
      </button>
      {open && (
        <div ref={panel} id={id} role={role} aria-label={label} className="picker-panel">
          {children(close)}
        </div>
      )}
    </div>
  )
}

type ChoiceProps<T extends string> = {
  label: string
  options: readonly { id: T; name: string }[]
  value: T
  onChange: (value: T) => void
}
export function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  const current = options.find((option) => option.id === value)!
  const search = useRef({ text: '', time: 0 })
  return (
    <div>
      <span className="field-label">{label}</span>
      <Picker label={label + ' · ' + current.name} kind="choices" trigger={<span>{current.name}</span>}>
        {(close) =>
          options.map(({ id, name }, i) => (
            <button
              key={id}
              role="option"
              aria-selected={value === id}
              data-focus={value === id || undefined}
              tabIndex={value === id ? 0 : -1}
              onClick={() => {
                onChange(id)
                close()
              }}
              onKeyDown={(event) => {
                const { key, currentTarget } = event
                let next = -1
                if (key === 'ArrowUp') next = (i + options.length - 1) % options.length
                else if (key === 'ArrowDown') next = (i + 1) % options.length
                else if (key === 'Home') next = 0
                else if (key === 'End') next = options.length - 1
                else if (key.length === 1 && key !== ' ' && !event.metaKey && !event.ctrlKey) {
                  const time = Date.now()
                  const text =
                    (time - search.current.time < 600 ? search.current.text : '') + key.toLowerCase()
                  search.current = { text, time }
                  next = options.findIndex((option) => option.name.toLowerCase().startsWith(text))
                }
                if (next < 0) return
                event.preventDefault()
                const item = currentTarget.parentElement!.children[next] as HTMLElement
                currentTarget.tabIndex = -1
                item.tabIndex = 0
                item.focus({ preventScroll: true })
                item.scrollIntoView({ block: 'nearest' })
              }}
            >
              {name}
            </button>
          ))
        }
      </Picker>
    </div>
  )
}
