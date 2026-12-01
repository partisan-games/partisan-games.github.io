# Sud u Kraljevu

Tipska adaptacija postojeće javne zgrade za Kraljevo 1941, bez italijanske pozorišne table. Nije potvrđena rekonstrukcija stvarnog suda. Kao vrsta `kraljevo-court` u [TownHouse](../../../../../core3d/actor/buildings/TownHouse.js) stoji na trgu u [sceni Kraljeva](../../../../../scenes/kraljevo/kraljevo.js).

- Osnova: [building](../building/), postojeći projekat; izvorni autor nije identifikovan u paketu. Kopirana je njegova [licenca](License.txt): RigModels, personal/student use; komercijalna upotreba prema uslovima izvornog paketa.
- 607 položaja temena, 1.036 trouglova, jedan korišćeni materijal. Nema dodatnih trouglova ni materijala. Izvorna UV mapa i indeksi lica su očuvani.
- Samo 46 prednjih temena pozorišne table na dva preslikana zida poravnato je sa fasadnim ravnima; ostala geometrija ostaje izvorna.
- Učitavanje: OBJ i MTL iz ovog foldera, `size: 10`, `fitVisible: true`, `receiveShadow: true`; to je ista projektna razmera kao privremena zgrada.
- Glavna slika: 1024×1024 WebP sa gubitkom, kvalitet 90, 118 KB; izvorni JPEG ima 974.523 bajta. Rezolucija je sačuvana da lokalna popravka ne smanji detalje cele fasade. Broj crtanja ostaje isti kao kod izvornog modela sa jednim materijalom.
- [Izvor, prompt i ponovljiva priprema](../../../../images/sources/buildings/kraljevo-court/generation.json). Novi malter je nacrtan alatom OpenAI image_gen; ostatak teksture je sačuvan iz izvornog JPEG-a.
- Provereno u 3D katalogu: učitavanje modela i teksture bez prijavljenih grešaka, prikaz fasade posle poravnavanja table. Geometrija UV-a i lica poređena je sa izvornikom. Obrisi su jednaki izvornoj zgradi, pa položaj, oslonac i sudari na trgu ostaju isti.

[Pregled](preview.png) · [Katalog](http://127.0.0.1:8080/pages/catalog.html#3d/scenografija/kuce-grada/sud-u-kraljevu)
