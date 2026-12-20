import { useEffect, useRef, useState } from 'react'

export function Setup({ url, tz }: { url: string; tz: string }) {
  const link = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState('')
  const [manual, setManual] = useState(false)
  useEffect(() => {
    setCopied('')
    setManual(false)
  }, [url])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(url)
      setManual(false)
    } catch {
      link.current?.select()
      setManual(true)
    }
  }
  return (
    <>
      <h3>
        <span>2</span>Create Automation
      </h3>
      <div className="instructions">
        In <b>Shortcuts</b>, open <b>Automation</b> and tap <b>+</b>. Choose <b>Time of Day</b>, set it to{' '}
        <b>Daily</b>, then select <b>Run Immediately</b>.
      </div>
      <h3>
        <span>3</span>Create Shortcut
      </h3>
      <div className="instructions">
        Add <b>Get Contents of URL</b> and paste your link.
        <div className="copy">
          <input
            ref={link}
            aria-label="Daily Shortcut URL"
            readOnly
            value={url}
            onClick={(e) => e.currentTarget.select()}
          />
          <button disabled={!url} onClick={copy}>
            {copied && copied === url ? 'Copied!' : 'Copy URL'}
          </button>
        </div>
        <small role="status">
          {manual
            ? 'Select Copy to save the highlighted link.'
            : 'Updates daily in ' + (tz || 'your time zone') + '. The preview date stays out of the link.'}
        </small>
        <p>
          Add <b>Set Wallpaper Photo</b> and choose <b>Lock Screen</b>.
        </p>
        <p className="warning">
          Turn off <b>Crop to Subject</b> and <b>Show Preview</b>.
        </p>
      </div>
    </>
  )
}

export function Credit() {
  const [count, setCount] = useState(0)
  return (
    <footer>
      Made with{' '}
      <button aria-label="Count a pixel heart" onClick={() => setCount((n) => n + 1)}>
        <svg key={count} width="17" height="15" viewBox="0 0 11 9" aria-hidden>
          <path
            fill="currentColor"
            d="M1 0h3v1h1v1h1V1h1V0h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V4H0V1h1z"
          />
        </svg>
        <output aria-live="polite" aria-label="Heart count">
          {count || null}
        </output>
      </button>{' '}
      by <a href="https://www.linkedin.com/in/theo-satloff/">Theo</a>
    </footer>
  )
}
