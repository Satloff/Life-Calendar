import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { GET as classic } from '../app/api/classic/route'
import { GET as wear } from '../app/api/wear/route'
import { GET } from '../app/api/collection/[design]/route'
import { designs } from '../lib/designs'
import { collectionPath } from '../lib/designs/link'

const size = { width: 402, height: 874 }
const desk = designs.find((d) => d.id === 'theos-desk')!
const route = (design: string, req: Request) => GET(req, { params: Promise.resolve({ design }) })
const preview = (path: string) => new Request('http://localhost' + path + '&date=2027-12-19')

test('Each gallery tile has one working daily URL and renders a PNG at the requested size', async () => {
  assert.deepEqual(designs.map((d) => d.id).sort(), [
    'cassette',
    'days',
    'gondola',
    'life',
    'matches',
    'months',
    'orbit',
    'portico',
    'quarters',
    'switchback',
    'theos-desk',
  ])
  assert.equal(new Set(designs.map((d) => d.id)).size, designs.length)
  assert.equal(desk.name, "Theo's Desk")
  assert.ok(!designs.some((d) => ['Classic', 'Wear'].includes(d.name)))
  for (const design of designs) {
    const path = collectionPath(design, size, { theme: 'amber' }, 'America/Denver')
    const url = new URL(path, 'http://localhost')
    assert.equal(url.pathname, '/api/collection/' + design.id)
    assert.equal(url.searchParams.get('tz'), 'America/Denver')
    assert.ok(!url.searchParams.has('date'))
    const res = await route(design.id, preview(path))
    assert.equal(res.status, 200, design.name)
    const { format, width, height } = await sharp(Buffer.from(await res.arrayBuffer())).metadata()
    assert.deepEqual({ format, width, height }, { format: 'png', ...size }, design.name)
  }
  for (const id of ['unknown', 'bands', 'bloom', 'hourglass'])
    assert.equal((await route(id, preview('/api/collection/' + id + '?'))).status, 404)
})

test("Theo's Desk in either mode matches the corresponding original Shortcut pixel for pixel", async () => {
  const images: Buffer[] = []
  for (const original of [classic, wear]) {
    const settings = {
      theme: 'paper' as const,
      color: '#809eb2',
      wear: original === wear,
      birth: '1992-08-12',
    }
    const req = preview(collectionPath(desk, size, settings, 'UTC'))
    const res = await route(desk.id, req)
    const image = Buffer.from(await res.arrayBuffer())
    const params = new URL(req.url).searchParams
    assert.equal(params.get('wear'), settings.wear ? '1' : null)
    params.delete('wear')
    const legacy = await original(
      new Request('http://localhost/api/' + (settings.wear ? 'wear' : 'classic') + '?' + params),
    )
    assert.ok(image.equals(Buffer.from(await legacy.arrayBuffer())))
    images.push(image)
  }
  assert.ok(!images[0].equals(images[1]))
})

test('Desk preferences survive in the Shortcut and a disabled Polaroid omits the photo URL', async () => {
  const settings = {
    theme: 'paper' as const,
    wear: true,
    note: 'off' as const,
    details: false,
    polaroid: false,
    photo: 'https://example.org/print.jpg',
    facts: false,
  }
  const path = collectionPath(desk, size, settings, '')
  const q = new URL(path, 'http://localhost').searchParams
  assert.deepEqual(
    ['wear', 'sticky', 'desk', 'print', 'notes', 'bg'].map((k) => q.get(k)),
    ['1', 'off', '0', '0', '0', null],
  )
  const image = Buffer.from(await (await route(desk.id, preview(path))).arrayBuffer())
  for (const key of ['sticky', 'desk', 'print', 'notes']) {
    const changed = new URLSearchParams(q)
    changed.delete(key)
    const other = await route(desk.id, preview('/api/collection/theos-desk?' + changed))
    assert.ok(!image.equals(Buffer.from(await other.arrayBuffer())), key)
  }
})
