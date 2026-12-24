import { resetGameplayInput } from '/core/io/inputContext.js'
import { currentStyleClasses } from '/ui/styles.js'

/** A comrade's words stay until the player acknowledges them; the native dialog also keeps game input out. */
export default class Dialogue {
  constructor({ title, confirm }) {
    this.element = document.createElement('dialog')
    this.element.className = 'bihac-dialogue'
    const heading = Object.assign(document.createElement('h3'), { id: 'bihac-speaker', textContent: title })
    this.words = document.createElement('p')
    this.button = Object.assign(document.createElement('button'), { type: 'button', textContent: confirm })
    this.element.setAttribute('aria-labelledby', heading.id)
    this.words.id = 'bihac-words'
    this.element.setAttribute('aria-describedby', this.words.id)
    this.element.append(heading, this.words, this.button)
    this.element.addEventListener('cancel', event => event.preventDefault())
    this.button.addEventListener('click', () => this.element.close())
    this.element.addEventListener('close', resetGameplayInput)
    document.body.append(this.element)
  }

  get open() {
    return this.element.open
  }

  show(words) {
    if (this.open) return
    const { container, button } = currentStyleClasses()
    this.element.className = `bihac-dialogue ${container}`
    this.button.className = button
    this.words.textContent = words
    resetGameplayInput()
    this.element.showModal()
    this.button.focus({ preventScroll: true })
  }

  end() {
    if (this.open) this.element.close()
    this.element.remove()
  }
}
