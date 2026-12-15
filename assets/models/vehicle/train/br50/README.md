# BR 50

[model.glb](model.glb) je nemačka teretna lokomotiva klase 50 sa tenderom, u jednom komadu: duga 22,57 m, visoka 4,55 m i široka 3,1 m, centrirana i oslonjena na šine (y 0), dimnjakom ka −z. Klasa 52 (Kriegslok) je pojednostavljena klasa 50; da je klasa 50 vozila po Jugoslaviji u ratu, izvor nije potvrdio, a za klasu 52 jeste ([BR 52](../br52/README.md)).

Vlasnik ju je preuzeo kao GLB „Steam locomotive DRB Baureihe 50”, autor [David Gray](https://sketchfab.com/david.gray), [Sketchfab](https://sketchfab.com/3d-models/steam-locomotive-drb-baureihe-50-39bf54a4d41b472688dde420c82960fe), CC BY 4.0. Okret Sketchfab korena upečen je u tačke, a razmera određena po visini od 4,55 m, kao kod BR 52; po njoj je dužina skoro prava (22,9 m), a model je bio širok 4,05 m, pa je samo po širini sužen na pravih 3,1 m (vlasnik), uz normale ispravljene za to suženje; točkovi su i dalje nešto šire od šina. Providne rupe slike (ograde, paoci) su `MASK` umesto `BLEND`, a materijal je dobio `metallicFactor` 0, jer bi ga plavi kanal slike inače crtao kao taman metal.

Ima 2.340 trouglova (pre decimacije 3.120; BR 52 sa tenderom 5.995), jedan materijal i dve slike smanjene sa 1024 na 512 px, WebP; fajl je 110 KB (bio 2,2 MB). U igri vuče vozove na stanicama u [Ratweeku](../../../../../scenes/ratweek/route.js), preko [Train](../../../../../core3d/actor/derived/Train.js); u katalogu pod Vozovi. [Decimirana](../../../../../docs/OBRADA-3D.md#smanjenje-trouglova) binarnom pretragom (`--texels 1 --shading 3 --tolerance .004`), bez razlike na snimcima iz kataloga; na 2.241 i ispod menja se senčenje tendera, a na 1.560 i oblik tendera i dimnjaka.
Crna je po vlasnikovom zahtevu: sivi delovi slike potamnjeni na 30%, crveni i beli ostaju.

## Priprema materijala vozila

U pakovanoj mapi povećan je samo zeleni kanal hrapavosti na neprozirnim crnim i crvenim bojenim površinama. Najmanja nova vrednost je 217/255. Svetli metalni detalji, alfa izrezi, paoci i ostali kanali čuvaju prethodne podatke. Ista obrada postoji u izvornom izgledu. Bezgubitna mapa uvećava svaki GLB za 117.108 bajtova. Dva ista kataloška ugla potvrđuju uklonjen široki beli odsjaj kotla. [Ulazi, ponovljivi postupak i merenja](../../../../images/sources/vehicles/material-review/README.md).
