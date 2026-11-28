/** The loading picture in the middle of the page, shown while a game loads; plain DOM, so no game needs three.js for it. */
export default class Spinner {
  constructor() {
    this.img = document.createElement('img')
    this.img.src = '/assets/images/ui/loader.gif'
    this.img.classList.add('central-screen')
    document.body.appendChild(this.img)
    this.hide()
  }

  show() {
    this.img.style.display = 'block'
  }

  hide() {
    this.img.style.display = 'none'
  }

  get loading() {
    return this.img.style.display !== 'none'
  }
}
