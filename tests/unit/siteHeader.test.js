import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { showDevLinks } from '/ui/siteHeader.js'
import { headerBlock, pages } from '../../scripts/site-header.js'

test('every page carries the header as ui/siteHeader.html writes it; npm start copies it', () => {
  assert.deepEqual([...pages].sort(), ['art/index.html', 'index.html', 'pages/artiljerija.html', 'pages/avioni.html', 'pages/brodovi.html', 'pages/catalog.html', 'pages/enciklopedija.html',
    'pages/naoruzanje.html', 'pages/oklopna.html', 'pages/oznake.html', 'pages/pozadine.html', 'pages/texts.html', 'pages/ui.html', 'pages/uniforme.html', 'pages/vozila.html'])
  for (const page of pages) assert.ok(readFileSync(page, 'utf8').includes(headerBlock()), page)
})

test('the links to the development pages show only on the local server', () => {
  document.body.innerHTML = readFileSync('ui/siteHeader.html', 'utf8')
  const devLinks = document.querySelector('.site-links [data-dev]')
  showDevLinks('partisan-games.github.io')
  assert.equal(devLinks.hidden, true)
  showDevLinks('localhost')
  assert.equal(devLinks.hidden, false)
})
