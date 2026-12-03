/**
 * Story projections use the scale of their group of games, in pixels per metre. The catalogue uses a common
 * preview scale for 2D soldiers across all views, and frames every 3D soldier by one height, in metres, room for the
 * tallest and his cap, so that a shorter one shows shorter. See docs/ART.md#razmera.
 */
const sideAndTop = 40
export default { side: sideAndTop, top: sideAndTop, front: 100, soldierPreview: 100, soldierFrame3D: 2 }
