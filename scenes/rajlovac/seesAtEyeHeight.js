export default function seesAtEyeHeight(world, from, to) {
  const eye = body => ({
    x: body.x,
    y: body.feet + body.size.height * body.strikeHeight,
    z: body.z,
  })
  return world.sees(eye(from), eye(to))
}
