# Sd.Kfz. 251 (lowpoly)

Nov crtež generatora `image_gen` u Dunkelgrau stilu pokriva oklop, unutrašnjost i podvozje: šarke, vizire, poklopce, kutije, glavčine, otvore felni i gume. [Priprema](../../../../../scripts/glb-sdkfz251-art.py) čuva postojeće UV koordinate; pun prompt je u `asset.extras.textureArt`. Devet novih mapa ima po 256 × 256 piksela i najviše 64 boje, uz postojeću ponavljajuću mapu karika. Bela mapa karika je maska i zadržava čelični množilac boje; atlas već obojenog čelika zahteva drugačiji postupak.

Pokretne trake su [poravnate](../../../../../scripts/glb-refit-belts.py) prema konveksnom obrisu postojećih nosećih i pogonskih točkova (`Object_44`, `Object_45`), sa 56 karika po strani prema postojećoj specifikaciji u [glb-belts.py](../../../../../scripts/glb-belts.py). Ostala geometrija i pokretni čvorovi ostaju isti. Provereni su oba boka, naleganje napred i pozadi, kretanje i faze uništenja. Model nije u nivoima; ukupan fajl je oko 348 KB.

[model.glb](model.glb) je „Sd.Kfz. 251 Halftrack” autora SidewalkNZ ([Sketchfab](https://sketchfab.com/3d-models/sdkfz-251-halftrack-15afbba0be46482284cac05bf9e795a2), CC-BY-4.0): lowpoly nemački polugusenični transporter, lak model istog tipa kao [Sd.Kfz. 251](../sdkfz-251/README.md), za poređenje. U [bazenu vozila](../../../../../data/ww2Vehicles.json) i katalogu.
