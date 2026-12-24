import { keys, attackLabels, leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'
import { currentStyleClasses, onStyleChange } from './styles.js'
import { hasBlockingUi } from '/core/io/inputContext.js'
import { uiTexts } from '/ui/texts.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { isTouchScreen } from '/config.js'

const { controls: action } = uiTexts

export const baseControls = {
  [keys.left.label]: action.left,
  [keys.right.label]: action.right,
  [keys.up.label]: action.forward,
  [keys.down.label]: action.backward,
}

/** A body that aims walks on WASD and turns and raises its aim on the arrows. */
const walkControls = {
  [keys.forward.label]: action.forward,
  [keys.back.label]: action.backward,
  [keys.strafeLeft.label]: action.strafeLeft,
  [keys.strafeRight.label]: action.strafeRight,
  [keys.turnLeft.label]: action.left,
  [keys.turnRight.label]: action.right,
  [keys.lookUp.label]: action.up,
  [keys.lookDown.label]: action.down,
}

/** A body seen from behind turns on A and D too, as `leadCharacter` leads it. */
export const avatarControls = {
  ...walkControls,
  [keys.strafeLeft.label]: action.left,
  [keys.strafeRight.label]: action.right,
  [keys.run.label]: action.run,
  [keys.jump.label]: action.jump,
}

export const fpsControls = {
  ...walkControls,
  [keys.run.label]: action.run,
  [`${attackLabels.Space} or ${attackLabels.pointer}`]: action.attack,
  [keys.jump.label]: action.jump,
}

/** A tank drives on WASD and turns its turret on the left and right arrows. */
export const tankControls = {
  [keys.forward.label]: action.forward,
  [keys.back.label]: action.backward,
  [keys.strafeLeft.label]: action.left,
  [keys.strafeRight.label]: action.right,
  [`${keys.turnLeft.label} ${keys.turnRight.label}`]: action.turret,
}

export const thirdPersonControls = {
  ...avatarControls,
  [attackLabels.Space]: action.attack,
}

/** What the keys of one of the players who share a keyboard do; `actions` are the ones his game has. */
export const playerControls = (playerKeys, actions = ['left', 'right', 'up', 'down', 'shoot']) =>
  Object.fromEntries(actions.map(name => [playerKeys[name].label, action[name]]))

/** A plane flown from the side: the movement keys fly it, its attack key fires its `gun` and its bomb key drops a bomb. */
const sidePlaneControls = gun => ({ ...baseControls, [attackLabels[inputLayouts.potez.attackKey]]: gun,
  [inputLayouts.potez.bombKey]: action.bomb })
/** The Potez fires its machine gun. */
export const potezControls = sidePlaneControls(action.machineGun)
/** The Spitfire's keys: it fires its cannons, not a machine gun. */
export const spitfireControls = sidePlaneControls(action.shoot)

/** What the keys of one of two players at one keyboard do in a plane that also bombs. */
export const planePlayerControls = playerKeys => playerControls(playerKeys, ['left', 'right', 'up', 'down', 'shoot', 'bomb'])

export const tankLeftControls = playerControls(leftPlayerKeys)
export const tankRightControls = playerControls(rightPlayerKeys)

export default class Controls {
  constructor({
    controlKeys = baseControls,
    positionClass = 'bottom-left',
    canToggle = () => !hasBlockingUi(),
  } = {}) {
    this.controlsOpen = false
    this.canToggle = canToggle
    this.init({ controlKeys, positionClass })
  }

  init({ controlKeys, positionClass }) {
    this.div = document.createElement('div')
    this.div.className = positionClass
    this.div.classList.toggle('beside-window', isTouchScreen)

    const button = document.createElement('button')
    const content = document.createElement('div')
    const restyle = () => {
      const classes = currentStyleClasses()
      button.className = classes.controlButton
      content.className = classes.container
    }
    restyle()
    this.stopRestyling = onStyleChange(restyle)
    content.innerHTML = Object.keys(controlKeys)
      .filter(key => controlKeys[key])
      .map(key => `${key} - ${controlKeys[key]}<br>`)
      .join('')

    const open = () => {
      content.style.display = 'block'
      button.innerHTML = 'CONTROLS &#9654;'
    }

    const close = () => {
      content.style.display = 'none'
      button.innerHTML = 'CONTROLS &#9660;'
    }

    if (this.controlsOpen) open()
    else close()

    button.addEventListener('click', e => {
      e.stopPropagation()
      if (!this.canToggle()) return
      if (content.style.display === 'none') open()
      else close()
      // a mouse click gives the game its keys back; from the keyboard the focus stays, to go on with the keyboard
      if (e.detail) button.blur()
    })

    this.div.appendChild(button)
    this.div.appendChild(content)
    document.body.appendChild(this.div)
  }

  end() {
    this.stopRestyling()
    this.div.remove()
  }
}
