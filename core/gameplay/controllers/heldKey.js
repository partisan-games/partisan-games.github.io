/**
 * Whether the player holds `name`, a direction or `shoot`, on the `keyboard` by its key in `keys` or on the touch
 * `screen`, if any, whose joystick gives the directions and whose fire button (`attack`) shoots.
 */
export const heldKey = ({ keyboard, keys, screen }, name) =>
  keyboard.isDown(keys[name]) || Boolean(screen?.[name === 'shoot' ? 'attack' : name])
