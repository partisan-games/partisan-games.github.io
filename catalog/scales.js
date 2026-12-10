/**
 * Story projections use the scale of their group of games, in pixels per metre. The catalogue uses a common
 * preview scale for 2D soldiers across all views, and frames 3D blocks by one box in metres, so that a smaller one
 * shows smaller. Soldiers are framed by the body, the tallest with his cap. Every machine on the ground, a road
 * vehicle, railway car or gun, shares one box so that all keep their sizes to each other (owner): the Panther's length
 * with its gun, the Tiger's width and the Sherman M4A4's aerial; a longer one, a train, opens past it. Planes share
 * another, of a 12 m wingspan, as in the machines' box they opened too near (owner); a bomber opens past it. See
 * docs/ART.md#razmera.
 */
const sideAndTop = 40
/** How much nearer a step of zoom brings the view; a story opens one step nearer than it fits (owner, 2026-12-05). */
export const zoomStep = 1.25
/** A 3D story opens two steps nearer than its sort's frame fits: better the largest past the frame, zoomed out by hand, than all small (owner). */
export const openingZoom3D = zoomStep ** 2
export default {
  side: sideAndTop, top: sideAndTop, front: 100, soldierPreview: 100,
  frames3D: {
    soldier: { height: 2, width: 1, length: 1, body: true },
    machine: { height: 4.1, width: 3.7, length: 9 },
    plane: { height: 4.2, width: 12, length: 12 },
  },
}
