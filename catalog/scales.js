/**
 * Story projections use the scale of their group of games, in pixels per metre. The catalogue uses a common
 * preview scale for 2D soldiers across all views, and frames the 3D blocks of a sort by one box in metres, room for
 * the largest of them as the game shows it, so that a smaller one shows smaller. A soldier is framed by his body, the
 * tallest with his cap; a vehicle by the Panther's length with its gun, the Tiger's width and the Sherman M4A4's aerial;
 * a railway car by the BR 52 locomotive with its tender; a gun by the Flak 88 on its cross mount; a plane, whichever way its nose points, by the widest wings of its sort,
 * the Bf 110's among fighters and the Ju 52's among bombers. See docs/ART.md#razmera.
 */
const sideAndTop = 40
/** How much nearer a step of zoom brings the view; a story opens one step nearer than it fits (owner, 2026-12-05). */
export const zoomStep = 1.25
export default {
  side: sideAndTop, top: sideAndTop, front: 100, soldierPreview: 100,
  frames3D: {
    soldier: { height: 2, width: 1, length: 1, body: true },
    vehicle: { height: 4.1, width: 3.7, length: 9 },
    train: { height: 4.6, width: 3.2, length: 24.1 },
    artillery: { height: 2.5, width: 5.3, length: 7.3 },
    fighter: { height: 4.2, width: 16.3, length: 16.3 },
    bomber: { height: 5.8, width: 29.3, length: 29.3 },
  },
}
