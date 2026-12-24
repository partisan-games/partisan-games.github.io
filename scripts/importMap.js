/** The import map of an HTML page, `{ specifier: path }`, or null when it has none. */
export function importMapOf(html) {
  const script = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)
  return script && JSON.parse(script[1]).imports
}

/**
 * The path `specifier` maps to through `map`, as a browser resolves it: its own key, or else the longest key ending in
 * `/` that it starts with; null when no key maps it.
 */
export function mapped(specifier, map) {
  if (map[specifier]) return map[specifier]
  const prefix = Object.keys(map).filter(key => key.endsWith('/') && specifier.startsWith(key))
    .sort((a, b) => b.length - a.length)[0]
  return prefix ? map[prefix] + specifier.slice(prefix.length) : null
}

/** How `map` differs from `expected`: each specifier it lacks, adds or maps to another path. */
export function importMapDifferences(expected, map) {
  return [...new Set([...Object.keys(expected), ...Object.keys(map)])].flatMap(key => {
    if (!(key in map)) return [`lacks "${key}"`]
    if (!(key in expected)) return [`adds "${key}"`]
    return map[key] === expected[key] ? [] : [`maps "${key}" to ${map[key]}, not ${expected[key]}`]
  })
}
