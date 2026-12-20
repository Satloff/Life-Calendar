import { lookup } from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import ipaddr from 'ipaddr.js'
import sharp from 'sharp'

const maxBytes = 10 * 1024 * 1024

export function isPublic(address: string) {
  if (!ipaddr.isValid(address)) return false
  const ip = ipaddr.process(address)
  return ip.range() === 'unicast' && (ip.kind() === 'ipv4' || ip.match(ipaddr.parse('2000::'), 3))
}

// Resolve each redirect independently. Pin the connection to the validated
// address while leaving the hostname intact for Host and TLS verification.
async function download(url: URL, signal: AbortSignal, redirects = 0): Promise<Buffer> {
  const client = url.protocol === 'https:' ? https : url.protocol === 'http:' ? http : null
  if (!client || url.username || url.password || redirects > 4) throw Error('Invalid background URL')
  const hostname = url.hostname.replace(/^\[|\]$/g, '')
  const targets = await lookup(hostname, { all: true, order: 'ipv4first' })
  const target = targets.find((t) => isPublic(t.address))
  if (!target) throw Error('No public address')
  signal.throwIfAborted()
  const response = await new Promise<http.IncomingMessage>((resolve, reject) => {
    client
      .get(
        url,
        {
          signal,
          agent: false,
          family: target.family,
          lookup: (_name, _options, done) => done(null, target.address, target.family),
          headers: { Accept: 'image/*' },
        },
        resolve,
      )
      .on('error', reject)
  })
  const status = response.statusCode
  if (status !== 200 || Number(response.headers['content-length']) > maxBytes) {
    response.destroy()
    if ([301, 302, 303, 307, 308].includes(status ?? 0) && response.headers.location) {
      return download(new URL(response.headers.location, url), signal, redirects + 1)
    }
    throw Error('Background unavailable')
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of response) {
    size += chunk.length
    if (size > maxBytes) throw Error('Background too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function photo(source: string | null, width: number, height: number, color: string, print: boolean) {
  if (!source) return undefined
  try {
    const signal = AbortSignal.timeout(3500)
    const bytes = /^data:image\/[a-z0-9.+-]+;base64,/i.test(source)
      ? Buffer.from(source.slice(source.indexOf(',') + 1), 'base64')
      : await Promise.race([
          download(new URL(source), signal),
          new Promise<never>((_, reject) =>
            signal.addEventListener('abort', () => reject(signal.reason), { once: true }),
          ),
        ])
    if (bytes.length > maxBytes) return undefined
    const image = sharp(bytes, { limitInputPixels: 64_000_000 })
      .timeout({ seconds: 2 })
      .rotate()
      .resize(width, height, { fit: 'cover' })
      .flatten({ background: color })
    if (print) return await image.jpeg({ quality: 94 }).toBuffer()
    return await image
      .composite([{ input: { create: { width, height, channels: 4, background: color + 'd9' } } }])
      .png()
      .toBuffer()
  } catch {
    // A dead, private or corrupt image must never break an automation.
    return undefined
  }
}

export function background(source: string | null, width: number, height: number, color: string) {
  return photo(source, width, height, color, false)
}

export async function instantPhoto(source: string | null) {
  const bytes = await photo(source, 448, 448, '#fffdf6', true)
  return bytes ? (`data:image/jpeg;base64,${bytes.toString('base64')}` as const) : 'sample'
}
