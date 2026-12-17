import { zoomStep } from './scales.js'
import { attackControls } from './attackControls.js'
import { inStandardOrder } from './stateOrder.js'
import { isCombatBody } from './combatBody.js'
import { blockIntro, blockStats, number } from './blockStats.js'
import { lookOwners, uniformRows } from './uniformStats.js'
import { infoSection } from './infoSection.js'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import { copyIcon, tuningSection } from './tuningControls.js'
import { wornAccessory } from '/core3d/actor/characters/accessories.js'
import { isRecording } from './capture.js'

/** The shots of a block in the order of their buttons, the higher one above. */
const shotNames = ['up', 'straight', 'down', 'drop', 'behind']

/** The shares of real time the stage can play at, to watch a quick move slowly (owner, 2026-11-30). */
export const speeds = [1, .5, .25]

/** The lists of a story's looks offered with `weapon`, as one for bare hands only with them. */
export const optionsWith = (story, weapon) => (story.lookOptions ?? []).filter(option => !option.weapon || option.weapon === weapon?.value)

/** Whether `accessory` can be worn by `figure`: one that fits only some of a story's looks says so (`fits`). */
export const fits = (accessory, figure) => !accessory.fits || accessory.fits(figure)

/** The parts of a story's tuning that set how its gun sits in the hands, of none of its accessories. */
const gunParts = story => (story.tuning ?? []).filter(part => !part.accessory)

/** The speeds, the chosen one pressed, and whether the camera follows the block on `stage`. */
const animationButtons = (stage, speed) => /* html */`
  <fieldset>
    <legend>Animacija</legend>
    ${speeds.map(share => `<button data-speed="${share}" aria-pressed="${share === speed}">${share}×</button>`).join('')}
    <button data-follow aria-pressed="${Boolean(stage.followed)}">Prati kamerom</button>
  </fieldset>`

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

const hitButton = block => isCombatBody(block) ? '<button data-hit>hit</button>' : ''
/** A bar of the health a block has left. */
const healthBar = ({ health }) => /* html */`
  <label class="catalog-health">Zdravlje: ${number(health.maximum, 1)} <progress data-health max="${health.maximum}" value="${health.current}"></progress></label>`

/** The two sides a block can face, the one it faces, `way`, pressed. */
const sideButtons = way => /* html */`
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

/**
 * The panel of the shown story, `shown` (its story, look, weapon, block and stage), as the viewer has set it in
 * `view`: the side it faces (`way`), the play `speed`, whether the models are `untextured` or in their `otherLook`,
 * whether the Info is open (`infoOpen`) and which folds of tuning are (`openFolds`), the `figure` that wears the
 * accessories, the choice made in each list of looks (`chosenOf`), the values of each part of the tuning (`tuningOf`)
 * and the part chosen among some (`chosenPart`).
 */
export default function panelHtml(shown, view) {
  const { story, look, weapon, block, stage } = shown
  const { way, speed, untextured, otherLook, infoOpen, openFolds, figure, chosenOf, tuningOf, chosenPart } = view

  /** The fold `fold` of `parts` of the story's tuning under `label`, if it has any. */
  const partsFold = (label, fold, parts) => {
    if (!parts.length) return ''
    const chosen = chosenPart(story, parts)
    return tuningSection(label, fold, parts, chosen, tuningOf(story, chosen, weapon), part => part.title?.({ weapon }) ?? part.name,
      openFolds.has(fold))
  }

  /**
   * The looks of a block drawn in several ways, as the markings of a plane, the one shown pressed; pressed again, it
   * takes the pictures off the model. A model of one look on a stage that can do that (`pictured`) has a button for it
   * alone, named as the model names its pictures (`lookName`) or `Tekstura`, one of pixel art or of its original
   * (`ownLook`) one for each. Under them a list for each choice its every look has, as a soldier's unit and face,
   * closed showing what it asks (its `name`), open its choices, each with a round mark, full of the one chosen, so that
   * they stand in one line.
   */
  const lookButtons = () => /* html */`
  <fieldset>
    <legend>${story.artViews ? 'Pogled' : 'Varijacije'}</legend>
    ${!story.looks && stage.pictured && !stage.ownLook ? `<button data-texture aria-pressed="${!untextured}">${stage.lookName ?? 'Tekstura'}</button>` : ''}
    ${!story.looks && stage.ownLook ? [['pixelArt', 'Pixel art'], ['original', 'Osnovna']]
    .map(([id, name]) => `<button data-art="${id}" aria-pressed="${(id === stage.ownLook) !== otherLook && !untextured}">${name}</button>`)
    .join('') : ''}
    ${(story.looks ?? []).map((each, index) => `<button data-look="${index}" aria-pressed="${each === look && !untextured}">${each.name}</button>`).join('')}
    ${optionsWith(story, weapon).map(option => `<select class="catalog-option" data-look-option="${option.id}" aria-label="${option.name}">
        <option value="" selected disabled hidden>${option.name}</option>
        ${option.choices.map(choice => `<option value="${choice.id}">${choice === chosenOf(option) ? '●' : '○'} ${choice.name}</option>`).join('')}
      </select>`).join('')}
  </fieldset>`

  /**
   * The accessories a block can wear: a list to put on any it does not wear, and a pressed button for each it wears,
   * which takes it off (owner, 2026-12-06); under them, where those it wears sit.
   */
  const accessoryButtons = () => {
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
  const weaponList = () => {
    const bareFirst = story.weapons.map((each, index) => ({ weapon: each, index }))
      .sort((a, b) => Number(b.weapon.value === 'unarmed') - Number(a.weapon.value === 'unarmed'))
    return /* html */`
  <fieldset>
    <legend>Oružje</legend>
    <select class="catalog-option" data-weapon aria-label="Oružje">
      ${bareFirst.map(({ weapon: each, index }) => `<option value="${index}"${each === weapon ? ' selected' : ''}>${each.name}</option>`).join('')}
    </select>
    ${weapon?.value === 'unarmed' ? '' : partsFold('Pozicioniranje', 'oruzje', gunParts(story))}
  </fieldset>`
  }

  const controls = attackControls(block)
  // a hit stands among the states of a block that can die, or else before Reset
  const dies = block.states?.includes('dead'), hit = dies ? '' : hitButton(block)
  // a model's animations are its states too, set by the same buttons (owner, 2026-11-29)
  const states = [...new Set([...controls.states, ...controls.animations])]
  const buttons = [...states.map(name => ({ name, data: 'data-state' })), ...controls.acts.map(name => ({ name, data: 'data-act' })),
    ...dies && isCombatBody(block) ? [{ name: 'hit', data: 'data-hit' }] : []]
  const artFile = stage.artFile(block)?.replace(/^\//, '')
  return /* html */`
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
    ${story.looks || optionsWith(story, weapon).length || stage.pictured ? lookButtons() : ''}
    ${story.weapons ? weaponList() : partsFold('Pozicioniranje', 'oruzje', gunParts(story))}
    ${story.accessories && figure ? accessoryButtons() : ''}
    ${'way' in story ? sideButtons(way) : ''}
    ${block.states || states.length || controls.acts.length
    ? stateButtons(buttons, hit + resetButton)
    : hit + resetButton}
    ${controls.shots.length ? /* html */`
      <fieldset>
        <legend>Pucanje</legend>
        ${shotButtons(controls.shots)}
      </fieldset>` : ''}
    ${animationButtons(stage, speed)}
    ${infoSection([...stage.heightOf ? [['Visina', heightText(stage.heightOf(block))]] : [],
    ...blockStats(block, shownFirearm(story, look, weapon)),
    ...uniformRows(story, look, story.lookOptions?.map(chosenOf))], infoOpen, blockIntro(story, block))}
    ${isCombatBody(block) ? healthBar(block) : ''}
  `
}
