// Bake the fixed surface of Wear once with node --import tsx scripts/studies/patina.ts.
// Coordinates match the front elevation in macintosh.ts. Nothing is randomized at playback.
import sharp from 'sharp'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (x: number) => x * x * (3 - 2 * x)
const falloff = (distance: number, size: number) => Math.exp(-Math.abs(distance) / size)
const box = (x: number, y: number, w: number, h: number, r = 0) => {
  const a = Math.abs(x) - w + r,
    b = Math.abs(y) - h + r
  return Math.min(0, Math.max(a, b)) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r
}

let seed = 1984
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const field = Float32Array.from({ length: 65536 }, () => random() * 2 - 1)
const sample = (x: number, y: number) => field[(x & 255) | ((y & 255) << 8)]
function noise(x: number, y: number, scale: number) {
  x /= scale
  y /= scale
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i)
  return mix(
    mix(sample(i, j), sample(i + 1, j), u),
    mix(sample(i, j + 1), sample(i + 1, j + 1), u),
    smooth(y - j),
  )
}

function surface(x: number, y: number) {
  const grain = random() - 0.5
  const grit = noise(x, y, 0.84),
    fleck = noise(x, y, 2.3)
  const dust = 0.49 * noise(x, y, 7) + 0.25 * fleck + 0.26 * grit + grain * 0.36
  const cloud = noise(x + 44, y, 38) * 0.58 + noise(x, y, 16) * 0.42
  const side = 150 - Math.abs(x),
    edge = Math.min(side, y, 382 - y)
  const seam = Math.abs(y - 348)
  const rim = box(x, y - 122.5, 131, 105.5, 7)
  const slot = box(x - 66, y - 281, 54, 3, 1)
  const recess = box(x - 98.5, y - 283.5, 26.5, 14.5, 2)
  const badge = box(x + 120, y - 313, 12, 13, 3)
  const socket = box(x - 99, y - 365, 25, 10, 2)
  // Curved smoked glass. Dirt collects at the lip, leaving the illuminated center clear.
  const glass = box(
    x * (1 + 0.034 * ((y - 123) / 96) ** 2),
    (y - 123) * (1 + 0.048 * (x / 121) ** 2),
    121,
    97,
    8,
  )
  if (glass < 0) {
    const reflection = clamp((75 - y - 0.25 * x) / 70) * 22 + clamp((45 - y - 0.25 * x) / 20) * 10
    const glow = clamp(1 - (x * x + y * y * 0.03) / 18000 - ((y - 124) / 130) ** 2)
    const lint = (dust + 0.3) * 28 * falloff(glass, 7) + (random() < 0.002 ? 53 : 0)
    const light = 17 + glow * 20 + reflection + grain * 6 + lint - 18 * falloff(glass, 2)
    return [light, light + 4, light + 2]
  }

  // A bevel facing the light at the lower lip, with a dark overhang at the top.
  const face = y > 348 ? 0.81 : 1
  const topLeft = clamp((1 - x / 150) / 2 + (185 - y) / 420)
  let light = 182 * face + 32 * topLeft + 13 * cloud + grain * 25 + dust * 22
  light += (x < 0 ? 26 : -46) * falloff(side, 2.3) + 43 * falloff(y - 1.3, 1.5)
  light -= 44 * falloff(382 - y, 2) + 50 * falloff(seam, 1.4)
  light += 29 * falloff(y - 346, 1)
  if (rim < 0) {
    const slope = clamp((y - 122) / 87 + x / 225)
    light += -66 + slope * 85 - 45 * falloff(glass, 1.5)
  }
  if (recess < 0 || socket < 0) light -= 56 * clamp((y < 340 ? 296 - y : 375 - y) / 18) + 9
  if (badge < 0) light -= 23 + dust * 42
  if (slot < 0) light = 25 + grain * 16
  if (slot > 0 && y > 281) light += 45 * falloff(slot, 1.2)
  // Finger oils, old adhesive, fine pits and deposits in the molded joins.
  const join = Math.min(
    Math.abs(rim),
    Math.abs(recess),
    Math.abs(slot),
    Math.abs(socket),
    Math.abs(badge),
    seam,
    edge,
  )
  const thumb = Math.exp(-(((x - 103) / 31) ** 2 + ((y - 287) / 24) ** 2))
  const corners = falloff(side, 29) * (falloff(y, 43) + falloff(y - 347, 58) + 0.22)
  const buildup = 1.1 * falloff(join, 1.8) + 0.37 * falloff(join, 8) + corners + thumb * 0.75
  const grime = clamp(buildup * (0.61 + dust * 1.65 + cloud * 0.3) + clamp((dust + 0.22 * cloud - 0.4) * 2.9))
  light -= 94 * grime + 29 * falloff(join, 0.6)
  light -= random() < 0.006 + buildup * 0.037 ? random() * 104 : 0
  // A peeled inventory label shielded the plastic beneath it from UV.
  const label = box(x + 69 - (y - 267) * 0.07, y - 267 + (x + 69) * 0.07, 37, 12, 1)
  const paper = clamp(0.6 - label + dust * 2)
  light += paper * (13 + fleck * 12) - falloff(label, 2.7) * clamp(0.45 + dust) * 76
  const gold = clamp(0.91 + cloud * 0.22 + dust * 0.24 - grime * 0.43 - paper * 0.4)
  return [light + gold * 14, light - gold * 11, light - gold * 72]
}

// The last strip of the map is oxidized steel for the drive cage behind the fascia.
function steel(x: number, y: number) {
  const mottling = noise(x, y, 8) * 0.5 + noise(x, y, 2.4) * 0.3 + noise(x, y, 0.6) * 0.6
  const pits = clamp((mottling - 0.34) * 2.8)
  const brushed = noise(x * 0.03, y, 0.5) * 13
  const v = 64 + brushed + (random() - 0.5) * 74 + 57 * mottling - 114 * pits
  return [v + 11 + pits * 38, v + 6, v - pits * 22]
}

const width = 600,
  height = 1084
const pixels = new Uint8ClampedArray(width * height * 3)
for (let y = 0; y < height; y++) {
  const material = y < 764 ? surface : steel
  for (let x = 0; x < width; x++)
    pixels.set(material((x + 0.5) / 2 - 150, (y + 0.5) / 2), (y * width + x) * 3)
}
void sharp(Buffer.from(pixels.buffer), { raw: { width, height, channels: 3 } })
  .jpeg({ quality: 91, mozjpeg: true })
  .toFile('scripts/studies/patina.jpg')
