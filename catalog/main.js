import { addressOf, createCatalog, dimensionOf, findStory, soldierPreviewScale } from './catalog.js'
import Stage2D from './Stage2D.js'
import { attackControls } from './attackControls.js'
import standardControls from './standardControls.js'
import { blockStats, number } from './blockStats.js'
import { lookOwners, uniformRows } from './uniformStats.js'
import { infoSection } from './infoSection.js'
import { weaponStatistics } from '/core/gameplay/weaponStatistics.js'
import keepStocked from './keepStocked.js'
import kinds from './stories/index.js'

const list = document.getElementById('catalog-list')
const panel = document.getElementById('catalog-panel')

/** The shots of a block in the order of their buttons, the higher one above. */
const shotNames = ['up', 'straight', 'down', 'drop', 'behind']

const catalog = createCatalog(list, kinds)
const find = address => findStory(kinds, address)

/** The story on the stage, once its block is made. */
let shown
/** The way a story that can face either side shows its block: 1 right, -1 left; each story starts from its own. */
let way = 1

/** How many times a story has been asked for, so a slow one that a newer one overtook ends unseen. */
let asked = 0

/** The shares of real time the stage can play at, to watch a quick move slowly (owner, 2026-11-30), and the chosen one. */
const speeds = [1, .5, .25]
let speed = 1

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

/** Makes the story in the address anew; another story than the one shown starts facing its own way. */
async function show({ restart = false } = {}) {
  const turn = ++asked
  const previous = shown
  const { kind, story, look, weapon } = find(location.hash.slice(1))
  const address = addressOf(kind, story, look, weapon)
  if (location.hash.slice(1) !== address) history.replaceState(null, '', '#' + address)
  // a look of another block is another actor, made anew
  const sameBlock = (previous?.look?.block ?? story.block) === (look?.block ?? story.block)
  if (!restart && previous?.story === story && previous.look !== look && previous.weapon === weapon && sameBlock && previous.stage.setLook) {
    previous.stage.setLook(look?.value)
    previous.look = look
    drawPanel()
    return
  }
  shown = null
  // the same story made anew, for another look or weapon, keeps the view it had, so the actor does not jump
  const view = !restart && previous?.story === story ? previous.stage.view : null
  previous?.stage.end()
  if (story !== previous?.story) way = story.way ?? 1
  catalog.select(kind, story)
  panel.replaceChildren()
  const Stage = story.stage ?? Stage2D
  document.body.dataset.stage = story.unavailable ? 'unavailable' : dimensionOf(story)
  if (story.unavailable) {
    const title = document.createElement('h2'), message = document.createElement('p')
    title.textContent = story.name
    message.textContent = story.unavailable
    message.dataset.unavailable = ''
    panel.append(title, message)
    return
  }
  const stage = new Stage({ pxPerMeter: story.pxPerMeter, previewPixelsPerMeter: soldierPreviewScale(kind, story) })
  // a 3D block waits for its models
  await stage.init()
  const block = await story.create(stage, way, look?.value, weapon?.value)
  if (stage instanceof Stage2D) await stage.imagesLoaded()
  if (turn !== asked) return stage.end()
  // a block with none of its game's controls gets the standard ones
  const barrel = stage.controllers.length ? null : standardControls(stage, block)
  stage.controllers.push(keepStocked(block))
  stage.frame?.(block)
  if (view) stage.view = view
  stage.follow(block)
  slowable(stage)
  stage.start()
  shown = { kind, story, look, weapon, stage, block, barrel }
  drawPanel()
}

/**
 * One button for each of `names`, under its standard English name (owner, 2026-11-29), which set the block to that
 * state, with the buttons `before` a name in front of it, and any `more` buttons after them.
 */
const stateButtons = (legend, names, more = '', before = {}) => /* html */`
  <fieldset>
    <legend>${legend}</legend>
    <div class="catalog-actions">
      ${names.map(name => `${before[name] ?? ''}<button data-state="${name}">${name}</button>`).join('')}
      ${more}
    </div>
  </fieldset>`

/** Makes the story anew; most often wanted after a block has died. */
const resetButton = '<button data-again>Reset</button>'

/** A tenth of its health off a block that can be hit, to show it damaged after a few. */
const hitShare = .1
const canBeHit = block => Boolean(block.health?.maximum && block.takeHit)
const hitButton = block => canBeHit(block) ? '<button data-hit>hit</button>' : ''
/** A bar of the health a block has left. */
const healthBar = ({ health }) => /* html */`
  <label class="catalog-health">Zdravlje: ${number(health.maximum, 1)} <progress data-health max="${health.maximum}" value="${health.current}"></progress></label>`

/** One button for each of a character's actions, which it does once; they stand among its states (owner, 2026-11-29). */
const actButtons = names => names.map(name => `<button data-act="${name}">${name}</button>`).join('')

/** The looks of a block drawn in several ways, as the markings of a plane, the one shown pressed; each has an address. */
const lookButtons = (kind, story, current, weapon) => /* html */`
  <fieldset>
    <legend>${story.lookLabel ?? 'Izgled'}</legend>
    ${story.looks.map(look => `<button data-look="${addressOf(kind, story, look, weapon)}" aria-pressed="${look === current}">${look.name}</button>`).join('')}
  </fieldset>`

/** The weapons a block can hold whatever it wears, the one held pressed; each has an address. */
const weaponButtons = (kind, story, look, current) => /* html */`
  <fieldset>
    <legend>${story.weaponLabel ?? 'Oružje'}</legend>
    ${story.weapons.map(weapon => `<button data-look="${addressOf(kind, story, look, weapon)}" aria-pressed="${weapon === current}">${weapon.name}</button>`).join('')}
  </fieldset>`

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

/** The Info stays as the viewer left it while the panel is drawn anew. */
let infoOpen = false

function drawPanel() {
  const { kind, story, look, weapon, block, stage } = shown
  const controls = attackControls(block)
  // a hit stands before death, or before Reset in a block that cannot die
  const hit = hitButton(block), dies = block.states?.includes('dead')
  // a model's animations are its states too, set by the same buttons (owner, 2026-11-29)
  const states = [...new Set([...controls.states, ...controls.animations])]
  const artFile = stage.artFile(block)?.replace(/^\//, '')
  panel.innerHTML = /* html */`
    <div class="catalog-heading">
      <h2>${story.name}</h2>
      <button data-zoom="1.25" aria-label="Približi">+</button><button data-zoom="0.8" aria-label="Udalji">−</button><button data-reset-view aria-label="Vrati početni pogled">1:1</button>
    </div>
    ${artFile ? `<p class="catalog-file">${artFile}</p>` : ''}
    ${story.looks ? lookButtons(kind, story, look, weapon) : ''}
    ${story.weapons ? weaponButtons(kind, story, look, weapon) : ''}
    ${'way' in story ? sideButtons() : ''}
    ${block.states || states.length || controls.acts.length
    ? stateButtons('Stanja i radnje', states, actButtons(controls.acts) + (dies ? '' : hit) + resetButton, { dead: hit })
    : hit + resetButton}
    ${controls.shots.length ? /* html */`
      <fieldset>
        <legend>Pucanje</legend>
        ${shotButtons(controls.shots)}
      </fieldset>` : ''}
    ${animationButtons(stage)}
    ${canBeHit(block) ? healthBar(block) : ''}
    ${infoSection([...blockStats(block, shownFirearm(story, look, weapon)), ...uniformRows(story, look)], infoOpen)}
  `
}

/** The real values of the gun the shown look carries: the chosen weapon's, none bare hands, or its look's or story's. */
function shownFirearm(story, look, weapon) {
  const key = weapon ? weapon.firearm
    : lookOwners(story, look).map(owner => owner.firearm ?? owner.weapon?.firearm).find(Boolean)
  return weaponStatistics[key]
}

/** Aims `block` at the point of its `shot`, ahead of it the way it faces. */
function aim(block, shot) {
  const { x, y, z = 0 } = block.shots[shot]
  block.aimAt({ x: block.x + block.forward * x, y: block.y + y, z: (block.z ?? 0) + z })
}

/** Copies the path in `line` and says so for a moment beside it; the note leaves when its fading ends. */
async function copyPath(line) {
  line.querySelector('.catalog-copied')?.remove()
  await navigator.clipboard.writeText(line.textContent)
  const note = document.createElement('span')
  note.className = 'catalog-copied'
  note.textContent = 'Kopirano'
  note.addEventListener('animationend', () => note.remove())
  line.append(note)
}

// toggle does not bubble
panel.addEventListener('toggle', event => {
  if (event.target.matches('.catalog-info')) infoOpen = event.target.open
}, true)

panel.addEventListener('click', event => {
  const file = event.target.closest('.catalog-file')
  if (file) return copyPath(file)
  const button = event.target.closest('button')
  if (!button || !shown) return
  if ('again' in button.dataset) {
    way = shown.story.way ?? 1
    return show({ restart: true })
  }
  const { block, stage } = shown
  if ('hit' in button.dataset) return block.takeHit(block.health.maximum * hitShare)
  // another look is the story at its own address
  if ('look' in button.dataset) {
    location.hash = button.dataset.look
    return
  }
  // a block made facing the other side is the story anew
  if ('way' in button.dataset) {
    way = Number(button.dataset.way)
    return show()
  }
  if ('zoom' in button.dataset) return stage.zoomBy(Number(button.dataset.zoom))
  if ('resetView' in button.dataset) return stage.resetView(block)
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

// the current state and health are the block's own news, read each frame without redrawing the buttons under the pointer
const markBlock = () => {
  for (const button of panel.querySelectorAll('[data-state]'))
    button.setAttribute('aria-pressed', String(button.dataset.state === shown?.block.state))
  const health = panel.querySelector('[data-health]')
  if (health && shown) health.value = shown.block.health.current
  requestAnimationFrame(markBlock)
}

window.addEventListener('hashchange', show)
show()
markBlock()
