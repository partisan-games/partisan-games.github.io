# Mirnije sremske pozadine

Pejzaži jeseni 1944, proleća 1945. i Batine za [Syrmian Front](../../../../scenes/syrmian-front/README.md), precrtani ugrađenim imagegen alatom iz postojećih projektnih pozadina, uz Trst kao stilski uzor. PNG je crtež, WebP završni lossless izvoz. Batina čuva providno nebo za postojeće pokretne oblake. Katalog nudi nov crtež i original.

## Zahtevi generatoru

````text
Use case style-transfer. Redraw input1 Sremski Front October1944 historical background into simple restrained pixel art matching input2 accepted Trst game screenshot's calm large shapes. Keep 1536x1024 composition positions, damaged house on left, long zigzag trench central, dugout on right, distant flat Vojvodina farmland and poplars. Ground line y828/1024 unchanged. Distant landscape flat, no mountains. Reduce excessive detail: broad muted autumn olive/ochre fields, a few long crop strips rather than individual rows, muted golden tree canopy masses rather than leaves, pale plaster wall with selected exposed bricks and scorch damage rather than dense bullet holes. Trench remains clearly dug earth with timber lining, wire suggested by a few readable dark strokes. Low background contrast, distant houses quietly subordinate to small tank sprites. Colors richer than grey but restrained. Pixel clusters 3px, 32-color palette, clean hard forms, no gradients, noise, dithering or antialiasing. Quiet brown bottom earth strip. No people, vehicles, flags, clouds, smoke, fire, UI or text. Single full-bleed game backdrop.
````

````text
Precise object edit of this game background. Remove ONLY the three pale cloud shapes from the sky, replacing with matching uninterrupted quiet grey-blue sky. Everything below skyline and every other pixel composition, color and object must remain unchanged. No new objects, no other changes. No clouds anywhere. Full original 1536x1024 image.
````

````text
Use case style-transfer. Input1 original Srem April1945 background edit target, input2 simplified Srem1944 background style reference. Redraw input1 in same quiet realistic pixel art style as input2 but keep spring green palette and original layout: ruined plaster/brick farmhouse far left, trenches/dugout across middle, flat Vojvodina fields, distant village/church to right, sparse blossoming trees. Original ground boundary at y852 of1024. Preserve 1536x1024 framing. REMOVE static field gun at middle-right (vehicles/weapons are separate scene props). Broad calm green and earth shapes, a few selected roof beams/brick joints, foliage as masses with only sparse grouped blossoms not many white dots. Distant fields low contrast. 32colors, crisp 3px pixel clusters, no tiny noisy ground texture, gradient, dithering, blur, antialiasing. Absolutely NO clouds or shapes in sky: plain muted blue sky. No people, flags, vehicles, weapons, smoke, fire, UI or text. Bottom quiet brown earth strip. Mature historical game backdrop, not decorative illustration.
````

````text
Use case style-transfer. Edit target is layered Batina November1944 game background. Simplify scenery into clean quiet realistic pixel art: broad low-contrast ochre/olive autumn canopy masses, calm blue Danube in big connected fields, pale loess cliff right with one broad shade, small damaged plaster/red-tile hillside houses and church, broken farmhouse left, dugout right. Preserve original composition positions and 1536x1024 framing; bottom ground boundary y852/1024. Top area above original terrain skyline must remain FULLY TRANSPARENT for existing animated sky/cloud layers. All land/water/foreground opaque. Remove the small static boat on near shore, since vehicles are separate scene props. Keep water still, few broad blue bands instead of tiny detailed reflections. Reduce brick/stone/leaf detail to selected large clusters, 32colors, crisp 3px pixels, no antialiasing, gradient, blur, fine noise or dither. Serious historical war-game backdrop, no cartoon forms. No people, vehicles, flags, clouds, smoke, fire, weapons, UI/text. Do not paint a black sky: sky is actual alpha transparency.
````


