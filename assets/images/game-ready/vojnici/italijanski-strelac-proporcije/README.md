# Proporcije bočnog strelca

Ispravka postojećeg [pešadijskog strelca](../../../../../pages/catalog.html#2d/vojnici/italijani/pesadijski-strelac), povezana sa Ustankom; nije nova varijacija. Uniforma, lice i oprema ostaju prema izvornim atlasima. Istorijski okvir je [Crna Gora, jul 1941](../../../../../scenes/uprising/README.md#crna-gora-jul-1941); ovom ispravkom nisu istraživane niti dodavane nove oznake jedinice.

Prazan prostor iznad glave bio je uračunat u visinu tela. Pored toga, bočne klečeće poze imale su sabijen trup i butine: prvi kadar bio je visok samo 167 px prema stojećih 295 px. Nova nacrtana poza ima 210 px, uz očuvanu veličinu glave. Prelaz ustajanja počinje tačno istim kadrom, a završava postojećim stojećim crtežom. Red hodanja ostaje identičan piksel po piksel.

`combat-source.png` i `rise-source.png` su generisane dorade postojećeg arta, 16. decembra 2026. Reference: `../italijanski-strelac-sprites.webp`, `../italijanski-strelac-hod.webp` i `../italijanski-strelac-standing.webp` pre ispravke. Pripremu ponavlja `python assets/images/game-ready/vojnici/italijanski-strelac-proporcije/prepare.py`; izlazi su u `test-results/probe/italian-correction/`, a postojeći produkcioni atlasi se ne prepisuju automatski.

Ćelije su 440 × 400 px, korak 448 × 408 px, prozirni rub 4 px. Oslonac je (220, 340); referentna stojeća silueta ide od y=45 do y=340. Borbeni atlas: 4 × 4 kadra, redom klečanje, pucanj, pogodak i pad. Ustajanje menja samo prva četiri kadra prvog reda atlasa kretanja. Generisane poze pripremljene su na mreži 2 × 2 px, paleti izvornika od 48 boja i alfi 0/255. Mere i hashovi su u `registration.json`.

Vizuelno provereno u stvarnom nivou na 1280 × 720: oba klečeća strelca zajedno, ustajanje, hod i preuzimanje minobacača posle pada poslužioca; dodatno pregled u katalogu. To nije vlasnikovo odobrenje niti rezultat automatskih testova.

## Zahtevi za generisanje

Borba: ispraviti sabijen trup i kratke butine bočnog klečećeg vojnika iz postojećeg borbenog atlasa prema njegovom stojećem atlasu. Klečeća figura oko 210 px, stojeća 295 px, ista veličina glave/šlema oko 55 px. Sačuvati lice, uniformu, opremu, pušku i postojeći pixel art stil. Četiri kolone i četiri reda: disanje, pucanj bez ugrađenog bljeska, pogodak, pad do ležeće završne poze sa trajnim tragom pogotka. Svi gledaju udesno, oslonac na y=340, bez pozadine, mreže i teksta.

Ustajanje: četiri uzastopne bočne poze istog vojnika od nove klečeće do postojeće stojeće poze; približne visine 210, 240, 270 i 295 px, nepromenjena veličina glave, ista uniforma i puška. Sačuvati stopala na tlu. Transparentna pozadina bez pravougaonih zakrpa; ne precrtavati prihvaćeni red hodanja. Prvi i poslednji kadar pri pakovanju zamenjeni tačnim povezanim borbenim i stojećim kadrom radi jednakog prelaza.
