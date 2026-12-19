/** The loading sign in the middle of the screen, shown while a game loads; plain DOM, so no game needs three.js for it. */
export default class Spinner {
  constructor() {
    this.element = document.createElement('div')
    this.element.className = 'spinner page-spinner'
    this.element.setAttribute('role', 'progressbar')
    this.element.setAttribute('aria-label', 'Loading')
    document.body.appendChild(this.element)
    this.hide()
  }

  show() {
    this.element.style.display = 'block'
  }

  hide() {
    this.element.style.display = 'none'
  }

  get loading() {
    return this.element.style.display !== 'none'
  }
}
