# Malo više sunca u Dalmaciji

Vlasnik je zatražio sunčaniji izgled septembarske Dalmacije. Pojačano je postojeće direktno sunčevo svetlo, smanjen udeo ravnomernog svetla i nebo je nešto čistije plavo. Prihvaćene boje materijala, prigušene krošnje, lisnato žbunje i stene nisu menjani.

Promena je ograničena na `scenes/dalmatia/Main.js`. Direktno svetlo ima toplu belu `#fff2da` i intenzitet 3 umesto 2,2. Hemisferno svetlo ima intenzitet 1,75 umesto 2,2, boju neba `#d8e9f7` i odraza zemlje `#7b8067`. Boja neba i izmaglice je `#a9cde6`; početak i kraj izmaglice ostaju 95 i 150 m, tako da kraj terena i dalje ostaje zaklonjen.

Postojeći disk sunca ima krem boju `#fff1c6` i emisiju `#ffe9ae` intenziteta 0,6. Njegova geometrija, veličina, smer i praćenje vozila ostaju isti. Nema novog svetla, teksture, geometrije, dodatnog prolaza, bloom-a niti drugih efekata. Postavke senki ostaju iste.

[source.json](source.json) sadrži početni i završni hash programskog fajla, tačne vrednosti svetla i podatke završnog snimka. [verification.json](verification.json) poredi pet istih kadrova: hash položaja, indeksa i broja instanci cele scene ostaje isti, kao i broj crtanja i trouglova u svakom kadru. To potvrđuje istu složenost prikaza, ne merenje FPS-a na stvarnom uređaju.

Vizuelno su upoređeni početak, četvrtina, polovina, 80% trase i prilaz štabu u 1200 × 750; dodatno kratka stvarna vožnja i dodirni prikaz 844 × 390. Nema prijavljenih JavaScript ili shader grešaka. ESLint za `Main.js` prolazi. Unit testovi i cela vožnja nisu pokretani ovom doradom. Fizika i pravila igre nisu menjani.

Radni snimci su u `test-results/dalmatia-art-review/materials/` sa prefiksima `sun-before`, `sun-after` i pregledom `sun-comparison.png`. Stvarni snimak `home-screenshot.png` iskorišćen je za prethodno odobreno osvežavanje naslovne: 600 × 375, Lanczos, WebP kvalitet 90/metod 6. Oznaka verzije slike u `index.html` prati izlazni hash.
