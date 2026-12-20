import { controlRow } from './composition'

// Preview overlay only. iOS supplies the actual controls on the lock screen.
export function LockControls({ ink = 'currentColor' }: { ink?: string }) {
  return (
    <svg
      className="lock-controls"
      aria-hidden="true"
      viewBox="0 0 402 874"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      fill={ink}
    >
      <g transform={`translate(0 ${controlRow})`}>
        <g opacity=".14">
          <circle cx="75" cy="0" r="29" />
          <circle cx="327" cy="0" r="29" />
        </g>
        <path d="M68 -14h14v3H68zM68 -9h14l-4 6v17h-6V-3z" />
        <path
          fillRule="evenodd"
          d="M314 -6h6l3-4h8l3 4h6v16h-26z M322 1a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"
        />
      </g>
      <rect x="131" y="859" width="140" height="5" rx="2.5" />
    </svg>
  )
}
