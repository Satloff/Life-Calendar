export type Artwork = string | { body: string; footer: string }

// Center of the iOS shortcut buttons in the 402 × 874 reference frame.
export const controlRow = 795

// Main artwork lives between the clock and the controls. A separate footer is
// centered on the control row in the 402 × 874 lock screen reference frame.
export function place(width: number, height: number, content: Artwork) {
  const available = height * (1 - 0.28 - 0.18)
  const scale = Math.min(width / 1000, available / 1200)
  const top = height * 0.28 + (available - 1200 * scale) / 2
  const body = typeof content === 'string' ? content : content.body
  const main = `<g transform="translate(${width / 2} ${top}) scale(${scale})">${body}</g>`
  if (typeof content === 'string') return main
  const footerScale = Math.min(width / 402, height / 874)
  return (
    main +
    `<g transform="translate(${width / 2} ${(height * controlRow) / 874}) scale(${footerScale})">${content.footer}</g>`
  )
}

export function compose(width: number, height: number, content: Artwork, background?: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    ${background ? `<rect width="100%" height="100%" fill="${background}"/>` : ''}${place(width, height, content)}</svg>`
}
