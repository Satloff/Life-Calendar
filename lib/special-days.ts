// Center illustrations use a common square around the origin inside the month labels.
const yellow = '#ffb82f'
const coral = '#fc4a4e'
const pink = '#ff86a1'
const mint = '#3ec7ac'
const blue = '#3868ce'
const navy = '#16396b'
const vanilla = '#fff1ce'

function rays(count: number, path: string, colors: string[], width: number) {
  return Array.from(
    { length: count },
    (_, i) =>
      `<path transform="rotate(${(i * 360) / count})" d="${path}" stroke="${colors[i % colors.length]}" stroke-width="${width}" stroke-linecap="round"/>`,
  ).join('')
}

function fireworks() {
  const burst = (x: number, y: number, scale: number, color: string) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">
    ${rays(12, 'M0 -42V-79 M0 -101V-103', [color, yellow], 12)}
    ${rays(6, 'M0 -10V-17', [color], 9)}</g>`
  return (
    burst(-54, -42, 1, coral) +
    burst(89, 56, 0.8, mint) +
    burst(92, -104, 0.47, blue) +
    burst(-94, 103, 0.42, pink)
  )
}

function lantern() {
  return `<path stroke="${yellow}" stroke-width="10" d="M0 -158V163 M-14 126V166M14 126V166"/>
  <rect x="-58" y="-128" width="116" height="233" rx="12" fill="#bf2437"/>
  <rect x="-119" y="-102" width="238" height="184" rx="81" fill="#e53238"/>
  <ellipse cy="-10" rx="83" ry="92" fill="#ff5540"/>
  <ellipse cy="-10" rx="40" ry="92" fill="#ff792f"/>
  <path stroke="${yellow}" stroke-width="13" d="M-60 -101H60M-60 81H60"/>
  <path fill="${yellow}" d="M0 -60L37 -10L0 40L-37 -10Z"/>
  <circle cy="-10" r="16" fill="#e53238"/>`
}

function frog() {
  return `<ellipse cy="28" rx="150" ry="100" fill="#289a66"/>
    <ellipse cy="48" rx="121" ry="78" fill="#86cf57"/>
    ${[-1, 1]
      .map(
        (i) => `<g transform="translate(${i * 75} -65)">
      <circle r="60" fill="#289a66"/><circle r="43" fill="${vanilla}"/>
      <circle r="25" cy="4" fill="#1b3940"/><circle cx="7" cy="-6" r="7" fill="white"/>
      <ellipse cx="${i * 28}" cy="95" rx="18" ry="10" fill="${pink}"/></g>`,
      )
      .join('')}
    <path d="M-60 37Q0 102 60 37" stroke="#174737" stroke-width="12" stroke-linecap="round"/>
    <path d="M-18 11v1M18 11v1" stroke="#216545" stroke-width="11" stroke-linecap="round"/>`
}

function pi() {
  return `<circle r="135" fill="${blue}"/>
    <path d="M0 0V-135A135 135 0 0 1 95.46 -95.46Z" fill="${yellow}"/>
    <path d="M-89 -26Q-80 -53 -56 -53H83M-31 -52Q-29 53 -65 64M32 -52V35Q32 78 74 58"
      stroke="${vanilla}" stroke-linecap="round" stroke-width="25"/>`
}

function egg() {
  return `<path fill="${mint}" d="M0 -154C-63 -154 -121 -38 -121 32A121 117 0 0 0 121 32C121 -38 63 -154 0 -154"/>
   <path d="M-114 -22L-77 -48L-39 -20L0 -48L39 -20L77 -48L114 -22L121 32L77 5L39 32L0 5L-39 32L-77 5L-121 32Z" fill="${vanilla}"/>
   <path stroke="${blue}" stroke-width="19" d="M-82 -87H82M-104 83H104"/>
   ${[-2, -1, 0, 1, 2].map((i) => `<circle cx="${i * 41}" cy="53" r="11" fill="${vanilla}"/>`).join('')}
   <path d="M-70 118Q0 180 70 118Z" fill="${yellow}"/>`
}

function disguise() {
  return `<path stroke="${navy}" stroke-width="25" d="M-150 -83l89 -20 M150 -83l-89 -20"/>
   <path stroke="${blue}" stroke-width="16" d="M-166 -39H166"/>
   ${[-77, 77]
     .map(
       (x) => `<circle cx="${x}" cy="-25" r="62" fill="#84e0dc" stroke="${navy}" stroke-width="15"/>
   <path stroke="#fff" stroke-width="10" stroke-linecap="round" d="M${x - 32} -19l35 -35"/>`,
     )
     .join('')}
   <path fill="${navy}" d="M0 54C-60 6 -66 109 -135 62Q-97 153 0 97Q97 153 135 62C66 109 60 6 0 54Z"/>
   <circle cy="21" r="46" fill="${coral}"/><circle cx="-14" cy="7" r="10" fill="#ffafa7"/>`
}

function donut() {
  return `<circle cy="6" r="93" stroke="#c86929" stroke-width="103"/>
  <circle cy="-6" r="91" stroke="#ffbb59" stroke-width="99"/>
  <circle cy="-12" r="91" stroke="${pink}" stroke-width="83"/>
  ${Array.from(
    { length: 15 },
    (_, i) => `<path transform="rotate(${i * 24} 0 -12) translate(0 ${i % 2 ? -87 : -117}) rotate(${i * 73})"
    d="M-9 0H9" stroke="${[vanilla, blue, yellow, coral, navy][i % 5]}" stroke-width="10" stroke-linecap="round"/>`,
  ).join('')}`
}

function iceCream() {
  return `<path fill="#dc8035" d="M-88 9H88L0 173Z"/><path fill="#ffbc55" d="M-88 9H0V173Z"/>
  <path d="M-63 53L56 73M-38 98L34 110M63 53L-56 73M38 98L-34 110" stroke="#a65a2f" stroke-width="6"/>
  <circle cy="-87" r="72" fill="${pink}"/>
  <circle cx="-49" cy="-15" r="59" fill="${mint}"/>
  <circle cx="49" cy="-15" r="59" fill="#ffcf72"/>
  <path d="M-39 -119l12 -8M-4 -104l13 9M21 -125l11 -8" stroke="${vanilla}" stroke-width="9" stroke-linecap="round"/>`
}

function halfway() {
  return `<g>${rays(12, 'M0 -141V-160', [yellow], 11)}
    <circle r="114" fill="${yellow}"/>
    <path fill="${navy}" d="M0 -114A114 114 0 0 1 0 114Z"/>
    <path fill="${vanilla}" d="M59 -44A47 47 0 1 0 96 30A52 52 0 0 1 59 -44Z"/><circle cx="78" cy="-18" r="7" fill="${yellow}"/></g>`
}

function pumpkin() {
  return `<path fill="#16816a" d="M-22 -74Q-33 -139 34 -162L55 -132Q11 -117 20 -76Z"/>
  <rect x="-154" y="-103" width="308" height="232" rx="110" fill="#e85516"/>
  <ellipse cy="13" rx="102" ry="121" fill="#ff791c"/><ellipse cy="13" rx="54" ry="121" fill="#ff9827"/>
  <path fill="#291c33" d="M-104 -3L-68 -58L-31 -3ZM104 -3L68 -58L31 -3ZM0 -9L18 17H-18Z
  M-106 23L-64 44V62H-40V49Q0 60 50 46V60H73V39L106 23Q76 93 12 97V78H-12V97Q-76 93 -106 23Z"/>`
}

function mountain() {
  return `<circle cx="67" cy="-68" r="78" fill="#ff6541"/>
   <path fill="${blue}" d="M-177 112L-40 -122L22 -18L71 -70L175 112Z"/>
   <path fill="${navy}" d="M-40 -122L-34 112H101ZM71 -70L55 112H175Z"/>
   <path fill="#b8e8f5" d="M-40 -122L-106 -9L-57 -37L-30 -7L-14 -39L15 -29ZM71 -70L22 -18L59 -24L78 -7L88 -23L105 -10Z"/>
   <path stroke="${mint}" stroke-width="10" d="M-123 136H76M92 136H123"/>`
}

function rocket() {
  return `<g transform="rotate(38)">
    <path fill="${yellow}" d="M-32 82Q-28 136 0 189Q28 136 32 82Z"/>
    <path fill="${coral}" d="M-15 82L0 152L15 82ZM-40 -10Q-114 30 -96 117L-36 64H36L96 117Q114 30 40 -10Z"/>
    <path fill="#92d8ee" d="M0 -177Q-88 -94 -42 83H42Q88 -94 0 -177"/>
    <path fill="${coral}" d="M0 -177Q-28 -151 -43 -101H43Q28 -151 0 -177"/>
    <circle cy="-32" r="32" fill="${navy}" stroke="${vanilla}" stroke-width="10"/>
    <path stroke="${blue}" stroke-width="15" d="M-43 79H43"/></g>
    <path stroke="${yellow}" stroke-width="9" d="M-130 -95H-90M-110 -115V-75M99 63H129M114 48V78"/>`
}

function sunrise() {
  return `<path fill="${yellow}" d="M-107 8A107 107 0 0 1 107 8Z"/>
  <path stroke="#ff7942" stroke-width="13" stroke-linecap="round" d="M-143 -30l-24 -7M-106 -94l-20 -19M-53 -128l-9 -24M0 -137v-25M53 -128l9 -24M106 -94l20 -19M143 -30l24 -7"/>
  <path stroke="${blue}" stroke-width="16" stroke-linecap="round" d="M-153 30H153M-117 62H-62M-40 62H117M-77 94H72M-34 126H32"/>`
}

export const specialDays = {
  sunrise,
  fireworks,
  lantern,
  frog,
  pi,
  egg,
  disguise,
  donut,
  iceCream,
  halfway,
  pumpkin,
  mountain,
  rocket,
}
