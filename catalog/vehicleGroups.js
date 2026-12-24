import categories from '/data/vehicleCategories.json' with { type: 'json' }

/** The place in the catalogue of vehicle category `id`: its encyclopedia page, then its own section ([categories](../data/vehicleCategories.json)). */
export const vehicleGroup = id => [categories[id].page, categories[id].title]

/** The encyclopedia pages of the vehicle categories, the catalogue's sections of vehicles, in their order. */
export const vehiclePages = [...new Set(Object.values(categories).map(({ page }) => page))]

/** The pages and sections of the vehicle categories, in their order. */
export const vehicleGroups = [...new Set(Object.values(categories).flatMap(({ page, title }) => [page, title]))]
