/** The usual copy icon, two sheets one over the other, in the button's colour. */
export const copyIcon = /* html */`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/>
  <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>`

/** The usual reset icon, an arrow turning back round, in the button's colour. */
const resetIcon = /* html */`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`

/**
 * The controls of `parts` of a story's tuning, parts of its block that can be tried in the catalogue as it is shown,
 * under `label`: a list chooses the part, each named by `nameOf`, if there are more; the controls of the `chosen` one
 * follow, set to `values`, the fold saying which part they set by `data-part`. A choice is a row of buttons, the chosen
 * one pressed, a number a slider with − and + by its name and its `axis`, if it has one, which move it by one step, and
 * a double click on it sets it back to the middle, where it starts; each says what it sets by `data-tune`, or moves by
 * `data-nudge`. A button with the reset icon sets every slider back to where it starts, and one with the copy icon, at
 * the other end, copies them. The fold, `fold` by name, folds away, `open` or not.
 */
export const tuningSection = (label, fold, parts, chosen, values, nameOf = part => part.name, open = false) => /* html */`
  <details class="catalog-fold catalog-tuning-section" data-fold="${fold}" data-part="${chosen.id}"${open ? ' open' : ''}>
    <summary>${label}</summary>
    ${parts.length > 1 ? `<select data-tune-part aria-label="Deo koji se podešava">
      ${parts.map(part => `<option value="${part.id}"${part === chosen ? ' selected' : ''}>${nameOf(part)}</option>`).join('')}
    </select>` : ''}
    ${chosen.controls.map(({ key, name, axis, options, min, max, step, value }) => options
    ? `<div class="catalog-tuning">${options.map(option => `<button data-tune="${key}" data-value="${option.value}" aria-pressed="${option.value === values[key]}">${option.name}</button>`).join('')}</div>`
    : `<div class="catalog-tuning">
        <span class="catalog-nudge">${name}${axis ? ` <small class="catalog-axis">${axis}</small>` : ''}
          <button data-nudge="${key}" data-by="-1" aria-label="${name} manje">−</button><button data-nudge="${key}" data-by="1" aria-label="${name} više">+</button>
        </span>
        <input type="range" data-tune="${key}" data-start="${value}" title="Dvoklik: na sredinu" aria-label="${name}" min="${min}" max="${max}" step="${step}" value="${values[key]}">
      </div>`).join('')}
    <div class="catalog-tuning catalog-copy"><button data-reset-tuning title="Vrati sve" aria-label="Vrati sve">${resetIcon}</button><button data-copy-tuning title="Kopiraj" aria-label="Kopiraj">${copyIcon}</button></div>
  </details>`

/** The values a part of a story's tuning starts from. */
export const startingValues = part => Object.fromEntries(part.controls.map(({ key, value }) => [key, value]))
