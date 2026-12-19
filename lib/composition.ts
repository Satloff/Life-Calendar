export function compose(width: number, height: number, content: string, background?: string) {
  // Leave 28% for the clock and 18% for the flashlight, camera and home indicator.
  // The extra room below two-line notes allows for modest centered wallpaper zoom.
  const available = height * (1 - 0.28 - 0.18)
  const scale = Math.min(width / 1000, available / 1200)
  const top = height * 0.28 + (available - 1200 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    ${background ? `<rect width="100%" height="100%" fill="${background}"/>` : ''}<g transform="translate(${width / 2} ${top}) scale(${scale})">${content}</g></svg>`
}
