/**
 * The keys of one of two players at one keyboard, read as the input of his vehicle's keys: the directions, `attack` on
 * his shoot key and `special` on his bomb key, from his `playerKeys` (`leftPlayerKeys` or `rightPlayerKeys`). It keeps
 * the `keyboard`, for keys that read a key by its code.
 */
export const sharedKeys = (keyboard, playerKeys) => ({
  keyboard,
  get left() {
    return keyboard.isDown(playerKeys.left)
  },
  get right() {
    return keyboard.isDown(playerKeys.right)
  },
  get up() {
    return keyboard.isDown(playerKeys.up)
  },
  get down() {
    return keyboard.isDown(playerKeys.down)
  },
  get attack() {
    return keyboard.isDown(playerKeys.shoot)
  },
  get special() {
    return keyboard.isDown(playerKeys.bomb)
  },
})
