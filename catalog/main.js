import { addressOf, createCatalog, dimensionOf, findStory, frameOf, slug, soldierPreviewScale } from './catalog.js'
import Stage2D from './Stage2D.js'
import { zoomStep } from './scales.js'
import { attackControls } from './attackControls.js'
import { inStandardOrder } from './stateOrder.js'
import { isCombatBody } from './combatBody.js'
import standardControls from './standardControls.js'
import { blockIntro, blockStats, number } from './blockStats.js'
import { lookOwners, uniformRows } from './uniformStats.js'
import { infoSection } from './infoSection.js'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import keepStocked from './keepStocked.js'
import { copyIcon, startingValues, tuningSection } from './tuningControls.js'
import kinds from './stories/index.js'
import { choose, takeOffAccessory, wearAccessory, wornAccessory } from '/core3d/actor/characters/accessories.js'
import { requestModels } from '/core3d/assets/models.js'
import { fileOfFigure, markingsOf } from './markingAddOns.js'
import { markingTuning } from './markingTuning.js'
import Spinner from '/ui/Spinner.js'
import { isRecording, savePicture, toggleVideo } from './capture.js'

const spinner = new Spinner()
const list = document.getElementById('catalog-list')
const panel = document.getElementById('catalog-panel')

/** The shots of a block in the order of their buttons, the higher one above. */
const shotNames = ['up', 'straight', 'down', 'drop', 'behind']

const catalog = createCatalog(list, kinds)
const find = address => findStory(kinds, address)

/** The story on the stage, once its block is made. */
let shown
// a picture or video of the shown story is named by its address, its look and its weapon
const fileName = () => [location.hash.slice(1), shown.look?.name, shown.weapon?.name].filter(Boolean).map(slug).join('-')
/** The way a story that can face either side shows its block: 1 right, -1 left; each story starts from its own. */
let way = 1

/** How many times a story has been asked for, so a slow one that a newer one overtook ends unseen. */
let asked = 0

/** The shares of real time the stage can play at, to watch a quick move slowly (owner, 2026-11-30), and the chosen one. */
const speeds = [1, .5, .25]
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
function chosenAt(address) {
  const { kind, story, look, weapon } = find(address)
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
/** The lists of a story's looks offered with `weapon`, as one for bare hands only with them. */
const optionsWith = (story, weapon) => (story.lookOptions ?? []).filter(option => !option.weapon || option.weapon === weapon?.value)
/**
 * Whether each accessory of a story is worn, by the story and the accessory, kept while the catalogue is open; one not
 * set yet as the block is made.
 */
const chosenAccessories = new Map()

/** The figure of the shown block, which wears its accessories. */
const shownFigure = () => shown.stage.meshOf?.(shown.block)

/** Whether `accessory` can be worn by `figure`: one that fits only some of a story's looks says so (`fits`). */
const fits = (accessory, figure) => !accessory.fits || accessory.fits(figure)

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

/** The speeds, and whether the camera follows the block on `stage`. */
const animationButtons = stage => /* html */`
  <fieldset>
    <legend>Animacija</legend>
    ${speeds.map(share => `<button data-speed="${share}" aria-pressed="${share === speed}">${share}×</button>`).join('')}
    <button data-follow aria-pressed="${Boolean(stage.followed)}">Prati kamerom</button>
  </fieldset>`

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
  const previous = shown
  const { kind, story, look, weapon } = chosenAt(location.hash.slice(1))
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

/**
 * The block's states, which a button sets, and its actions, which it does once, under their standard English names
 * (owner, 2026-11-29) and in the standard order, with the `more` buttons after them.
 */
const stateButtons = (buttons, more) => /* html */`
  <fieldset>
    <legend>Stanja i radnje</legend>
    <div class="catalog-actions">
      ${inStandardOrder(buttons, ({ name }) => name).map(({ name, data }) => `<button ${data}="${name}">${name}</button>`).join('')}
      ${more}
    </div>
  </fieldset>`

/** Makes the story anew; most often wanted after a block has died. */
const resetButton = '<button data-again>Reset</button>'

/** A tenth of its health off a block that can be hit, to show it damaged after a few. */
const hitShare = .1
const hitButton = block => isCombatBody(block) ? '<button data-hit>hit</button>' : ''
/** A bar of the health a block has left. */
const healthBar = ({ health }) => /* html */`
  <label class="catalog-health">Zdravlje: ${number(health.maximum, 1)} <progress data-health max="${health.maximum}" value="${health.current}"></progress></label>`

/**
 * The looks of a block drawn in several ways, as the markings of a plane, the one shown pressed; pressed again, it takes
 * the pictures off the model. A model of one look on a stage that can do that (`bare`) has a button for it alone, named
 * as the model names its pictures (`name`) or `Tekstura`, one of pixel art or of its original (`ownLook`) one for each.
 * Under them a list for each choice its every look has, as a soldier's unit and face, closed showing what it asks
 * (its `name`), open its choices, each with a round mark, full of the one chosen, so that they stand in one line.
 */
const lookButtons = (story, current, weapon, bare, ownLook, name) => /* html */`
  <fieldset>
    <legend>${story.artViews ? 'Pogled' : 'Varijacije'}</legend>
    ${!story.looks && bare && !ownLook ? `<button data-texture aria-pressed="${!untextured}">${name ?? 'Tekstura'}</button>` : ''}
    ${!story.looks && ownLook ? [['pixelArt', 'Pixel art'], ['original', 'Osnovna']]
    .map(([id, name]) => `<button data-art="${id}" aria-pressed="${(id === ownLook) !== otherLook && !untextured}">${name}</button>`)
    .join('') : ''}
    ${(story.looks ?? []).map((look, index) => `<button data-look="${index}" aria-pressed="${look === current && !untextured}">${look.name}</button>`).join('')}
    ${optionsWith(story, weapon).map(option => `<select class="catalog-option" data-look-option="${option.id}" aria-label="${option.name}">
        <option value="" selected disabled hidden>${option.name}</option>
        ${option.choices.map(choice => `<option value="${choice.id}">${choice === chosenOf(option) ? '●' : '○'} ${choice.name}</option>`).join('')}
      </select>`).join('')}
  </fieldset>`

/** The folds of tuning open, by name, which stay as the viewer left them while the panel is drawn anew. */
const openFolds = new Set()

/** The fold `fold` of `parts` of the shown story's tuning under `label`, if it has any. */
function partsFold(label, fold, parts) {
  if (!parts.length) return ''
  const { story, weapon } = shown, chosen = chosenPart(story, parts)
  return tuningSection(label, fold, parts, chosen, tuningOf(story, chosen, weapon), part => part.title?.({ weapon }) ?? part.name,
    openFolds.has(fold))
}

/** The parts of the shown story's tuning that set how its gun sits in the hands, of none of its accessories. */
const gunParts = story => (story.tuning ?? []).filter(part => !part.accessory)

/**
 * The accessories a block can wear: a list to put on any it does not wear, and a pressed button for each it wears,
 * which takes it off (owner, 2026-12-06); under them, where those it wears sit.
 */
const accessoryButtons = (story, figure) => {
  const worn = ({ id }) => wornAccessory(figure, id).length > 0
  const offered = story.accessories.filter(accessory => fits(accessory, figure))
  const off = offered.filter(accessory => !worn(accessory))
  return /* html */`
  <fieldset>
    <legend>Dodaci</legend>
    ${off.length ? `<select class="catalog-option" data-accessory aria-label="Dodaj dodatak">
      <option value="" selected disabled hidden>${off.every(item => item.group === 'markings') ? 'Oznake' : 'Dodaj…'}</option>
      ${off.map(({ id, name }) => `<option value="${id}">${name}</option>`).join('')}
    </select>` : ''}
    ${offered.filter(worn).map(({ id, name }) => `<button data-accessory="${id}" aria-pressed="true">${name}</button>`).join('')}
    ${partsFold('Pozicioniranje', 'dodaci', (story.tuning ?? []).filter(part => part.accessory && wornAccessory(figure, part.accessory).length))}
  </fieldset>`
}

/**
 * The weapons a block can hold whatever it wears, in one list, bare hands at its top, the one held chosen (owner,
 * 2026-12-06). Under them, how the gun sits in the hands, but for bare hands.
 */
const weaponList = (story, current) => {
  const bareFirst = story.weapons.map((weapon, index) => ({ weapon, index }))
    .sort((a, b) => Number(b.weapon.value === 'unarmed') - Number(a.weapon.value === 'unarmed'))
  return /* html */`
  <fieldset>
    <legend>Oružje</legend>
    <select class="catalog-option" data-weapon aria-label="Oružje">
      ${bareFirst.map(({ weapon, index }) => `<option value="${index}"${weapon === current ? ' selected' : ''}>${weapon.name}</option>`).join('')}
    </select>
    ${current?.value === 'unarmed' ? '' : partsFold('Pozicioniranje', 'oruzje', gunParts(story))}
  </fieldset>`
}

/** The two sides a block can face, the one it faces pressed. */
const sideButtons = () => /* html */`
  <fieldset>
    <legend>Strana</legend>
    <button data-way="-1" aria-pressed="${way < 0}">Nalevo</button>
    <button data-way="1" aria-pressed="${way > 0}">Nadesno</button>
  </fieldset>`

/** The block's shots, the higher one above. */
const shotButtons = shots => shotNames
  .filter(name => shots.includes(name))
  .map(name => `<button class="catalog-shot" data-shot="${name}">${name}</button>`)
  .join('')

/** The Info, open at first, stays as the viewer left it while the panel is drawn anew. */
let infoOpen = true

function drawPanel() {
  const { story, look, weapon, block, stage } = shown
  const controls = attackControls(block)
  // a hit stands among the states of a block that can die, or else before Reset
  const dies = block.states?.includes('dead'), hit = dies ? '' : hitButton(block)
  // a model's animations are its states too, set by the same buttons (owner, 2026-11-29)
  const states = [...new Set([...controls.states, ...controls.animations])]
  const buttons = [...states.map(name => ({ name, data: 'data-state' })), ...controls.acts.map(name => ({ name, data: 'data-act' })),
    ...dies && isCombatBody(block) ? [{ name: 'hit', data: 'data-hit' }] : []]
  const artFile = stage.artFile(block)?.replace(/^\//, '')
  panel.innerHTML = /* html */`
    <div class="catalog-heading">
      <h2>${story.name}</h2>
      <button data-zoom="${zoomStep}" aria-label="Približi">+</button><button data-zoom="${1 / zoomStep}" aria-label="Udalji">−</button><button data-reset-view aria-label="Vrati početni pogled">1:1</button>
    </div>
    ${artFile || stage.trianglesOf ? /* html */`<p class="catalog-file-row">
      ${artFile ? `<span class="catalog-file" data-path="${artFile}">${artFile.replace(/^assets\//, '').replace(/\/model\.\w+$/, '')}</span>` : ''}
      ${stage.trianglesOf ? `<span class="catalog-triangles" title="Trouglovi">${number(stage.trianglesOf(block), 0)}</span>` : ''}
    </p>` : ''}
    <div class="catalog-actions catalog-capture">
      <button data-picture title="Sačuvaj sliku prikaza (PNG)">SLIKAJ</button><button data-video aria-pressed="${isRecording()}" title="Snimi video prikaza (WebM); drugi klik ga čuva">SNIMI</button>
      ${story.weapons || story.lookOptions || story.tuning ? `<button data-copy-character title="Kopiraj podešavanje lika" aria-label="Kopiraj podešavanje lika">${copyIcon}</button>` : ''}
    </div>
    ${story.looks || optionsWith(story, weapon).length || stage.pictured
    ? lookButtons(story, look, weapon, stage.pictured, stage.ownLook, stage.lookName) : ''}
    ${story.weapons ? weaponList(story, weapon) : partsFold('Pozicioniranje', 'oruzje', gunParts(story))}
    ${story.accessories && shownFigure() ? accessoryButtons(story, shownFigure()) : ''}
    ${'way' in story ? sideButtons() : ''}
    ${block.states || states.length || controls.acts.length
    ? stateButtons(buttons, hit + resetButton)
    : hit + resetButton}
    ${controls.shots.length ? /* html */`
      <fieldset>
        <legend>Pucanje</legend>
        ${shotButtons(controls.shots)}
      </fieldset>` : ''}
    ${animationButtons(stage)}
    ${infoSection([...stage.heightOf ? [['Visina', heightText(stage.heightOf(block))]] : [],
    ...blockStats(block, shownFirearm(story, look, weapon)),
    ...uniformRows(story, look, story.lookOptions?.map(chosenOf))], infoOpen, blockIntro(story, block))}
    ${isCombatBody(block) ? healthBar(block) : ''}
  `
}

/** A block's height as it stands, with its model's own after it where its pose makes them differ (owner, 2026-12-03). */
function heightText({ real, nominal } = { real: 0, nominal: 0 }) {
  const metres = value => number(value, 2)
  return metres(real) === metres(nominal) ? `${metres(real)} m` : `${metres(real)} m (nom. ${metres(nominal)})`
}

/** The real values of the gun the shown look carries: the chosen weapon's, none bare hands, or its look's or story's. */
function shownFirearm(story, look, weapon) {
  const key = weapon?.firearm ?? (weapon?.value === 'unarmed' ? undefined
    : lookOwners(story, look).map(owner => owner.firearm ?? owner.weapon?.firearm).find(Boolean))
  return weaponStatistics[key]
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

// the current state and health are the block's own news, read each frame without redrawing the buttons under the pointer
const markBlock = () => {
  for (const button of panel.querySelectorAll('[data-state]'))
    button.setAttribute('aria-pressed', String(button.dataset.state === shown?.block.state))
  const health = panel.querySelector('[data-health]')
  if (health && shown) health.value = shown.block.health.current
  requestAnimationFrame(markBlock)
}

window.addEventListener('hashchange', show)
// a double click on the scene, not on a list or panel over it, zooms in as the + button
window.addEventListener('dblclick', event => {
  if (shown && event.target instanceof HTMLCanvasElement) shown.stage.zoomBy(zoomStep)
})
show()
markBlock()
