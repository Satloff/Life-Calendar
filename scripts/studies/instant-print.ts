// The only custom image passed into the SVG is the square JPEG rendered by
// the local cropper. Never interpolate a filename or a remote URL.
export type Print = 'sample' | 'off' | `data:image/jpeg;base64,${string}`

const mountains = `<defs>
  <linearGradient id="evening" x2=".06" y2="1">
    <stop stop-color="#6397ad"/><stop offset=".34" stop-color="#eed1b1"/>
    <stop offset=".56" stop-color="#fc9969"/><stop offset="1" stop-color="#cd7153"/>
  </linearGradient>
  <linearGradient id="water" x2="0" y2="1">
    <stop stop-color="#e5b396"/><stop offset=".32" stop-color="#98adb0"/><stop offset="1" stop-color="#467481"/>
  </linearGradient>
  <path id="fir" d="M0 0l-3 12 2 -1 -4 9 2 -1 -4 9 3 -2 -5 10 8 -2v8h2v-8l8 2 -5 -10 3 2 -4 -9 2 1 -4 -9 2 1Z"/>
</defs>
<rect width="88" height="88" fill="url(#evening)"/>
<circle cx="62" cy="24" r="9" fill="#fff3c3"/>
<path d="M0 22l14 -1 9 1 8 -1 -5 2H0M88 16H67l7 -1 4 -2 10 .5" fill="#ffdabe" opacity=".7"/>
<path d="M0 44L16 30 26 36 45 24 60 40 76 32 88 37V61H0Z" fill="#b47779"/>
<path d="M0 50L13 39 17 40 33 20 41 32 44 31 57 47 69 39 77 43 88 32V62H0Z" fill="#405471"/>
<path d="M10 46L33 20 41 32 44 31 49 38 38 34 34 29 32 36 26 34 20 41 19 38Z" fill="#ffe2c2"/>
<path d="M33 20L25 38 32 33 25 44 13 48 22 36Z" fill="#95a2af"/>
<path d="M0 39L9 43 14 42 34 52 41 53 51 55 68 46 78 46 88 40V63H0Z" fill="#293e50"/>
<path d="M0 58H88V88H0Z" fill="url(#water)"/>
<path d="M48 58H77L63 61 70 62 58 63 63 64 55 66 61 66 50 67 55 63 51 61 58 60Z" fill="#f6d2a4"/>
<g fill="#162f36">
  <path d="M0 48L32 60 0 61M88 47L61 59 88 61M0 62L41 81 58 85 88 70V88H0Z"/>
  <use xlink:href="#fir" transform="translate(6 34) scale(.98 1.2)"/>
  <use xlink:href="#fir" transform="translate(16 50) scale(.63 .86)"/>
  <use xlink:href="#fir" transform="translate(25 59) scale(.5 .68)"/>
  <use xlink:href="#fir" transform="translate(78 54) scale(.68 .78)"/>
  <use xlink:href="#fir" transform="translate(85 41) scale(.9 1)"/>
</g>`

export function instantPrint(photo: Print) {
  if (photo === 'off') return ''
  const picture = photo === 'sample' ? mountains : `<image width="88" height="88" xlink:href="${photo}"/>`
  return `<g xmlns:xlink="http://www.w3.org/1999/xlink" transform="translate(-242 -22) rotate(-9)" aria-label="Instant photo">
    <linearGradient id="stock" x2=".23" y2="1">
      <stop stop-color="#fbf7ed"/><stop offset=".88" stop-color="#eae2d2"/><stop offset="1" stop-color="#fffaef"/>
    </linearGradient>
    <path d="M2 1H103L105 124H3Z" fill="#17202b" opacity=".16"/>
    <rect x="1" y="2" width="101" height="119" rx="1" fill="#332312" opacity=".29"/>
    <rect width="100" height="119" rx=".85" fill="url(#stock)"/>
    <g transform="translate(6 6)">
      ${picture}
      <rect x=".5" y=".5" width="87" height="87" fill="none" stroke="#231f18" opacity=".24"/>
    </g>
    <g transform="translate(76 56) rotate(-16)">
      <path d="M0 0h47l-1 3 1 3 -2 2 2 2 -1 2 1 3H0l1 -3 -1 -2 1 -3 -1 -2 1 -2Z" fill="#e7cd9a" opacity=".82"/>
      <path d="M2 2H44M1 12H45" stroke="#f9efd0" opacity=".42" stroke-width="1"/>
    </g>
  </g>`
}
