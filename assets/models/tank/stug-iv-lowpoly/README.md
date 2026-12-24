# StuG IV lowpoly

[Katalog](http://localhost:8080/pages/katalog.html#3d/tenkovi/samohodna-orudja/stug-iv-lowpoly)

Jedini StuG IV u igri (vlasnik). Model ima 9.539 trouglova i 127.696 B; katalog sa nemačkim oznakama prikazuje 9.567 trouglova. Izvorni model od 30.154 trougla i 287.328 B, iz kog je napravljen, uklonjen je.

Izvor je Sturmgeschütz IV iz Blender scene „StuG IV WW2 Tank Destroyer (updated)”. Gusenice su trake sa 99 karika, kao kod Panzera IV na čijem je trupu građen. Boja je Dunkelgrau; krstovi su na srednjoj ploči bočnih štitova (Schürzen). Visina od 2,2 m je merena po [Wikipediji](https://en.wikipedia.org/wiki/Sturmgesch%C3%BCtz_IV); dužina sa topom izlazi 6,9 m (stvarno 6,7 m). Napred je +x, pa `noseDeg` 90, kao StuG III G. Top se ne okreće, jer ni pravi jurišni top nema kupolu.

Dvostruki drumski točkovi imaju zasebne diskove sa 12 stranica; veliki krajnji točkovi imaju 16 stranica. Detalji glavčina i rešetke motora dele ugrađen atlas od 256 × 256 px, 3.172 B i 11 nijansi sive. Sitni sklopovi topa, nadgrađa i mitraljeza imaju jednostavniju mrežu. Obe izvorne pokretne gusenice zadržavaju geometriju, UV, ose i korak karika. Oznake su zasebni dodaci. [Test](../../../../tests/unit/core3d/stugIVLowpoly.test.js)
