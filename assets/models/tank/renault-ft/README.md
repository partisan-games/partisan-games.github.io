# Renault FT

Postojeći prikaz podvozja je prihvaćen; za ovaj model ne dodaje se okretanje točkova (vlasnik). Gusenice zadržavaju svoj postojeći pokret.

Ploče oklopa ([renault-ft-plates.webp](../../../images/textures/vehicles/renault-ft-plates.webp)) leže preko [osnovne teksture](../../../images/textures/vehicles/renault-ft-base.webp); izvor osnove je [renault-ft.webp](../../../images/textures/vehicles/renault-ft.webp). [Šablon, poreklo i priprema](plates.json). [Prikaz](../../../../core3d/actor/derived/tankCondition.js) poravnava atlas u lokalnim koordinatama jer se UV ostrva preklapaju.

[Izvorni FBX](../renault-ft.fbx) ima [poreklo](../readme.txt); [textured.fbx](textured.fbx) je njegov izvor za skripte. [Model za igru](model.glb) ima kupolu, top i usta cevi u čvorovima `turret`, `gun` i `muzzle` ([skript](../../../../scripts/renault-ft-glb.mjs)); trup mora ostati istim redom, jer [gusenice](../../../../core3d/actor/derived/RenaultTracks.js) traže po mestu u nizu, pa je model bez Draca. Cev oblika dva valjka koji vire oko 25 cm je po FT-u u [Vojnom muzeju u Beogradu](https://c8.alamy.com/comp/3DEM6BK/dark-gray-french-renault-ft-17-revolutionary-light-tank-in-sunny-day-3DEM6BK.jpg) (vlasnik). Granice topa (−16° do +20°) su procena po istom topu SA 18 na tenku R35 ([littlewars.se](https://www.littlewars.se/french1940/r35.html)).

[Istorijski opis](https://tanks-encyclopedia.com/renault-ft-and-renault-kegresse-in-service-with-the-kingdom-of-yugoslavia/) navodi zadržanu francusku tamnozelenu boju jugoslovenskih FT; nijansa i istrošenost su umetnička procena. Tačan model Renaulta zaplenjenog kod Kraljeva ostaje nepotvrđen ([kontekst igre](../../../../scenes/kraljevo/README.md#siege-of-kraljevo)).

Tenk je bez oznaka (vlasnik): krst je skinut iz atlasa ([plates-unmarked.webp](plates-unmarked.webp)). Bez teksture trup je tamnozelen, gusenice čelične ([boje](../../../../core3d/actor/derived/RenaultTracks.js), [standard](../../../../docs/OBRADA-3D.md#model-sa-slikom-viđen-bez-nje)); vrednost zelene je procena ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)).
