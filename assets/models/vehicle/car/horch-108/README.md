# Horch 108

[model.glb](model.glb) je [Horch 108](https://sketchfab.com/3d-models/horch-108-deed8dbacbcc4d88ac52aaedb08e4bd4) (amanpatel9725, CC-BY-4.0), u Dunkelgelb sa ceradom. Materijali specular-glossiness prevedeni su u metallic-roughness ([skript](../../../../../scripts/glb-spec-gloss.py)). Gume i sedišta su u izvoru bili označeni kao providni (BLEND), iako im slike nemaju providnost, pa su neprozirni; tek tada ih smanjivanje dira. Skrivene strane su uklonjene (90.672 → 83.192 trougla). Smanjivanje sa uobičajenim granicama staje na 69.687, pa su gume, naplatci i ram, koji se vide izdaleka, smanjeni sa labavijim granicama (`--texels 1 --shading 3`) na 46.388; snimci pre i posle izgledaju isto. Točkovi su lica u disku svakog točka ([skript](../../../../../scripts/glb-wheels.py)), jer su gume, naplatci i glavčine sva četiri točka u zajedničkim delovima; okreću se, a prednji skreću. Senke u uglovima su ispečene, slike su smanjene na 512 px i WebP, Draco, 1384 KB.

[german-dunkelgrau.glb](german-dunkelgrau.glb) je Dunkelgrau varijacija ([skript](../../../../../scripts/glb-dunkelgrau-variant.py)) trupa, naplataka i rama; gume, sedišta, cerada i staklo zadržavaju svoje slike. Bazen i katalog prikazuju nju, 1363 KB.

Izvori ne daju mere, pa je visina modela, 1,94 m, uzeta kakva jeste. Napred je +z, pa `noseDeg` 180.
