# Pogledi odozgo za Vis

Skripte crtaju poglede odozgo aviona Visa (Spitfire, Hurricane, Bf 109, Fw 190, Bf 110, He 111) iz nacrta sa Wikimedije. Adrese nacrta su u [sources.txt](sources.txt), a nacrti se preuzimaju u `ref/` radnog foldera.

1. [render.cjs](render.cjs) crta SVG u PNG u jednom pregledaču, koji agent pokreće samo uz vlasnikovo odobrenje ([pravila rada](../../docs/DOCS.md#rad-agenata)). SVG bez `viewBox` crta se odsečen, pa ga skripta dodaje.
2. [prep.py](prep.py) iseca pogled odozgo, nosom gore, bez elise.
3. [planes.py](planes.py) i [spitfire_png.py](spitfire_png.py) ga boje kao maketu, preko [model.py](model.py).

Nacrt Bf 110 ima tanke pomoćne linije koje zatvaraju lažne površine, pa se brišu. Nacrti Bf 109 i Bf 110 imaju elisu preko nosa. JPG Bf 109 ima otvoren levi vrh krila, pa se preslikava desni. Slike su dvostruke veličine prikaza, a igra ih crta sa `scale: .5`.
