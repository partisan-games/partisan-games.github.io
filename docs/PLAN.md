# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 9 | [AIRCRAFT-COLD-WRECK](#aircraft-cold-wreck) | Provera arta hladne olupine aviona, prvo lowpoly | Claude | 🔄 In progress |
| 12 | [KRUPANJ-ART](#krupanj-art) | Svetliji Krupanj sa živim bojama | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="aircraft-cold-wreck"></a>
### AIRCRAFT-COLD-WRECK · Hladna olupina aviona

Prvo obraditi i vizuelno proveriti lowpoly avione do 2.500 trouglova, zatim ostale, istim prioritetom kao kod pokretnih točkova tenkova (vlasnik). Grupu određivati aktuelnim merenjem iz [spremnosti modela](SPREMNOST-MODELA.md), a ne samo nazivom modela. Zajedničku logiku pripremiti tako da važi za sve avione.

Stanje `wreck` postoji za sve 3D avione, uključujući [Ju 52](../core3d/actor/aircraft/Ju52.js): avion odmah leži na tlu, bez pada, vatre, dima, eksplozije, zvuka motora i okretanja elise. Codexov [atlas olupine](../assets/models/aircraft/condition/wreck-overlay.webp) [nanosi se](../core3d/actor/aircraft/wreckPaint.js) preko boje svakog primerka, bez oznaka, a kraj primerka vraća njegove materijale. U pregledaču je proveren na osam lowpoly aviona sa spiska i na Ju 52: tragovi su na trupu i krilima sa strane, odozgo i odozdo, oznake ostaju čiste, `dead` i dalje pada, a Reset posle olupine vraća ceo avion.

- [ ] **Claude — provera ostalih aviona:** lowpoly sa spiska su provereni; ostaju pogodak pre olupine i ostali avioni, u [pričama aviona](../catalog/stories/objects3d.js). `dead` zadržava aktivan pad i uništenje; `wreck` je hladan završni art bez zvuka, dima, vatre i rotacije elisa.

<a id="krupanj-art"></a>
### KRUPANJ-ART · Art Krupnja

- [ ] [Krupanj](http://localhost:8080/#krupanj) je previše mračan, a boje su mrtve: popraviti art ([igra](../scenes/krupanj/)) (vlasnik).
- [ ] **Claude — osvetljenje postojećeg arta:** [Scenery.bake](../scenes/krupanj/Scenery.js) smanjuje svetlinu i zasićenost trave i zemlje kroz `paint.filter`, zatim dodaje tamni preliv preko celog tla, senčenje rubova i `multiply` pri crtanju rastinja. Podignuti svetlinu i prirodnu zasićenost u ovom keširanom prikazu i ublažiti prelive; novi crteži ne rešavaju uzastopno zatamnjivanje postojećih slika. Sačuvati kišnu noć, čitljivost mina, igrača, bunkera i tajmera, raspored, sudare i nezavisan izvor slučajnosti. Uporediti isti početni kadar na računaru i telefonu, proveriti da se keš ne obnavlja po kadru; osvežiti snimak igre ako je zastareo. Bez izmena zajedničkih slika tla koje koriste druge igre.
