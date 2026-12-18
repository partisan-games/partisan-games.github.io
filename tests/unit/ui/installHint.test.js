import { test } from 'node:test'
import assert from 'node:assert/strict'
import { showInstallHint } from '/ui/installHint.js'

function memoryStorage() {
  const items = new Map()
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, String(value)) }
}

function page() {
  document.body.innerHTML = '<div class="uvod"></div>'
  return document.querySelector('.uvod')
}

const hint = () => document.querySelector('.install-hint')
const visible = () => Boolean(hint() && !hint().hidden)

test('no hint on a computer or when the page was opened from the home screen', () => {
  showInstallHint(page(), { touch: false, apple: true, installed: false, storage: memoryStorage() })
  assert.equal(hint(), null)
  showInstallHint(page(), { touch: true, apple: true, installed: true, storage: memoryStorage() })
  assert.equal(hint(), null)
})

test('an Apple touch screen gets the steps at once, and a closed hint stays closed', () => {
  const storage = memoryStorage()
  showInstallHint(page(), { touch: true, apple: true, installed: false, storage })
  assert.equal(visible(), true)
  assert.match(hint().textContent, /Add to Home Screen/)
  // the steps show Safari's Share and page menu buttons, not only their names
  assert.deepEqual([...hint().querySelectorAll('.safari-button')].map(icon => icon.getAttribute('aria-label')), ['Share', 'More'])

  hint().querySelector('.install-close').click()
  assert.equal(hint(), null)
  showInstallHint(page(), { touch: true, apple: true, installed: false, storage })
  assert.equal(hint(), null)
})

test('elsewhere the hint waits for the browser offer and opens its install window once', async() => {
  showInstallHint(page(), { touch: true, apple: false, installed: false, storage: memoryStorage() })
  assert.equal(visible(), false)

  let prompts = 0
  const offer = new Event('beforeinstallprompt', { cancelable: true })
  offer.prompt = () => prompts++
  offer.userChoice = Promise.resolve({ outcome: 'accepted' })
  dispatchEvent(offer)
  assert.equal(offer.defaultPrevented, true)
  assert.equal(visible(), true)

  const add = hint().querySelector('.install-add')
  add.click()
  add.click()
  await offer.userChoice
  await Promise.resolve()
  assert.equal(prompts, 1)
  assert.equal(hint(), null)
})

test('turning down the browser install window is remembered as closing the hint', async() => {
  const storage = memoryStorage()
  showInstallHint(page(), { touch: true, apple: false, installed: false, storage })
  const offer = new Event('beforeinstallprompt', { cancelable: true })
  offer.prompt = () => {}
  offer.userChoice = Promise.resolve({ outcome: 'dismissed' })
  dispatchEvent(offer)

  hint().querySelector('.install-add').click()
  await offer.userChoice
  await Promise.resolve()
  assert.equal(hint(), null)
  showInstallHint(page(), { touch: true, apple: false, installed: false, storage })
  assert.equal(hint(), null)
})
