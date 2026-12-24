import GameObject2D from '/core/actor/sprites/GameObject2D.js'

export default class Mina extends GameObject2D {
  constructor(params) {
    super('game-ready/predmeti/krupanj-mine.webp', { scale: .75, flammable: true, ...params })
  }
}
