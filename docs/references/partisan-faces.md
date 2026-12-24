# Lica zajedničkih tela saboraca

Izrada: ugrađeni alat `imagegen`, na postojećim teksturama i projekciji iste geometrije. Crteži su izmišljena alternativna lica za generičke saborce; podrazumevano lice svakog imenovanog lika ostaje dostupno. Likovni uzor je [Kočino postojeće lice](../../assets/models/character/soldier/partisan/sutjeska-pixel-art/face-koca-1943.webp). Odvojeni isečci dele atlas odeće i ne menjaju model, kostur ili broj trouglova.

| Katalog | Završni fajlovi |
|---|---|
| [Nikoletina](http://localhost:8080/pages/katalog.html#3d/vojnici/partizani/nikoletina) | [Mlađe](../../assets/models/character/soldier/soviet-partisan/faces/young.webp), [Zrelije](../../assets/models/character/soldier/soviet-partisan/faces/mature.webp) |
| [Danica](http://localhost:8080/pages/katalog.html#3d/vojnici/partizani/danica) | [Mlađe](../../assets/models/character/soldier/woman-jacket/faces/young.webp), [Zrelije](../../assets/models/character/soldier/woman-jacket/faces/mature.webp) |
| [Mira](http://localhost:8080/pages/katalog.html#3d/vojnici/partizani/mira) | [Mlađe](../../assets/models/character/soldier/woman-suit/faces/young.webp), [Zrelije](../../assets/models/character/soldier/woman-suit/faces/mature.webp) |

U katalogu se bira **Lice → Osnovno / Mlađe / Zrelije**. [Ugovor prikaza](../OBRADA-3D.md#isečci-lica-na-zajedničkom-atlasu) opisuje preslikavanje; [knjiga izbora](../../core3d/actor/looks/partisanFaces.js) određuje isečke i materijale. Svaki završni isečak ima najviše 96 px širine i 16 RGB boja, kao WebP bez gubitaka. Svih šest zajedno imaju 10.638 B.

## Nikoletina · Mlađe

Ulaz 1 je prednja ortografska projekcija postojeće glave sa njenim atlasom; ulaz 2 je Kočin pixel-art atlas kao likovni uzor.

> Edit image 1, an orthographic unlit projection of an existing game model's face, into a distinct young clean-shaven Balkan partisan age 23. Image 2 is pixel-art STYLE ONLY. Keep exact face framing and all feature centres at the SAME normalized positions: eyes, nostrils, mouth, chin and ears must not move because the result is projected back onto the unchanged 3D face. Do not change projection or crop. The head occupies the source frame, grey partisan cap at top and collar below must stay in precisely the same positions. New identity: young lean cheek planes, straight dark thick eyebrows, brown eyes, natural thin closed lips, clean-shaven without moustache. Draw warm-muted skin, dark short hair, a small set of 12 deliberate shades, crisp coherent square pixel clusters on a real 96px-wide grid. NO blur, dithering, photographic gradients, makeup, text or added objects. Preserve existing outside boundary colours. Output is a flat full-bleed frontal texture projection at the source aspect, not a rendered 3D model or illustration scene.

## Nikoletina · Zrelije

Isti ulazi kao za mlađe lice.

> Edit image 1, an orthographic unlit projection of an existing game head, into a distinct mature male Yugoslav partisan around 45. Image 2 is pixel-art STYLE ONLY. Exact framing and normalized feature positions are mandatory: keep both eyes, brows, nostrils, upper/lower lips, chin and ears at their original locations because the drawing will be baked back onto the unchanged 3D face. Same grey cap and collar positions at top/bottom. New identity: mature gaunt face, angled thicker brows, small neat dark moustache strictly above a clearly visible thin upper lip, salt-and-pepper sideburns and a few subtle brow/eye creases. No full beard, no hair over the mouth or neck. Same warm skin palette family and boundary colours. True coarse 96px-wide pixel-art grid, about 12 warm muted shades, crisp coherent clusters; no blur, dither, photographic gradients, text, added objects or scene. Output the flat full-frame frontal texture projection with original aspect ratio, not a rendered 3D model.

## Danica · Mlađe

Ulaz 1 je isečak lica iz `woman-jacket/zoey_head.webp`; ulaz 2 je isti likovni uzor kao gore.

> Edit image 1, the cropped UV FACE TEXTURE of an existing lowpoly woman, into a new distinct young WWII Yugoslav partisan woman, age 22. Image 2 is STYLE ONLY: crisp coarse hand-drawn pixel-art skin clusters and restrained earthy colours. Preserve EXACT normalized positions and shapes of the two eyes, nose, mouth, ears, forehead/hairline, and jaw; this texture must fit the unchanged 3D mesh. Keep the horizontally spread ears and the unwrapped flattened projection, not a normal portrait. Identity: gentle oval facial planes, thin straight dark eyebrows, warm brown eyes visible through narrow lids, very light freckles over nose, small natural mouth; calm serious expression. Her dark brown hair and the outside edge remain in the same shape. No cosmetics, no lipstick, no scratches or bruises, no glamorous rendering. Use a real 96px-wide pixel grid with coherent hard clusters and around 12 muted skin/brown shades, no blur, no dithering, no soft shading. Keep original base skin family and neck tone near the boundary so patch blends with the unmodified head texture. No new clothes, no scene, no border, no text. Output ONE matching-aspect full-bleed UV texture patch, not a 3D render.

## Danica · Zrelije

Isti ulazi kao za mlađe lice.

> Edit image 1 into ONE new alternative FACE UV patch for the same unchanged lowpoly woman's head. Image 2 is STYLE ONLY. Preserve absolutely the normalized placement of eyebrows, two eyes, nostrils, mouth, ears and outer hairline/jaw, including the sideways-stretched ears of this unwrapped UV layout. Do not produce a normal portrait. New identity: mature Balkan partisan woman around 38, longer angular facial planes, more pronounced straight thick eyebrows, narrow dark eyes, defined cheekbone shadows and subtle small lines by eyes, narrow natural pale lips. Dark brown hair remains same silhouette. No makeup, red lipstick, wounds, glamour or modern styling. Keep same source skin hue and neck-edge colours for blending into unmodified head. Pixel-art style: a real 96px-wide grid, sharp readable blocks in about 12 muted earthy colours, grouped shadows, no dithering, antialias or photographic gradients. Retain background/hair/neck layout, no additional objects, no text, no border. Output ONLY matching-aspect full-frame UV patch, not a 3D rendering.

## Mira · Mlađe

Ulaz 1 je isečak lica iz `woman-suit/mira-head.webp`; ulaz 2 je isti likovni uzor kao gore.

> Edit image 1 into ONE alternative woman's FACE UV texture for the SAME unchanged lowpoly model. Image 2 is STYLE ONLY, not layout. Absolute invariant: keep the same unwrapped frontal face projection, eyebrow arcs, eye openings, nostril and lip positions, cheek/ear edges, chin and hairline, all at the SAME normalized coordinates. Preserve the blank narrow eye sockets: the model has separate eyeballs, so do not draw new irises over those holes or move them. New identity: young adult 24, smooth broad cheeks, gently curved but visibly thick dark brows, a soft cleft shadow in the chin and a small restrained natural mouth. Short swept-back brown hair stays in the exact source silhouette. Draw in true coarse 96px-wide pixel art, about 12 muted earthy/neutral skin shades compatible with the cool pale beige original; crisp clusters, no blur, no dithering. No lipstick, eyeshadow, glamorous makeup, jewelry, words or added objects. Retain all non-face UV surround and boundary skin colours so it joins the original neck. Output is the UV patch filling the same aspect image, NOT a portrait sheet, 3D character or scene.

## Mira · Zrelije

Isti ulazi kao za mlađe lice.

> Edit image 1 into ONE alternative female face UV patch, a visibly distinct mature Balkan partisan about 40. Image 2 is pixel-art STYLE ONLY. Keep exact UV placement of ears, hairline, eye openings, nostrils, upper/lower lips, chin, and the same full-frame unwrapped head texture projection; no changes to model shape. Model has separate eyeballs: keep the narrow eye holes blank like source, no new irises or eyeballs. Distinct identity: longer lean face planes, flatter thinner dark eyebrows, heavier upper eyelids with two clear crow's-foot pixel creases, firm nasolabial creases, narrow pale natural mouth and slightly darker olive-beige skin in the same neutral palette family. Preserve short swept-back brown hair silhouette, ear positions and compatible neck boundary tones. Actual coarse 96px-wide pixel art, around 12 subdued earthy colours, large coherent crisp clusters and a few deliberate age lines; no photographic smoothing, no blur, no dithering. No makeup, lipstick, jewelry, scars, words, border, scene or added objects. Produce only the replacement UV texture patch filling the image at source aspect, not a 3D render.
