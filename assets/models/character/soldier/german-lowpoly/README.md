# Nemački strelac, jednostavan

[model.fbx](model.fbx): nemački pešak sa šlemom, opasačem i limenom kutijom gas-maske. Ima 732 trougla, mat je i glatko senčen osim na oštrim ivicama; fajl je 0,2 MB.

Lik koji je vlasnik preuzeo i rigovao u Mixamo-u (2026-12-02), posle pripreme u Blenderu (jedan mesh, 1,7 m, licem napred, bez puške iz originala). Većina lica modela bila je okrenuta naopako, pa se videla unutrašnjost; skripta [prepare-partisan-women.py](../../../../../scripts/prepare-partisan-women.py) posle rigovanja okreće svako lice ka spolja. Animacije i puška su nemačkog pešadijskog strelca ([GermanSoldier.js](../../../../../core3d/actor/derived/ww2/GermanSoldier.js)), a opis lika je u [GermanLowpoly.js](../../../../../core3d/actor/derived/ww2/GermanLowpoly.js).

U katalogu: Vojnici › Nemci › Strelac; u igri još nije.

## Pixel art · Gefreiter

[Tekstura](pixel-art/uniform.webp), 2048 × 2048, lossless WebP: sivozelena odeća sa ševronom Gefreitera na levoj nadlaktici i ovalnom lovačkom oznakom na desnoj. Kragna, grudi, šlem i kopča ostaju bez oznaka. Izabrani prikaz 118. lovačke divizije je rekonstrukcija; hrastova oznaka zajednička je lovačkim jedinicama.

[Feldgrau](feldgrau/uniform.webp): isto sukno u RAL 6006, sa istim naborima, ševronom, kožom, šlemom i puškom; pravi ga [prepare-german-feldgrau.py](../../../../../scripts/prepare-german-feldgrau.py). Lovačka oznaka je sa nje skinuta, jer je oznaka jedinice; ona, orao na grudima i trake na kragni nisu na teksturi, nego ih [GermanLowpoly.js](../../../../../core3d/actor/derived/ww2/GermanLowpoly.js) dodaje preko nje, a u katalogu se pod „Oznake” bira jedinica: lovačke, brdske ili nijedna. U katalogu je podrazumevani izgled: [Feldgrau](http://localhost:8080/pages/catalog.html#3d/vojnici/nemci/strelac/feldgrau).

[Maskirna](splittertarn/uniform.webp): bluza sa kragnom i skutom u [Splittertarn šari](../../../../images/sources/nemci/splittertarn-camouflage/README.md) Heer-a, preko feldgrau pantalona; ševron je ispod nje. Pravi je ista skripta iz feldgrau teksture. U katalogu: [Maskirna](http://localhost:8080/pages/catalog.html#3d/vojnici/nemci/strelac/maskirna).

[Drugo lice](../../../../images/sources/nemci/german-lowpoly-face-02/README.md), `Lik → Mlađi`, zasnovano je na fotografskom uzoru iz 1943. Generatoru je poslat samo detaljan tekstualni opis, bez slika; nacrtano je samo lice. Nova mapa za svako od tri odela menja samo sačuvanu masku lica: kapa, kosa, uniforma, oznake i oprema imaju potpuno iste piksele izvan maske. Prvobitno lice ostaje podrazumevano. Poređenje u Blenderu i izvorni prompt su sačuvani uz art; pregled kataloga i animacija nije pokretan.

[Poreklo, promptovi, priprema i hashovi](pixel-art/generation.json) čuvaju izvorni ugrađeni atlas i generisane izvornike. [Pregled sa tri strane](pixel-art/preview.webp) napravljen je u Blenderu; nije provera kataloga niti animacija. Geometrija, UV, kostur i pokreti su sačuvani. Model sa 732 trougla i jednim materijalom ne traži dodatno smanjenje geometrije za pojedinačni prikaz u katalogu.

[Izraz lica izbliza](pixel-art/face-preview.webp): hladniji i suroviji pogled, spuštene obrve i blagi prezir u ustima. Dorada je ograničena na [masku očiju, obrva i usta](pixel-art/face-expression-mask.png); svi pikseli ostatka teksture ostaju isti.

[Pregled ševrona](pixel-art/chevron-preview.webp) na levom rukavu napravljen je u Blenderu. [Isečena oznaka](pixel-art/chevron.webp) ima 9 × 10 izvornih piksela; na većem atlasu je uvećana tačno 4× na (1448, 640), bez zaglađivanja. Vrh ševrona ide niz ruku ka laktu, pa je u T-pozi na pregledu okrenut udesno.

[Lovačka oznaka izbliza](pixel-art/jaeger-badge-preview.webp): tri hrastova lista sa žirom, na desnom rukavu. [Isečak](pixel-art/jaeger-badge.webp), 56 × 76 piksela na atlasu na (1208, 616), direktno je kopiran iz [lokalne fotografije oznake](../../../../../docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake/bk0094.jpg), isečen i nalepljen po zahtevu vlasnika; nije novo precrtavanje. Položaj i veličina na rukavu su isti, a veći atlas čuva detalje listova. Odeća, lice i levi ševron uvećani su bez promene svojih crtanih piksela. Poreklo, prava izvora i ponovljiva obrada zabeleženi su u metapodacima.
