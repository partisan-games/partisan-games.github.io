# Sd.Kfz. 251 (lowpoly)

Dunkelgrau teksture pokrivaju oklop, unutrašnjost i podvozje: šarke, vizire, poklopce, kutije, glavčine, otvore felni i gume. Oklop, unutrašnjost i zajednički detalji imaju pet mapa od 128 × 128 px; točkovi, gume i mali deo podvozja četiri mape od 64 × 64 px. Svaka bojena mapa ima najviše 32 boje i WebP bez gubitaka (`method=6, quality=100`). Ponavljajuća maska karika ostaje 32 × 32 px i 54 B, sa čeličnim množiocem boje. UV koordinate, materijali i pokretna geometrija ostaju isti.

| Deo / materijal | Rezolucija | Veličina slike |
|---|---:|---:|
| Mali deo podvozja · `VTrack_Sdkfz251` | 64 × 64 | 1.740 B |
| Zadnji oklop · `VT_Sdkfz251_back` | 128 × 128 | 7.158 B |
| Prednji oklop · `VT_Sdkfz251_front` | 128 × 128 | 5.500 B |
| Unutrašnjost · `VT_Sdkfz251_interior` | 128 × 128 | 6.388 B |
| Bokovi · `VT_Sdkfz251_side` | 128 × 128 | 7.378 B |
| Zajednički detalji · `VT_Vehicle_tile1` | 128 × 128 | 8.286 B |
| Točkovi · `VT_Sdkfz251_wheel1` | 64 × 64 | 1.816 B |
| Točkovi · `VT_Sdkfz251_wheel2` | 64 × 64 | 1.696 B |
| Maska karika · `belt` | 32 × 32 | 54 B |
| Gume · `VT_Sdkfz251_tire` | 64 × 64 | 1.914 B |

Ugrađene slike ukupno zauzimaju **41.930 B**, a ceo GLB **78.072 B**.

Pokretne trake su [poravnate](../../../../../scripts/glb-refit-belts.py) prema konveksnom obrisu postojećih nosećih i pogonskih točkova (`Object_44`, `Object_45`), sa 56 karika po strani prema postojećoj specifikaciji u [glb-belts.py](../../../../../scripts/glb-belts.py). Ostala geometrija i pokretni čvorovi ostaju isti. Model koristi drumska kolona u [Kozari](../../../../../scenes/kozara/targets.js).

[model.glb](model.glb) je „Sd.Kfz. 251 Halftrack” autora SidewalkNZ ([Sketchfab](https://sketchfab.com/3d-models/sdkfz-251-halftrack-15afbba0be46482284cac05bf9e795a2), CC-BY-4.0): lowpoly nemački polugusenični transporter, lak model istog tipa kao [Sd.Kfz. 251](../sdkfz-251/README.md), za poređenje. U [bazenu vozila](../../../../../data/ww2Vehicles.json) i katalogu.
