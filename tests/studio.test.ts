import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Studio } from '../app/studio'
import { designs } from '../lib/designs'

const markup = renderToStaticMarkup(createElement(Studio, { designs, initialDate: '2028-02-29' }))

test('The studio shows all designs with the same preview date and no holiday or pagination controls', () => {
  const images = [...markup.matchAll(/<img [^>]*src="([^"]+)"/g)]
  assert.equal(images.length, designs.length)
  for (const [i, match] of images.entries()) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), 'http://localhost')
    assert.equal(url.pathname, '/api/collection/' + designs[i].id)
    assert.equal(url.searchParams.get('date'), '2028-02-29')
  }
  assert.ok(!/Holiday Easter Eggs|Previous designs|Next designs/.test(markup))
})

test('Date fields and menus use themed popups, and the footer retains the heart button and Theo credit', () => {
  assert.ok(!/<select|type="date"/.test(markup))
  assert.equal((markup.match(/aria-haspopup="dialog"/g) ?? []).length, 2)
  assert.equal((markup.match(/aria-haspopup="listbox"/g) ?? []).length, 2)
  assert.ok(markup.includes('02/29/2028'))
  const footer = markup.match(/<footer>(.*?)<\/footer>/)?.[1] ?? ''
  assert.match(footer, /Made with .*<button aria-label="Count a pixel heart"/)
  assert.match(footer, /<output aria-live="polite" aria-label="Heart count">/)
  assert.match(footer, /by <a [^>]+>Theo<\/a>/)
})
