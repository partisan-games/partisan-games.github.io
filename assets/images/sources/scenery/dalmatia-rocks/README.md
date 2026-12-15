# Više stena u Dalmaciji

Vlasnik je tražio više stvarnih stena u sceni, uz prethodno zadatu štednju trouglova. Duž trase dodato je 498 svetlih krečnjačkih stena u nepravilnim grupama, sa većim vodećim stenama i manjim pratećim komadima. Grupe se vide već sa starta, a ostale prate obode puta i padine. Krošnje po poslednjem vlasnikovom izboru imaju prigušenu sivomaslinastu boju; materijali terena i blagi kolotrazi ostaju prihvaćeni.

## Priprema u sceni

`rockOutcrops()` u `scenes/dalmatia/nature.js` priprema jedan oblik od 20 trouglova na osnovu postojećeg tipa `IcosahedronGeometry`, sa spljoštenim dnom i blagom nepravilnošću bočnih ravni. Postojeće svetske površine nisu prepravljane. Oblik i jedan Lambert materijal koriste sve instance; `growthPatches()` ih deli u 25 prostornih grupa po postojećoj mreži od 128 m, radi odbacivanja onoga što kamera ne vidi.

Materijal deli isti objekat teksture `terrain/rocks.jpg` sa postojećim materijalom tla, preko `surface.userData.stoneMap`. Nema novog crteža, preuzimanja slike ni zasebne GPU teksture. Nove stene primaju senke, a ne dodaju sopstveni prolaz bacanja senki.

Raspored ima sopstveno seme 19430918, bez promene postojećeg rasporeda rastinja. Centri grupa polaze na 28 m trase i ponavljaju se na 44 m sa obe strane. Prve grupe stoje bliže putu; kasnije se neke penju po padinama. Vodeće stene su projektovane širine 4,5–7 m, prateće 1,8–4,2 m, uz nepravilnu geometriju i delimično ukopavanje. Donja osnova se spušta prema najnižem od pet uzoraka okolnog tla, da kamen ne lebdi na nagibu.

Ostavlja se najmanje 6 m od ose puta plus konzervativni poluprečnik stene. Raspored poštuje postojeće praznine oko orijentira, starta, štaba, zaseda, topa i ratnih tragova; isključeni su pašnjaci i blizina suhozida. Stene su vizuelna scenografija van prolaza, bez novih fizičkih tela. Put, prepreke koje igra već ima, sudari, upravljanje, snaga i balans nisu menjani.

## Trošak i provera

[verification.json](verification.json) poredi isti raspored scene i iste kamere. Hash položaja, indeksa i broja instanci svih ranijih mreža potpuno je isti. Cela pripremljena scena dobila je 9.960 trouglova kroz nove instance, oko 2,1%; skriveni delovi su uključeni u taj zbir. U jednom trenutku crta se samo vidljivi deo.

| Kadar | Trouglovi pre | Trouglovi posle | Dodatna crtanja |
|---|---:|---:|---:|
| Početak | 74.823 | 76.183 | 4 |
| Četvrtina trase | 65.936 | 67.496 | 3 |
| Polovina trase | 72.664 | 74.364 | 5 |
| 80% trase | 63.971 | 65.711 | 4 |
| Pred štabom | 35.190 | 35.830 | 1 |

To je približno 1,8–2,7% više trouglova u pregledanim kadrovima, ne merenje brzine uređaja. Pregledani su isti izdvojeni pogledi 1200 × 750, kratko stvarno ubrzavanje i dodirni prikaz 844 × 390. Nema prijavljenih JavaScript ili shader grešaka. ESLint za tri izmenjena programska fajla prolazi. Cela trasa i unit testovi nisu pokretani ovom doradom.

Radni snimci i probe su u `test-results/dalmatia-art-review/materials/`, sa prefiksima `rocks-before`, `rocks-final` i pregledom `rocks-final-review.png`. `home-screenshot.png` čuva stvarni snimak za posebno odobreno osvežavanje naslovne: 600 × 375, Lanczos, WebP kvalitet 90/metod 6. [source.json](source.json) sadrži hashove fajlova, teksture i završnog snimka, a oznaka verzije u `index.html` prati izlazni hash.
