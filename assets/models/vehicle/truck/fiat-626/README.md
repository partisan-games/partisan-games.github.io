# Fiat 626

[model.glb](model.glb) je italijanski srednji kamion Fiat 626 sa otvorenim sandukom, STL za štampu autora JARLANG ([Thingiverse](https://www.thingiverse.com/thing:2696184), preuzet preko [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2), `FX_-_Fiat_626_Open_Bed.stl`). Dužina 6,21 m ([Wikipedia](https://en.wikipedia.org/wiki/Fiat_626)). U [bazenu vozila](../../../../../data/ww2Vehicles.json) i katalogu, među kamionima.

Model ima 9.289 trouglova i 110.612 B, sa dva materijala i izvornim položajima temena. Granicu smanjenja određuju farovi, rešetka hladnjaka, blatobrani i ručice: jače smanjenje menja njihove obrise.

[Osnovni izgled bez teksture](http://localhost:8080/pages/katalog.html#3d/obicna-vozila/kamioni/fiat-626/osnovna) ima boje u temenima: sivomaslinast lim i stakla u istoj boji, toplije drvo, tamniju šasiju i rešetku, svetla sočiva i čelične glavčine. Senke iz izvornog modela ostaju u bojama, bez novih slika i crtanja. Materijal `paint` koristi `extras.bareVertexColors`, pa se boje temena vide samo bez slike; detaljni atlas dobija sopstvene boje bez njihovog množenja. Katalog pri skidanju i vraćanju slike vraća i odgovarajući način bojenja.

[Detaljna tekstura](http://localhost:8080/pages/katalog.html#3d/obicna-vozila/kamioni/fiat-626/detaljna) je atlas [detail.webp](detail.webp) od 20.812 B, crtež generatora `image_gen` na postojećem UV rasporedu: čisti lim i prozori, hladnjak, farovi, ručice i ventilacija, drvene daske, metalni okov, felne i gazište. Zahtev za doradu: jasni materijali i precizni detalji bez mrlja prljavštine i dvostrukih obrisa kabine. Atlas je 512 × 512 px, sa 22 boje, bez ditheringa, u lossless WebP-u. Referentna boja je projektna `italianGreyGreen`; izgled je likovna rekonstrukcija, bez oznaka i bez pripisivanja jedinici ili datumu. „Detaljna” i „Osnovna” dele ovaj jedan GLB, a detaljna na boji i gumama koristi isti atlas uz beli množilac. [Test](../../../../../tests/unit/core3d/fiat626.test.js)

## Referenca detalja

[Arturo Giusti, Autocarro FIAT 626, Tank Encyclopedia](https://tanks-encyclopedia.com/ww2/italy/autocarro-fiat-626/): oblik kabine, raspored prozora i hladnjaka, svetla, drveni sanduk i metalni okov. Izvor razlikuje vojne i civilne detalje i ne potvrđuje određenu nijansu istrošene boje niti izgled pojedinačnog kamiona u Jugoslaviji.
