import { hits, blastDamage } from './durability.js'

/**
 * The living ones of `bodies` a burst of `weapon`, a key of `hits`, at `point` strikes, each with its damage, as radial
 * damage in Unreal. A burst reaches `radius` metres, the weapon's own unless the game gives its own, measured across
 * the ground (`plane` 'xz') or in the side view ('xy'), to a body's middle or, with `reach` 'edge', to its near edge,
 * half its larger side in that plane closer. A hard burst deals its whole damage within its radius and none beyond; one that `falls` off
 * deals it whole within the radius and less farther off, with the square of the distance (`blastDamage`), out to `far`.
 */
export default function blast(point, bodies, weapon, { radius = hits[weapon].radius, damage = hits[weapon].damage,
  reach = 'middle', plane = 'xz', falls = false, far = Infinity } = {}) {
  const across = plane === 'xz' ? 'z' : 'y'
  return bodies.filter(body => body.alive).flatMap(body => {
    const edge = reach === 'edge' ? Math.max(body.size.length, body.size[plane === 'xz' ? 'width' : 'height'] ?? 0) / 2 : 0
    const distance = Math.max(0, Math.hypot(body.x - point.x, (body[across] ?? 0) - (point[across] ?? 0)) - edge)
    if (falls ? distance >= far : distance > radius) return []
    return [{ body, damage: falls ? blastDamage(damage, distance, radius) : damage }]
  })
}
