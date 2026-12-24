const flightStart = 340
export const wind = 1.5
export const reliefAt = 3 * 60

// Each pass gives its drop centre before the wind and can specify the load of the lead, left and right aircraft.
export const waves = [
  { start: 0, height: 83, zone: 132, fireLimit: 3, rise: .07, burst: 1.35, passes: [
    { at: 0, x: 53, z: -10, side: -1, load: [4, 5, 5] },
    { at: 12, x: 39, z: 22, side: 1, load: [5, 4, 4] },
    { at: 25, x: 65, z: -26, side: -1, load: [4, 5, 5] },
    { at: 41, x: 47, z: 16, side: 1, load: [5, 4, 4] },
  ] },
  { start: 80, height: 68, zone: 68, fireLimit: 4, rise: .105, burst: 1.5, passes: [
    { at: 0, x: -37, z: -24, side: -1 },
    { at: 8, x: -33, z: 25, side: 1 },
    { at: 24, x: -34, z: -28, side: -1 },
    { at: 38, x: -35, z: 28, side: 1 },
  ] },
  { start: 153, height: 65, zone: 76, fireLimit: 5, rise: .13, burst: 1.65, passes: [
    { at: 0, x: 48, z: -9, side: -1 },
    { at: 8, x: -35, z: 22, side: 1 },
    { at: 22, x: 52, z: 24, side: 1 },
    { at: 34, x: -41, z: -22, side: -1 },
    { at: 49, x: 47, z: -26, side: -1 },
    { at: 60, x: -34, z: 26, side: 1 },
  ] },
]

export function formationFor(wave, { x, z, side, load = [3, 3, 3] }) {
  return [{ across: 0, back: 0 }, { across: -22, back: 21 }, { across: 22, back: 21 }].map(({ across, back }, index) => {
    const start = flightStart + back
    return {
      x: x + across, y: wave.height, z: z + side * start, yaw: side * Math.PI / 2, jumpers: load[index],
      drop: { from: start - wave.zone / 2, to: start + wave.zone / 2 },
    }
  })
}
