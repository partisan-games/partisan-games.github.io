import { addressOf, choicesOf, createCatalog, dimensionOf, findStory, frameOf, slug, soldierPreviewScale } from './catalog.js'
import Stage2D from './Stage2D.js'
import { zoomStep } from './scales.js'
import { attackControls } from './attackControls.js'
import standardControls from './standardControls.js'
import keepStocked from './keepStocked.js'
import { startingValues } from './tuningControls.js'
import storyIndex from './storyIndex.json' with { type: 'json' }
import { choose, takeOffAccessory, wearAccessory, wornAccessory } from '/core3d/actor/characters/accessories.js'
import { requestModels } from '/core3d/assets/models.js'
import { fileOfFigure, markingsOf } from './markingAddOns.js'
import { markingTuning } from './markingTuning.js'
import Spinner from '/ui/Spinner.js'
import { isRecording, savePicture, toggleVideo } from './capture.js'
import panelHtml, { fits, optionsWith } from './panel.js'

const spinner = new Spinner()
const list = document.getElementById('catalog-list')
const panel = document.getElementById('catalog-panel')

// the list from the index (`npm run catalog-index`): a story's code loads only once it is shown
const kinds = storyIndex.map(kind => ({ ...kind, subgroups: new Set(kind.subgroups) }))
const catalog = createCatalog(list, kinds)
const find = address => findStory(kinds, address)

const stories = new Map()
/** The whole story of an `entry` of the index, once its module has loaded; a failed load is tried again when asked. */
function storyOf(entry) {
  if (!stories.has(entry)) stories.set(entry, import(entry.module).then(module => {
    const story = module[entry.export][entry.at]
    return entry.view === story.view ? story : { ...story, view: entry.view }
  }, error => {
    stories.delete(entry)
    throw error
  }))
  return stories.get(entry)
}

/** The story on the stage, once its block is made. */
let shown
// a picture or video of the shown story is named by its address, its look and its weapon
const fileName = () => [location.hash.slice(1), shown.look?.name, shown.weapon?.name].filter(Boolean).map(slug).join('-')
/** The way a story that can face either side shows its block: 1 right, -1 left; each story starts from its own. */
let way = 1

/** How many times a story has been asked for, so a slow one that a newer one overtook ends unseen. */
let asked = 0

/** The share of real time the stage plays at, one of the panel's speeds. */
let speed = 1
/**
 * The values each part of each story's tuning is set to, for the weapon held, as a gun is held its own way, and the
 * part chosen, kept while the catalogue is open.
 */
const tunings = new Map(), chosenParts = new Map()
const tuningOf = (story, part, weapon) => {
  const key = `${story.id} ${part.title?.({ weapon }) ?? part.id}`
  if (!tunings.has(key)) tunings.set(key, startingValues(part))
  return tunings.get(key)
}
/** Of `parts` of a story's tuning, the one chosen last, or the first. */
const chosenPart = (story, parts) => parts.find(part => part === chosenParts.get(story)) ?? parts[0]
/** The part of the shown story's tuning `id`. */
const partOf = id => shown.story.tuning.find(part => part.id === id)
/**
 * The look and the weapon chosen for each story, kept while the catalogue is open; none chosen, its first, or those an
 * older link names, and the weapon of the look chosen.
 */
const chosenLooks = new Map(), chosenWeapons = new Map()
/** Whether the 3D models are seen without their pictures: the look shown, clicked again, takes them off, as the weapon held is put down (owner). */
let untextured = false
/** Whether a model of pixel art is seen in its other look, `Osnovna` or `Pixel art`, kept while its story is shown. */
let otherLook = false
async function chosenAt(address) {
  const { kind, story: entry, names } = find(address)
  const story = await storyOf(entry)
  const { look, weapon } = choicesOf(story, ...names)
  if (address !== addressOf(kind, story)) {
    if (look) chosenLooks.set(story, look)
    if (weapon) chosenWeapons.set(story, weapon)
  }
  const chosenLook = chosenLooks.get(story) ?? look
  return { kind, story, look: chosenLook, weapon: chosenWeapons.get(story) ?? chosenLook?.weapon ?? story.weapons?.[0] }
}
/** The choice made in each of the lists of a story's looks, `lookOptions`, kept while the catalogue is open; the first at first. */
const chosenOptions = new Map()
const chosenOf = option => chosenOptions.get(option) ?? option.choices[0]
/**
 * Whether each accessory of a story is worn, by the story and the accessory, kept while the catalogue is open; one not
 * set yet as the block is made.
 */
const chosenAccessories = new Map()

/** The figure of the shown block, which wears its accessories. */
const shownFigure = () => shown.stage.meshOf?.(shown.block)

/** The shown figure wearing or not each accessory of its story as chosen, its tuning set on what it wears anew. */
async function wearChosen() {
  const { story, stage, weapon } = shown, figure = shownFigure()
  const chosen = chosenAccessories.get(story)
  if (!figure || !chosen) return
  for (const accessory of story.accessories.filter(each => fits(each, figure))) {
    if (!chosen.has(accessory.id) || chosen.get(accessory.id) === wornAccessory(figure, accessory.id).length > 0) continue
    if (!chosen.get(accessory.id)) {
      takeOffAccessory(figure, accessory.id)
      continue
    }
    await requestModels(accessory.models)
    wearAccessory(figure, accessory)
  }
  for (const part of story.tuning ?? []) part.apply(stage, tuningOf(story, part, weapon))
}

/** Plays `stage` at the chosen speed: its loop gets that share of each frame's time. */
function slowable(stage) {
  const { sceneLoop } = stage.gameLoop
  stage.gameLoop.sceneLoop = (dt, t) => sceneLoop(dt * speed, t)
}

/** The value chosen in each list of `story`'s looks, by its id. */
const chosenValues = story => Object.fromEntries(story.lookOptions?.map(option => [option.id, chosenOf(option).value]) ?? [])

/** The block a stage shows, its controls, the way it is kept stocked and the shown story's tuning and accessories on it. */
async function showBlock(chosen, stage, block) {
  // a block with none of its game's controls gets the standard ones
  const barrel = stage.controllers.length ? null : standardControls(stage, block)
  stage.controllers.push(keepStocked(block))
  shown = { ...chosen, stage, block, barrel }
  // a model with markings of armies offers them as its add-ons, its own worn as it is loaded
  if (!chosen.story.accessories) {
    const file = fileOfFigure(shownFigure())
    chosen.story.accessories = file && markingsOf(file)
    // each of them moved and sized under them, as the soldiers' add-ons are
    if (chosen.story.accessories) chosen.story.tuning = [...chosen.story.tuning ?? [], ...markingTuning(file)]
  }
  for (const part of chosen.story.tuning ?? []) part.apply(stage, tuningOf(chosen.story, part, chosen.weapon))
  // dressed before it is seen, so it is not seen without what it wears
  if (chosen.story.accessories) await wearChosen()
}

// the change of the shown block being made in its stage, which the next one waits for
let swapping = Promise.resolve()

/**
 * Makes the shown story's block anew in its own stage, `stage`, for another look or weapon, the scene and the view
 * staying and the old block shown until the new one is made (owner, 2026-12-06); a change waits for the one before.
 */
function swapBlock(turn, stage, chosen) {
  const done = swapping.then(async() => {
    if (turn !== asked) return
    const { story, look, weapon } = chosen
    const block = await stage.swap(() => story.create(stage, way, look?.value, weapon?.value, chosenValues(story)))
    // another story shown meanwhile ended this stage
    if (shown?.stage !== stage) return
    if (stage.followed) stage.track(block)
    await showBlock(chosen, stage, block)
    if (turn === asked) drawPanel()
  })
  swapping = done.catch(() => {})
  return done
}

/**
 * Makes the story in the address, with its chosen look and weapon, anew; another story than the one shown starts facing
 * its own way. The one shown stays on the screen until the new one is made.
 */
async function make({ restart = false } = {}) {
  const turn = ++asked
  const { kind, story, look, weapon } = await chosenAt(location.hash.slice(1))
  // a story asked for while this one's code loaded is the one shown
  if (turn !== asked) return
  const previous = shown
  const address = addressOf(kind, story)
  if (location.hash.slice(1) !== address) history.replaceState(null, '', '#' + address)
  // a look of another block is another actor, made anew, and so is one with another gun, which brings its own clips
  const sameBlock = (previous?.look?.block ?? story.block) === (look?.block ?? story.block)
  const sameGun = previous?.look?.value?.weapon === look?.value?.weapon
  if (!restart && previous?.story === story && previous.look !== look && previous.weapon === weapon && sameBlock && sameGun
    && previous.stage.setLook) {
    previous.stage.setLook(look?.value)
    previous.look = look
    // a look dresses the figure anew, in what its story wears by default: what was taken off or put on stays so
    if (story.accessories) return wearChosen().then(() => shown && drawPanel())
    drawPanel()
    return
  }
  if (!restart && previous?.story === story && previous.stage.swap) return swapBlock(turn, previous.stage, { kind, story, look, weapon })
  // the same story made anew keeps the view it had, so the actor does not jump
  const view = !restart && previous?.story === story ? previous.stage.view : null
  if (story !== previous?.story) {
    way = story.way ?? 1
    untextured = false
    otherLook = false
  }
  catalog.select(kind, story)
  const Stage = story.stage ?? Stage2D
  if (story.unavailable) {
    shown = null
    previous?.stage.end()
    document.body.dataset.stage = 'unavailable'
    panel.replaceChildren()
    const title = document.createElement('h2'), message = document.createElement('p')
    title.textContent = story.name
    message.textContent = story.unavailable
    message.dataset.unavailable = ''
    panel.append(title, message)
    return
  }
  const stage = new Stage({ pxPerMeter: story.pxPerMeter, previewPixelsPerMeter: soldierPreviewScale(kind, story),
    frame: frameOf(kind, story), openingZoom: story.openingZoom })
  // a 3D block waits for its models
  await stage.init()
  stage.untextured = untextured
  const block = await story.create(stage, way, look?.value, weapon?.value, chosenValues(story))
  if (otherLook) await stage.wearOther(true)
  if (stage instanceof Stage2D) await stage.imagesLoaded()
  if (turn !== asked) return stage.end()
  shown?.stage.end()
  document.body.dataset.stage = dimensionOf(story)
  stage.frame?.(block)
  if (view) stage.view = view
  stage.follow(block)
  slowable(stage)
  await showBlock({ kind, story, look, weapon }, stage, block)
  stage.start()
  if (turn !== asked) return
  drawPanel()
}

/** Shows the story in the address as `make` does, the loading picture shown until the last one asked for is made. */
async function show(options) {
  const turn = asked + 1
  spinner.show()
  try {
    return await make(options)
  } finally {
    if (turn === asked) spinner.hide()
  }
}

/** A tenth of its health off a block that can be hit, to show it damaged after a few. */
const hitShare = .1

/** The folds of tuning open, by name, which stay as the viewer left them while the panel is drawn anew. */
const openFolds = new Set()
/** The Info, open at first, stays as the viewer left it while the panel is drawn anew. */
let infoOpen = true

/** The panel's state buttons and health bar, and the state and health they show, kept while the panel stays drawn. */
let marks = { stateButtons: [], health: null }

function drawPanel() {
  panel.innerHTML = panelHtml(shown, { way, speed, untextured, otherLook, infoOpen, openFolds, figure: shownFigure(), chosenOf, tuningOf,
    chosenPart })
  marks = { stateButtons: [...panel.querySelectorAll('[data-state]')], health: panel.querySelector('[data-health]') }
}

/** Aims `block` at the point of its `shot`, ahead of it the way it faces. */
function aim(block, shot) {
  const { x, y, z = 0 } = block.shots[shot]
  block.aimAt({ x: block.x + block.forward * x, y: block.y + y, z: (block.z ?? 0) + z })
}

/**
 * Everything the shown character is set to, by the ids its story knows them by: its look, weapon, choices, the
 * accessories it wears and the tuning of its gun and of what it wears, for the owner to hand over whole (owner).
 */
function characterSettings() {
  const { kind, story, look, weapon } = shown, figure = shownFigure()
  const worn = (story.accessories ?? []).filter(({ id }) => figure && wornAccessory(figure, id).length).map(({ id }) => id)
  const parts = (story.tuning ?? []).filter(part => !part.accessory || worn.includes(part.accessory))
  return `${story.name}: ${JSON.stringify({
    address: addressOf(kind, story), look: look?.id, weapon: weapon?.id,
    options: Object.fromEntries(optionsWith(story, weapon).map(option => [option.id, chosenOf(option).id])),
    accessories: story.accessories ? worn : undefined,
    tuning: Object.fromEntries(parts.map(part => [part.title?.({ weapon }) ?? part.name, tuningOf(story, part, weapon)])),
  })}`
}

/** Copies `text` and says so for a moment at the end of `where`; the note leaves when its fading ends. */
async function copy(text, where) {
  where.querySelector('.catalog-copied')?.remove()
  await navigator.clipboard.writeText(text)
  const note = document.createElement('span')
  note.className = 'catalog-copied'
  note.textContent = 'Kopirano'
  note.addEventListener('animationend', () => note.remove())
  where.append(note)
}

// toggle does not bubble
panel.addEventListener('toggle', event => {
  if (event.target.matches('.catalog-info')) infoOpen = event.target.open
  if (event.target.matches('.catalog-tuning-section'))
    openFolds[event.target.open ? 'add' : 'delete'](event.target.dataset.fold)
}, true)

panel.addEventListener('click', event => {
  const file = event.target.closest('.catalog-file')
  if (file) return copy(file.dataset.path, file)
  const button = event.target.closest('button')
  if (!button || !shown) return
  if ('again' in button.dataset) {
    way = shown.story.way ?? 1
    return show({ restart: true })
  }
  const { block, stage } = shown
  if ('hit' in button.dataset) return block.takeHit(block.health.maximum * hitShare)
  // another look or weapon is chosen on the story shown, at its own address
  if ('texture' in button.dataset) {
    untextured = !untextured
    stage.untextured = untextured
    return drawPanel()
  }
  if ('art' in button.dataset) {
    const chosen = button.dataset.art !== stage.ownLook
    // the look worn, pressed again, takes the pictures off as a look does
    untextured = chosen === otherLook && !untextured
    stage.untextured = untextured
    if (chosen === otherLook) return drawPanel()
    otherLook = chosen
    return stage.wearOther(otherLook).then(drawPanel)
  }
  if ('look' in button.dataset) {
    const look = shown.story.looks[button.dataset.look]
    const bare = 'untextured' in shown.stage && look === shown.look && !untextured
    if (untextured !== bare) {
      untextured = bare
      shown.stage.untextured = bare
    }
    if (look === shown.look) return drawPanel()
    chosenLooks.set(shown.story, look)
    return show()
  }
  if ('accessory' in button.dataset) {
    const { story } = shown
    if (!chosenAccessories.has(story)) chosenAccessories.set(story, new Map())
    chosenAccessories.get(story).set(button.dataset.accessory, button.getAttribute('aria-pressed') !== 'true')
    return wearChosen().then(() => shown && drawPanel())
  }
  // a block made facing the other side is the story anew
  if ('way' in button.dataset) {
    way = Number(button.dataset.way)
    return show()
  }
  // the tuning as set, for the owner to hand over to be written into the block (owner, 2026-12-02)
  if ('copyCharacter' in button.dataset) return copy(characterSettings(), button.parentElement)
  if ('copyTuning' in button.dataset) {
    const part = partOf(button.closest('[data-part]').dataset.part)
    return copy(`${shown.story.name}, ${part.title?.(shown) ?? part.name}: ${part.copied?.(tuningOf(shown.story, part, shown.weapon)) ?? JSON.stringify(tuningOf(shown.story, part, shown.weapon))}`,
      button.parentElement)
  }
  if ('resetTuning' in button.dataset) {
    const section = button.closest('[data-part]')
    const part = partOf(section.dataset.part)
    const values = tuningOf(shown.story, part, shown.weapon)
    for (const slider of section.querySelectorAll('input[data-tune]')) {
      slider.value = slider.dataset.start
      values[slider.dataset.tune] = Number(slider.dataset.start)
    }
    return part.apply(stage, values)
  }
  if ('nudge' in button.dataset) {
    const slider = button.closest('[data-part]').querySelector(`input[data-tune="${button.dataset.nudge}"]`)
    const by = Number(button.dataset.by) * Number(slider.step)
    // to whole steps, so that sums of steps do not drift
    const value = Math.round((Number(slider.value) + by) / Number(slider.step)) * Number(slider.step)
    slider.value = String(Math.min(Number(slider.max), Math.max(Number(slider.min), value)))
    return tuneShown(slider, button.dataset.nudge, Number(slider.value))
  }
  if ('tune' in button.dataset) {
    tuneShown(button, button.dataset.tune, button.dataset.value)
    for (const other of button.closest('[data-part]').querySelectorAll(`button[data-tune="${button.dataset.tune}"]`))
      other.setAttribute('aria-pressed', String(other === button))
    return
  }
  if ('zoom' in button.dataset) return stage.zoomBy(Number(button.dataset.zoom))
  if ('resetView' in button.dataset) return stage.resetView(block)
  if ('picture' in button.dataset)
    return savePicture(stage, fileName(), { left: list.getBoundingClientRect().right, right: panel.getBoundingClientRect().left })
  if ('video' in button.dataset) {
    toggleVideo(stage, fileName())
    return button.setAttribute('aria-pressed', String(isRecording()))
  }
  if ('speed' in button.dataset) {
    speed = Number(button.dataset.speed)
    for (const other of panel.querySelectorAll('[data-speed]')) other.setAttribute('aria-pressed', String(other === button))
    return
  }
  if ('follow' in button.dataset) {
    stage.follow(stage.followed ? null : block)
    button.setAttribute('aria-pressed', String(Boolean(stage.followed)))
    return
  }
  const { state, act } = button.dataset
  if (event.isTrusted && stage instanceof Stage2D) stage.sceneAudio.unlock().catch(() => {})
  // a block set to fire fires where its barrel points, or else first aims at its straight shot, as its button would
  if (state === 'attack') {
    const { primary } = attackControls(block)
    if (shown.barrel) shown.barrel.aim()
    else if (primary) aim(block, primary)
  }
  if (state) block.setState(state)
  if (act) block.act(act)
  const { shot } = button.dataset
  if (!shot) return
  aim(block, shot)
  // a gun that fires on its own once aimed, as an observer's, is only aimed, so the block's other guns keep quiet
  if (!block.shots[shot].automatic) block.setState('attack')
})

/** Sets `key` of the part of the shown story's tuning whose control is `control` to `value` and shows its block so. */
function tuneShown(control, key, value) {
  const part = partOf(control.closest('[data-part]').dataset.part)
  tuningOf(shown.story, part, shown.weapon)[key] = value
  part.apply(shown.stage, tuningOf(shown.story, part, shown.weapon))
}

panel.addEventListener('input', event => {
  const { tune } = event.target.dataset
  if (tune && shown) tuneShown(event.target, tune, Number(event.target.value))
})

// a double click on a slider sets it back to the middle, where it starts
panel.addEventListener('dblclick', event => {
  const { tune, start } = event.target.dataset
  if (!tune || start === undefined || !shown) return
  event.target.value = start
  tuneShown(event.target, tune, Number(start))
})

// another part to tune shows its own controls
panel.addEventListener('change', event => {
  if (!shown) return
  // another choice of a look's list dresses the block anew, seen as it was
  const { lookOption } = event.target.dataset
  if (lookOption) {
    const option = shown.story.lookOptions.find(({ id }) => id === lookOption)
    chosenOptions.set(option, option.choices.find(({ id }) => id === event.target.value))
    return show()
  }
  if ('accessory' in event.target.dataset) {
    const { story } = shown
    if (!chosenAccessories.has(story)) chosenAccessories.set(story, new Map())
    choose(chosenAccessories.get(story), story.accessories, event.target.value)
    return wearChosen().then(() => shown && drawPanel())
  }
  if ('weapon' in event.target.dataset) {
    chosenWeapons.set(shown.story, shown.story.weapons[event.target.value])
    return show()
  }
  if (!('tunePart' in event.target.dataset)) return
  chosenParts.set(shown.story, partOf(event.target.value))
  drawPanel()
})

// the current state and health are the block's own news, read each frame without redrawing the buttons under the pointer,
// and written only when they change or the panel is drawn anew
const markBlock = () => {
  requestAnimationFrame(markBlock)
  if (!shown) return
  const { state, health } = shown.block
  if (marks.state !== state) {
    for (const button of marks.stateButtons) button.setAttribute('aria-pressed', String(button.dataset.state === state))
    marks.state = state
  }
  if (marks.health && marks.healthValue !== health.current) marks.health.value = marks.healthValue = health.current
}

window.addEventListener('hashchange', show)
// a double click on the scene, not on a list or panel over it, zooms in as the + button
window.addEventListener('dblclick', event => {
  if (shown && event.target instanceof HTMLCanvasElement) shown.stage.zoomBy(zoomStep)
})
show()
markBlock()
