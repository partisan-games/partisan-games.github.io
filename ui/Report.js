import Sound from '/core/io/audio/SoundSource.js'

const css = /* css */`
  @font-face {
    font-family: "1942 Report";
    src: url("/assets/fonts/1942.ttf");
    font-display: swap;
  }

  .report {
    background-color: #cccccc;
    background-image: url(/assets/images/ui/document.jpg);
    background-size: cover;
    /* as wide as its window, which the rest of the start screen sizes: its own text never widens it */
    width: 100%;
    contain: inline-size;
    min-height: 260px;

    & p {
      color: #333;
      font-family: '1942 Report', Courier, monospace;
      font-size: initial;
      font-weight: bold;
      line-height: 1.2;
      margin: 0;
      padding: 140px 12% 8px;
      text-shadow: none;
    }

    & .report-word {
      display: inline-block;
      white-space: nowrap;
    }
  }

  /* on a phone lying sideways the report gives way and scrolls, so the button under it stays on the screen */
  @media (max-height: 500px) {
    .report {
      min-height: 0;
      flex: 1 1 auto;
      overflow-y: auto;
    }
  }
`

// one stylesheet for the whole page, shared by every start screen report
const style = document.createElement('style')
style.textContent = css

function createHtml(container) {
  const div = document.createElement('div')
  div.className = 'report'

  container.prepend(div)

  const p = document.createElement('p')
  div.appendChild(p)
  return p
}

export default class Report {
  constructor({ text = 'Destroy all enemy aircraft.', containerId, container = document.getElementById(containerId) } = {}) {
    if (!container) throw new Error('Report requires its start-screen container')
    this.i = 0
    this.intervalId
    this.text = text
    this.containerId = containerId
    this.p = createHtml(container)
    this.characters = []

    for (const segment of text.match(/\s+|\S+/g) || []) {
      if (/^\s+$/.test(segment)) {
        for (const character of segment) {
          this.p.append(character === '\n' ? document.createElement('br') : document.createTextNode(character))
          this.characters.push(null)
        }
        continue
      }

      const word = document.createElement('span')
      word.className = 'report-word'
      for (const character of segment) {
        const letter = document.createElement('span')
        letter.textContent = character
        letter.style.visibility = 'hidden'
        word.appendChild(letter)
        this.characters.push(letter)
      }
      this.p.appendChild(word)
    }

    if (!style.isConnected) document.head.appendChild(style)

    this.audio = new Sound('typing.mp3', { stream: true, profile: 'ui', beforeStart: true, autoplay: true })
    this.sounds = [this.audio]
    this.init()
  }

  init() {
    if (this.intervalId) return
    this.intervalId = setInterval(this.typeNext, 80)
    // The scene attaches the optional typing track; no media is created outside its audio session.
  }

  typeNext = () => {
    const letter = this.characters[this.i++]
    if (letter) letter.style.visibility = 'visible'
    // a report shorter than its text, as on a phone, follows the typing
    const report = this.p.parentNode
    report.scrollTop = report.scrollHeight
    if (this.i >= this.characters.length) this.stop()
  }

  stop() {
    this.audio.stop()
    clearInterval(this.intervalId)
  }
}
