/**
 * The people the player asks in turn, each sending him on to the next: the sentry to the people's committee, the
 * committee with leaflets to the teacher, the teacher to the courier, the courier with a report to the Supreme Staff,
 * where Tito tells him where the Council meets (owner).
 */
export const errandOrder = ['guard', 'committee', 'teacher', 'courier', 'tito']

/** How near, in metres, the player comes before one speaks to him, and how far he walks off before another may. */
export const talkDistance = 2.5
const leaveDistance = talkDistance * 1.5

/** How many errands the player has done, and the one he last came up to. */
export default class Errands {
  done = 0
  speaker = null

  /**
   * What `who` says when the player comes up to him: his own line once his turn has come, which sends the player on,
   * and again whenever the player comes back; before it, that he is busy.
   */
  meet(who) {
    const turn = errandOrder.indexOf(who)
    if (turn === this.done) this.done++
    return turn >= 0 && turn < this.done ? who : 'busy'
  }

  /** Whether Tito has told the player where the Council meets. */
  get hallOpen() {
    return this.done === errandOrder.length
  }

  /**
   * The one of `people` the player at `x`, `z` has just come up to, met once until he walks away, or null. The hall's
   * door is one of them while it is closed.
   */
  arrive(people, { x, z }) {
    const distance = ({ body }) => Math.hypot(body.x - x, body.z - z)
    if (this.speaker && distance(this.speaker) < leaveDistance) return null
    this.speaker = people.find(person => distance(person) < talkDistance) ?? null
    return this.speaker
  }
}
