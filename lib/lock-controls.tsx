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
      <g opacity=".14">
        <circle cx="66" cy="788" r="26" />
        <circle cx="336" cy="788" r="26" />
      </g>
      <path d="M59 776h14v3H59zM59 781h14l-4 6v12h-6v-12z" />
      <path
        fillRule="evenodd"
        d="M324 783h5l3-4h8l3 4h5v15h-24z M331 790a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"
      />
      <rect x="131" y="859" width="140" height="5" rx="2.5" />
    </svg>
  )
}
