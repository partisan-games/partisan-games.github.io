/** Temporary art inspection of one live frame; the game itself is unchanged. */
export default async function preview(scene) {
  const old = scene.background.image.src
  scene.background.image.src = new URL('/assets/images/background/neretva-proba/nemci.webp', old).href
  await scene.background.image.decode()
  const dressing = scene.battlefield.render.bind(scene.battlefield)
  scene.battlefield.render = (ctx, ...args) => {
    ctx.save()
    ctx.filter = 'grayscale(100%)'
    dressing(ctx, ...args)
    ctx.restore()
  }
  for (const post of scene.sveSvabe) {
    const draw = post.cover.render.bind(post.cover)
    post.cover.render = ctx => {
      ctx.save()
      ctx.filter = 'grayscale(100%)'
      draw(ctx)
      ctx.restore()
    }
  }
  return { background: scene.background.image.src, posts: scene.sveSvabe.length }
}
