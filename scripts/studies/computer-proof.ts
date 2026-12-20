// Run with node --import tsx scripts/studies/computer-proof.ts.
// Add --film with ffmpeg installed for the time lapse.
import sharp from 'sharp'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { calendarDate, parseDate } from '../../lib/calendar'
import { compose } from '../../lib/composition'
import { desktopBlue, macintosh, type Edition } from '../../lib/computer/macintosh'

const birthday = parseDate('1992-08-12')
const date = (s: string) => parseDate('2027-' + s)!
function wallpaper(d: Date, mode: Edition) {
  return sharp(Buffer.from(compose(1206, 2622, macintosh(d, birthday, mode), desktopBlue)))
}

async function proof() {
  await wallpaper(date('07-20'), 'Classic').png().toFile('docs/Classic.png')
  await wallpaper(date('12-30'), 'Wear').png().toFile('docs/Wear.png')
  const pair = await Promise.all(
    (['Classic', 'Wear'] as const).map(async (mode, i) => ({
      input: await sharp('docs/' + mode + '.png')
        .extract({ left: 123, top: 740, width: 960, height: 1170 })
        .png()
        .toBuffer(),
      left: i * 964,
      top: 0,
    })),
  )
  await sharp({ create: { width: 1924, height: 1170, channels: 3, background: '#edeae3' } })
    .composite(pair)
    .png()
    .toFile('docs/Sticky-notes.png')
  const days = await Promise.all(
    [13, 14, 15, 16].map(async (day, i) => ({
      input: await wallpaper(calendarDate(2027, 7, day), 'Classic')
        .extract({ left: 150, top: 760, width: 840, height: 960 })
        .resize(420)
        .png()
        .toBuffer(),
      left: i * 423,
      top: 0,
    })),
  )
  await sharp({ create: { width: 1689, height: 480, channels: 3, background: '#edeae3' } })
    .composite(days)
    .png()
    .toFile('docs/Changing-notes.png')
  const stages: [Edition, string][] = [
    ['Classic', '07-20'],
    ['Classic', '04-13'],
    ['Classic', '02-14'],
    ['Wear', '07-20'],
    ['Wear', '08-12'],
    ['Wear', '12-25'],
  ]
  const panels = await Promise.all(
    stages.map(async ([mode, d], i) => ({
      input: await wallpaper(date(d), mode)
        .extract({ left: 63, top: 740, width: 1080, height: 1180 })
        .resize(540)
        .png()
        .toBuffer(),
      left: (i % 3) * 543,
      top: Math.floor(i / 3) * 593,
    })),
  )
  await sharp({ create: { width: 1626, height: 1183, channels: 3, background: '#edeae3' } })
    .composite(panels)
    .png()
    .toFile('docs/computers.png')
  const aging = await Promise.all(
    ['02-03', '08-12', '12-30'].map(async (d, i) => ({
      input: await wallpaper(date(d), 'Wear')
        .extract({ left: 108, top: 750, width: 930, height: 1140 })
        .resize(496, 608)
        .png()
        .toBuffer(),
      left: i * 498,
      top: 0,
    })),
  )
  await sharp({ create: { width: 1492, height: 608, channels: 3, background: '#edeae3' } })
    .composite(aging)
    .png()
    .toFile('docs/Wear-progress.png')
}

async function film() {
  const encoder = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-s',
      '840x960',
      '-r',
      '24',
      '-i',
      '-',
      '-an',
      '-c:v',
      'libx264',
      '-crf',
      '17',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      'docs/Wear.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(encoder, 'close')
  const pauses = ['01-01', '02-14', '07-02', '08-12', '10-31', '11-25', '12-25', '12-31']
  for (let i = 1; i <= 366; i++) {
    const d = calendarDate(2027, 1, i)
    const frame = await wallpaper(d, 'Wear')
      .extract({ left: 71, top: 728, width: 1064, height: 1216 })
      .resize(840, 960)
      .removeAlpha()
      .raw()
      .toBuffer()
    const copies = pauses.includes(d.toISOString().slice(5, 10)) ? 23 : 1
    for (let n = 0; n < copies; n++) if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain')
  }
  encoder.stdin.end()
  const [code] = await done
  if (code !== 0) throw Error('Could not render the time lapse')
}
void proof().then(() => (process.argv.includes('--film') ? film() : undefined))
