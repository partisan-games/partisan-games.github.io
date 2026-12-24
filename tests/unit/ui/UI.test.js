import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createPageElements } from '../helpers/dom.js'
import GameClock from '/core/runtime/GameClock.js'
import ResourceScope from '/core/runtime/ResourceScope.js'

let UI, startScreen, pictureChoiceScreen
const fakeScene = { sceneUI: () => '' }

/** A scene whose game time the test moves on: what a message waits on. */
function timedScene() {
  const clock = new GameClock()
  return { clock, scene: { ...fakeScene, session: { presentationClock: clock, presentation: new ResourceScope({ clock }) } } }
}

before(async() => {
  createPageElements()
  ;({ default: UI, startScreen, pictureChoiceScreen } = await import('/ui/UI.js'))
})

test('start, pause and end screens never add a full screen button', () => {
  const ui = new UI(fakeScene)
  assert.equal(document.querySelectorAll('full-screen-btn').length, 0)
  for (const show of [
    () => ui.renderStartScreen(),
    () => ui.showPauseScreen(),
    () => ui.showDefeatScreen('Finished'),
    () => ui.showVictoryScreen('Finished'),
  ]) {
    show()
    assert.equal(document.querySelectorAll('full-screen-btn').length, 0)
  }
  ui.end()
  assert.equal(document.querySelectorAll('full-screen-btn').length, 0)
})

test('the start screen on a computer points to the browser full screen, which Esc does not leave', () => {
  const ui = new UI(fakeScene)
  ui.renderStartScreen()
  assert.match(document.querySelector('#start-screen .key-hint').textContent, /F11/)
  ui.end()
})

test('a game\'s own choices stand on the standard start screen, above its Start button', t => {
  const ui = new UI(fakeScene, { customStartScreen: classes => startScreen(classes, { goal: 'Go', startText: 'Start',
    choices: '<fieldset id="own"><input type="radio" name="own" value="a"></fieldset>' }) })
  t.after(() => ui.end())
  ui.renderStartScreen()
  const own = document.querySelector('#start-screen #own')
  assert.ok(own, 'the choice is shown')
  assert.ok(own.compareDocumentPosition(document.querySelector('#start')) & Node.DOCUMENT_POSITION_FOLLOWING)
})

test('a game\'s own choices stand above the pictures of a picture choice screen', t => {
  const ui = new UI(fakeScene, { customStartScreen: classes => pictureChoiceScreen(classes, { title: 'Pick',
    options: '<fieldset id="own"></fieldset>', choices: [{ id: 'gun', name: 'Gun', image: 'gun.webp' }] }) })
  t.after(() => ui.end())
  ui.renderStartScreen()
  const own = document.querySelector('#start-screen #own')
  assert.ok(own, 'the choice is shown')
  assert.ok(own.compareDocumentPosition(document.querySelector('#gun')) & Node.DOCUMENT_POSITION_FOLLOWING)
})

test('a game chosen by its own button shows the loading sign on that button', t => {
  const ui = new UI(fakeScene, { customStartScreen: ({ container }) => `<div class="${container}" id="start-screen">
    <button id="alone">Alone</button><button id="together">Together</button></div>` })
  t.after(() => ui.end())
  ui.renderStartScreen()
  ui.showPreparing('together')
  assert.deepEqual([...document.querySelectorAll('[data-preparing]')].map(element => element.id), ['together'])
})

test('a supported game can offer mouse or screen controls on its start screen', t => {
  let chosen
  let ui
  const scene = { ...fakeScene, setControlMode: mode => {
    chosen = mode
    ui.setControlMode(mode)
  } }
  ui = new UI(scene, {
    controlKeys: { V: 'grenade' },
    controlModeChoice: { legend: 'Controls', mouse: 'Mouse controls', screen: 'Screen controls', default: 'mouse' },
  })
  t.after(() => ui.end())
  ui.renderStartScreen()

  assert.match(ui.controlsUI.div.children[1].textContent, /V - grenade/)
  const mouse = document.querySelector('#start-screen input[value="mouse"]')
  const screen = document.querySelector('#start-screen input[value="screen"]')
  assert.equal(mouse.checked, true)
  assert.equal(screen.checked, false)
  screen.checked = true
  screen.dispatchEvent(new Event('change', { bubbles: true }))
  assert.equal(chosen, 'screen')
  mouse.checked = true
  mouse.dispatchEvent(new Event('change', { bubbles: true }))
  assert.equal(chosen, 'mouse')
})

test('switching games does not add a full screen button', () => {
  for (let i = 0; i < 3; i++) new UI(fakeScene).end()
  const last = new UI(fakeScene)

  assert.equal(document.querySelectorAll('full-screen-btn').length, 0)
  last.end()
})

test('a start screen with no token left says why Start cannot be pressed, and stops saying it once one comes', async t => {
  const { admission } = await import('/core/io/admission.js')
  const { uiTexts } = await import('/ui/texts.js')
  let left = 0
  t.mock.method(admission, 'remaining', () => left)
  const ui = new UI(fakeScene)
  ui.renderStartScreen()
  assert.ok(document.querySelector('#start').disabled)
  assert.equal(document.querySelector('#modal .no-coins').textContent, uiTexts.noCoins)
  left = 3
  ui.markPaid()
  assert.equal(document.querySelector('#modal .no-coins'), null)
  ui.end()
})

test('Start is held, the loading sign in place of its icon, until the game loading behind the start screen is in', async t => {
  const { admission } = await import('/core/io/admission.js')
  t.mock.method(admission, 'remaining', () => 3)
  let finish
  const ui = new UI(fakeScene)
  ui.holdStart(new Promise(resolve => {
    finish = resolve
  }))
  ui.renderStartScreen()
  const start = document.querySelector('#start')
  assert.ok(start.disabled, 'Start cannot be pressed while the game loads')
  assert.ok(start.querySelector('.icon').hasAttribute('data-preparing'))
  ui.markPaid()
  assert.ok(start.disabled, 'a change in the pocket does not free it')
  finish(true)
  await new Promise(resolve => {
    setImmediate(resolve)
  })
  assert.equal(start.disabled, false)
  assert.equal(start.querySelector('.icon').hasAttribute('data-preparing'), false)
  ui.end()
})

test('the pictures that start a game are held, the loading sign on each, until the game has loaded', async t => {
  const { admission } = await import('/core/io/admission.js')
  t.mock.method(admission, 'remaining', () => 3)
  let finish
  const ui = new UI(fakeScene, { customStartScreen: classes => pictureChoiceScreen(classes, { title: 'Pick',
    options: '<input type="radio" id="own">', choices: ['tank', 'car'].map(id => ({ id, name: id, image: `${id}.webp` })) }) })
  t.after(() => ui.end())
  ui.holdStart(new Promise(resolve => {
    finish = resolve
  }))
  ui.renderStartScreen()
  const pictures = [...document.querySelectorAll('#start-screen input[type="image"]')]
  const signs = () => document.querySelectorAll('[data-preparing]').length
  assert.deepEqual([pictures.map(({ disabled }) => disabled), signs()], [[true, true], 2])
  assert.equal(document.querySelector('#own').disabled, false, 'a choice that does not start the game stays open')
  finish(true)
  await new Promise(resolve => {
    setImmediate(resolve)
  })
  assert.deepEqual([pictures.map(({ disabled }) => disabled), signs()], [[false, false], 0])
})

test('a message requested after the game ended is not shown', () => {
  const ui = new UI(fakeScene)
  ui.end()
  ui.showMessage('late message')

  assert.equal(document.getElementById('modal').innerHTML, '')
})

test('end stops the typing report of the start screen', () => {
  const ui = new UI(fakeScene)
  let stopped = false
  ui.report = { stop: () => {
    stopped = true
  } }

  ui.end()
  assert.equal(stopped, true)
})

test('a message does not cover the end screen', () => {
  const ui = new UI(fakeScene)
  ui.showDefeatScreen('burned')

  ui.showMessage('you are burning')
  assert.match(document.getElementById('modal').textContent, /burned/)
  assert.doesNotMatch(document.body.textContent, /you are burning/)
  ui.end()
})

test('a message from a game that has ended does not clear the next game screen later', () => {
  const { clock, scene } = timedScene()
  const ui = new UI(scene)
  ui.showMessage('destroy the factories')
  ui.end()

  const modal = document.getElementById('modal')
  modal.innerHTML = '<button id="start">Start</button>'
  clock.advance(3)

  assert.equal(modal.querySelector('#start')?.id, 'start')
})

test('a message does not cover the pause menu', () => {
  const ui = new UI(fakeScene)
  ui.showPauseScreen()

  ui.showMessage('Click to morph city')
  assert.match(document.getElementById('modal').textContent, /Game paused/)
  assert.doesNotMatch(document.body.textContent, /morph city/)
  ui.end()
})

test('a report stands apart from the rest of its start screen, which stays together in one box', async() => {
  const { default: Report } = await import('/ui/Report.js')
  const container = document.createElement('div')
  container.innerHTML = '<p>goal</p><h2>choose</h2><button id="start">Start</button>'
  document.body.appendChild(container)

  const report = new Report({ text: 'Krupanj', container })

  assert.deepEqual([...container.children].map(child => child.className), ['report', 'report-beside'])
  assert.deepEqual([...container.lastElementChild.children].map(child => child.tagName), ['P', 'H2', 'BUTTON'])
  report.stop()
  container.remove()
})

test('start screen reports share one stylesheet', async() => {
  const { default: Report } = await import('/ui/Report.js')
  const container = document.createElement('div')
  container.id = 'report-test'
  document.body.appendChild(container)
  const countStyles = () => [...document.head.querySelectorAll('style')].filter(style => style.textContent.includes('1942 Report')).length

  for (let i = 0; i < 3; i++) new Report({ text: 'x', containerId: 'report-test' }).stop()

  assert.equal(countStyles(), 1)
  assert.equal(container.querySelectorAll('.report').length, 3)
  container.remove()
})

test('a report underlines its heading only once the heading is typed, before the text goes on', async() => {
  const { default: Report } = await import('/ui/Report.js')
  const container = document.createElement('div')
  document.body.appendChild(container)
  const report = new Report({ text: 'Uzice, 1941\nGo.', container })
  report.stop()
  // every letter and stroke gets its time at once, so the browser types on time while a game loads (owner)
  const letters = [...container.querySelectorAll('.report-letter')].map(letter => parseFloat(letter.style.animationDelay))
  const strokes = [...container.querySelectorAll('.report-underlined')]
    .map(element => parseFloat(element.style.getPropertyValue('--underline-at')))
  const step = letters[1] - letters[0]
  const headingEnd = letters['Uzice,1941'.length - 1]
  assert.equal(strokes.length, 'Uzice, 1941'.length)
  assert.ok(strokes[0] > headingEnd, 'the heading typed, then underlined')
  assert.equal(new Set(strokes).size, 6, 'the line runs twice as fast as the letters, one key struck over and over')
  assert.ok(letters['Uzice,1941'.length] > strokes.at(-1), 'the text waits for the line under the heading')
  assert.ok(letters.every((at, i) => !i || at > letters[i - 1]), 'one letter after another')
  assert.equal(report.duration, letters.at(-1) + step)
  container.remove()
})

test('a report underlines its first line, the time and place, as its heading', async() => {
  const { default: Report } = await import('/ui/Report.js')
  const container = document.createElement('div')
  document.body.appendChild(container)
  new Report({ text: 'Krupanj, September 1941\n\nInsurgents attack.', container }).stop()
  const heading = [...container.querySelectorAll('.report-title')].map(word => word.textContent)
  assert.deepEqual(heading, ['Krupanj,', 'September', '1941'])
  new Report({ text: 'Destroy all enemy aircraft.', container }).stop()
  assert.equal(container.querySelectorAll('.report-title').length, 3, 'a report of one line has no heading')
  container.remove()
})

for (const middle of ['same', 'different'])
  test(`the latest repeated message keeps its full duration (${middle})`, t => {
    const { clock, scene } = timedScene()
    const ui = new UI(scene)
    t.after(() => ui.end())
    ui.showMessage('same')
    clock.advance(1)
    ui.showMessage(middle)
    clock.advance(1)
    ui.showMessage('same')
    clock.advance(2.999)
    assert.match(ui.messageElement.textContent, /same/)
    clock.advance(.001)
    assert.equal(ui.messageElement.textContent, '')
  })

test('a message stays up through a pause, which stops game time', t => {
  const { clock, scene } = timedScene()
  const ui = new UI(scene)
  t.after(() => ui.end())
  t.mock.timers.enable({ apis: ['setTimeout'] })
  ui.showMessage('hold the bridge')
  t.mock.timers.tick(10_000) // ten seconds in pause: the page's time runs, the game's does not
  assert.match(ui.messageElement.textContent, /hold the bridge/)
  clock.advance(3)
  assert.equal(ui.messageElement.textContent, '')
})

test('the report sound button silences its typing and the next report remembers it', async t => {
  const { default: Report } = await import('/ui/Report.js')
  const { saveSetting } = await import('/ui/settings.js')
  t.after(() => saveSetting('reportMuted', false))
  const container = document.createElement('div')
  document.body.appendChild(container)
  t.after(() => container.remove())
  saveSetting('reportMuted', false)
  const first = new Report({ text: 'Orders', container })
  let stopped = 0
  first.audio.stop = () => stopped++
  container.querySelector('.report-sound').click()
  first.stop()
  assert.equal(stopped, 2) // once by the button, once at the end of the typing
  const next = new Report({ text: 'Orders', container })
  next.stop()
  assert.equal(next.audio.autoplay, false)
  assert.equal(next.muted, true)
})

test('a stopped report cannot insert itself into a replacement start screen', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { default: Report } = await import('/ui/Report.js')
  const original = document.createElement('div')
  original.id = 'report-replaced'
  document.body.appendChild(original)
  const report = new Report({ text: 'Old orders', container: original })
  report.stop()
  assert.equal(original.querySelectorAll('.report').length, 1)
  const replacement = document.createElement('div')
  replacement.id = original.id
  original.replaceWith(replacement)
  t.after(() => replacement.remove())
  t.mock.timers.tick(10)
  assert.equal(replacement.children.length, 0)
})

test('the pause screen opens shared settings whose volume slider changes and remembers the game volume', async() => {
  const { default: config } = await import('/config.js')
  const original = config.volume
  const ui = new UI(fakeScene, { onContinue() {} })
  const modal = document.getElementById('modal')
  const click = id => modal.querySelector(`#${id}`).dispatchEvent(new Event('click', { bubbles: true }))
  ui.showPauseScreen()
  click('settings')
  const slider = modal.querySelector('#volume')
  assert.equal(Number(slider.value), Math.round(original * 100))
  slider.value = '70'
  slider.dispatchEvent(new Event('input', { bubbles: true }))
  assert.equal(config.volume, .7)
  assert.equal(JSON.parse(localStorage.getItem('partisan-games-settings')).volume, .7)
  click('settings-back')
  assert.match(modal.textContent, /Game paused/)
  assert.equal(ui.screen, 'pause')
  ui.end()
  config.volume = original
  localStorage.removeItem('partisan-games-settings')
})

test('saved settings survive a reload, and broken or missing values keep the default', async() => {
  const { default: config } = await import('/config.js')
  const { loadSettings, setVolume } = await import('/ui/settings.js')
  const original = config.volume
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  setVolume(2, storage)
  assert.equal(config.volume, 1, 'clamped')
  config.volume = original
  loadSettings(storage)
  assert.equal(config.volume, 1)
  config.volume = original
  values.set('partisan-games-settings', '{broken')
  loadSettings(storage)
  assert.equal(config.volume, original)
  const blocked = {
    getItem() {
      throw new Error('blocked')
    },
  }
  loadSettings(blocked)
  assert.equal(config.volume, original)
})

test('the start screen only starts, the top button of every later screen goes back to the main menu, and the pause ends with Continue', () => {
  const ui = new UI(fakeScene, { goal: 'Reach the forest', onStart() {}, onContinue() {} })
  const modal = document.getElementById('modal')
  for (const [show, last] of [
    [() => ui.showPauseScreen(), 'continue'],
    [() => ui.showScreen('pause', ui.settingsScreen()), 'settings-back'],
    [() => ui.showDefeatScreen('Finished'), 'play-again'],
    [() => ui.showVictoryScreen('Finished'), 'play-again'],
  ]) {
    show()
    const buttons = [...modal.querySelectorAll('button')]
    assert.equal(buttons[0].id, 'menu')
    assert.equal(buttons.at(-1).id, last)
  }
  ui.showPauseScreen()
  assert.deepEqual([...modal.querySelectorAll('button')].map(button => button.id), ['menu', 'settings', 'play-again', 'continue'])
  ui.renderStartScreen()
  assert.deepEqual([...modal.querySelectorAll('button')].map(button => button.id), ['start'])
  ui.end()
})

test('start and result windows take focus themselves, then Tab moves to the first button', () => {
  const ui = new UI(fakeScene)
  const modal = document.getElementById('modal')
  for (const show of [() => ui.renderStartScreen(), () => ui.showVictoryScreen('Finished'), () => ui.showDefeatScreen('Finished')]) {
    show()
    assert.equal(document.activeElement, modal)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    assert.equal(document.activeElement, modal.querySelector('button'))
  }
  ui.end()
})

test('a closed result window gives the focus back, so game keys reach the game again', () => {
  const ui = new UI(fakeScene)
  ui.showVictoryScreen('Finished')
  ui.hideScreen()
  assert.notEqual(document.activeElement, document.getElementById('modal'))
  ui.end()
})

test('on a touch screen the pause button waits for the game to load, pauses it, hides under a screen and goes with the game', () => {
  let paused = 0
  const ui = new UI({ ...fakeScene, pause: () => paused++ }, { showPauseButton: true, onContinue: () => {} })
  const button = document.querySelector('.pause-button')
  assert.ok(button.hidden)
  ui.loaded()
  assert.ok(!button.hidden)
  assert.equal(button.ariaLabel, 'Pause')
  button.click()
  assert.equal(paused, 1)
  ui.showPauseScreen()
  assert.ok(button.hidden)
  ui.hideScreen()
  assert.ok(!button.hidden)
  ui.end()
  assert.equal(document.querySelector('.pause-button'), null)
})

test('the pause button hidden under a window is not drawn, though its style lays it out', async t => {
  const style = document.createElement('style')
  style.textContent = await readFile('ui/style.css', 'utf8')
  document.head.append(style)
  t.after(() => style.remove())
  const ui = new UI(fakeScene, { showPauseButton: true, onContinue: () => {} })
  const button = document.querySelector('.pause-button')
  ui.loaded()
  assert.equal(getComputedStyle(button).display, 'flex')
  ui.renderStartScreen()
  assert.equal(getComputedStyle(button).display, 'none')
  ui.end()
})

test('a game that needs a wide view asks to turn the phone, once, and takes the request away when it ends', async() => {
  const { uiTexts } = await import('/ui/texts.js')
  const ui = new UI(fakeScene)
  ui.askForLandscape()
  ui.askForLandscape()
  const asked = [...document.querySelectorAll('.turn-phone')]
  assert.deepEqual(asked.map(element => element.querySelector('p').textContent), [uiTexts.turnPhone])
  // the menu button of the game's windows, which the page takes back to the menu
  assert.equal(asked[0].querySelector('button').id, 'menu')
  ui.end()
  assert.equal(document.querySelectorAll('.turn-phone').length, 0)
})
