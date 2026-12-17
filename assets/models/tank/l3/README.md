# L3

[Detaljna tekstura](detail.webp), nacrtana alatom `image_gen`, prikazuje zakovice, šarke, vizire, rešetke, glavčine i karike u projektnom pixel art stilu. Prihvaćeni „Pixel art” je jedini izgled, povezan kao spoljna WebP mapa osnovnog GLB-a; originalna varijacija je uklonjena po nalogu vlasnika. Zadržana sivozelena boja je likovna rekonstrukcija postojećeg izgleda, bez pripisivanja jedinici ili novih oznaka. Priprema UV rasporeda čuva postojeći oblik, boje temena i delove.

<details>
<summary>Prompt nove teksture (image_gen; model i UV vodič kao reference)</summary>

```text
Create a production-ready 1024x1024 diffuse texture atlas for the existing Italian L3 tankette in the supplied model screenshots. Image 1 is the CLEAN EDIT TARGET, image 2 is a TECHNICAL UV GUIDE ONLY, screenshots 3 and 4 show the existing model to understand its actual shape. Paint image 1 at EXACT same square layout as the guide. Output ONLY the flat square texture image, no model render, no labels, no lettering, no guide lines or grid borders. Preserve muted but lively Italian grey-green painted armor, not camouflage, no flags, no insignia, no invented numbers. Project art style: detailed hand-painted pixel-art military miniature, crisp clustered pixels, restrained 48–64 color palette, clear contrasting functional details at small scale, very little random noise. Not photorealistic, no soft airbrush, no shiny varnish. Use hardware rather than dirt dots: rivet rows, panel seams, actual hatch hinge pairs, latch handles, narrow vision slits with pale rim, engine ventilation slats, small tool clamps. Restrained worn edges, muted earth dust only along lower edges. Keep large surfaces clean green with readable hardware groups.
EXACT REGIONS AND ORIENTATION in pixels:
(0,0)-(512,384) HULL TOP viewed from above: vehicle nose at TOP edge, rear at BOTTOM. Main long front bonnet occupies y25–165, two rectangular crew roof hatches at x35–220 and x290–485 y180–255, hinges along y250; engine deck access panel y265–340; twin engine grilles x95–235 and x275–435 y345–375. Align all hatch shapes to these coordinates. Rivet fasteners around real panels, not diagonals. Front bonnet has modest riveted edging and a few subtle service-panel lines, no extra huge round hatches.
(512,0)-(768,192) FRONT armor: green riveted plates, narrow driver vision slit left at (582,55), gun mantlet right around (690,65), tow strip at y155; green to edges.
(768,0)-(1024,192) REAR armor: riveted green rear plate, central round access cover centered (896,109) radius34, upper service plate and small lower towing fittings.
(512,192)-(768,384) underside olive metal with broad structural seams, restrained wear.
(768,192)-(1024,384) dark grey iron and muted rusty brown muffler sheet: horizontal restrained metal bands, no hatches or symbols.
(0,384)-(512,576) LEFT HULL SIDE: nose at LEFT, rear at RIGHT. Raised central cabin silhouette x170–350,y390–465, vision slit centered (260,437), rivet rows following that trapezoidal cabin; long green lower body and mudguard strip y475–555. Draw long plate seams and bolts, no wheels in this armor chart.
(512,384)-(1024,576) RIGHT HULL SIDE: nose at RIGHT, rear LEFT, mirrored armor arrangement; cabin x680–860, side vision slit centered (770,437), rivet rows, green lower mudguards. No wheels in this armor chart.
(0,576)-(512,704) LEFT TRACK SIDE: existing guide silhouette describes a low long loop. Front LEFT with raised end, rear RIGHT with rounded end. Paint connected steel link plates following entire loop silhouette, dark steel with small worn faces and hinge pins; suspension arms charcoal olive inside, upper grey-brown muffler at upper right. Fill surroundings charcoal so no bright ground leaks.
(512,576)-(1024,704) RIGHT TRACK SIDE: mirror the previous loop, front RIGHT. Clearly outlined metallic links around the perimeter, suspension arms inside, grey-brown muffler at upper LEFT.
FOUR INDIVIDUAL circular wheel face tiles, centers and radius EXACT:
road center(64,768), drive(192,768), idler(320,768), support roller(448,768); each radius49. Paint grey-green steel disks, deep charcoal outer tires/rims, raised center hub and circular bolt pattern. Road wheel simple solid disk with 6 bolts and thin rim; larger drive sprocket mechanical steel teeth/ring with 8 recessed holes and center cap; idler 6 open radial recessed pockets; support roller small simple disk. Circles MUST stay centered in each 128x128 tile, background around circles same dark grey.
(512,704)-(640,832) small dark round gun muzzle centered(576,768).
(640,704)-(768,832) steel gun breech plate.
(0,832)-(384,896), (384,832)-(768,896), (0,896)-(384,960), (384,896)-(768,960): four long horizontal gun barrel strips, dark gunmetal, narrow lengthwise highlights, restrained mechanical collars, no lettering.
(0,960)-(768,1024) plain grey-green painted metal swatch.
(768,704)-(1024,1024) CONTINUOUS TRACK TREAD STRIP: width256, height320. Draw exactly 40 closely spaced HORIZONTAL steel track links down the height, each 8px tall, spanning full width. Straight horizontal ribs, alternating dark gaps, centered raised rectangular grip on each link and small pin ends left/right. No wheels here. This strip wraps around the front/back and top/bottom of both tracks.
Completely remove every yellow label and chart boundary from technical guide. Fill each region right up to its bounds so no black seams. Keep all chart coordinates fixed.
```

</details>


[model.glb](model.glb) je italijanska tanketa L3 sa topom 20 mm, preuzeta kao GLB sa Sketchfab-a (`l333.glb`), prepisana u STL i složena [skriptom](../../../../scripts/stl-to-glb.py). Trup je sivozelen, kao italijanski oklop na Balkanu 1941 (procena), gusenice čelične, top crn ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); oznaka nema. U [bazenu vozila](../../../../data/ww2Vehicles.json).
