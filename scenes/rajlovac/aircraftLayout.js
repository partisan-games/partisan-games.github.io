import { restingPose } from '/core3d/actor/aircraft/restingPose.js'

// The map of the Geographic Institute of the JNA shows the planes on the western part of the field, inside the arc of
// fortified positions (scenes/rajlovac/README.md#rajlovac-1011-avgust-1943). Against raids from the air they stand dispersed, two
// or three together where the tractor left them, each turned its own way (`yaw`, radians); places approximate.
export const parkedAircraft = [
  { kind: 'do17', x: -70, z: -56, yaw: .4 },
  { kind: 'do17', x: -51, z: -45, yaw: -.3 },
  { kind: 'do17', x: -67, z: -27, yaw: .9 },
  { kind: 'do17', x: -27, z: -66, yaw: 1.4 },
  { kind: 'do17', x: -7, z: -57, yaw: 1.05 },
  { kind: 'do17', x: -66, z: -7, yaw: -.6 },
  { kind: 'do17', x: -45, z: 5, yaw: .2 },
  { kind: 'do17', x: -60, z: 17, yaw: -1.1 },
  { kind: 'do17', x: -19, z: -21, yaw: 2.6 },
  { kind: 'do17', x: -1, z: -5, yaw: 2.15 },
  { kind: 'do17', x: -40, z: 33, yaw: 3 },
  { kind: 'do17', x: -21, z: 42, yaw: -2.7 },
  { kind: 'ju87', x: -68, z: 49, yaw: .7 },
  { kind: 'ju87', x: -53, z: 60, yaw: -.5 },
  { kind: 'ju87', x: -36, z: 63, yaw: .1 },
  { kind: 'storch', x: 8, z: 60, yaw: -2 },
  { kind: 'storch', x: 22, z: -30, yaw: 1.7 },
]

/**
 * How a parked plane of `height` stands on its wheels, as a plane standing `still` does: its model's `origin`, as a share
 * of its height over the ground, and its nose up by `pitch`, on its tail wheel.
 */
export function parkedPose(mesh, height) {
  const { restHeight, restPitch } = restingPose(mesh)
  return { origin: restHeight / height, pitch: restPitch }
}
