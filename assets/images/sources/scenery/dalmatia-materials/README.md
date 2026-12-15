# Materijali Dalmacije bez dodatne geometrije

Ovaj zapis i poređenja odnose se na doradu materijala. Naknadno dodate nepokretne vizuelne stene i njihov zaseban trošak dokumentovani su u [dalmatia-rocks](../dalmatia-rocks/README.md).

Šire krečnjačke površine jasnije se odvajaju od travnatih udolina, a blagi kolotrazi nešto su čitljiviji u daljini. Krošnje po poslednjem vlasnikovom izboru imaju prigušenu sivomaslinastu boju. Dorade ne dodaju trouglove.

## Priprema

Nema novih crteža, modela ni tekstura. Postojeće `terrain/rocks.jpg` i `terrain/grass.jpg` ostaju neizmenjene. [source.json](source.json) čuva njihove hashove, početne hashove tri pregledana materijalna fajla, završne hashove četiri izmenjena fajla i rezultate kratkog pregleda.

- `scenes/dalmatia/terrain.js`: šire izlaganje kamena računa se pri pripremi postojećih temena iz `patches(x + 180, z - 470, 24)`, sa prelazom 0,28–0,68. Postojeći `grassCover` množi se sa `1 − exposure × 0,2`, a postojeća boja temena sa `0,86 + exposure × 0,24`. Svetske koordinate zajedničke su susednim pločama. Pozicije, normale, indeksi i visina tla nisu menjani; nema dodatnog atributa.
- `scenes/dalmatia/groundMaterial.js`: postojeća četiri uzorkovanja slika ostaju četiri; fina i šira kamena slika mešaju se sa 0,28 umesto 0,35, uz 0,46 detalja prema neutralnom kamenom tonu. Krupne razlike boje dolaze iz temena, bez novih čitanja tekstura ili računanja šuma po pikselu.
- `scenes/dalmatia/nature.js`: po vlasnikovom izboru koristi se prigušen lokalni materijal `oakblaetter`, sa 0,30 izvorne zasićenosti i tonom 0,52 / 0,57 / 0,46 nakon bojenja osnovne površine. Tekstura, alfa izrez, deblo, instance i svi drugi potrošači hrasta ostaju isti.
- `scenes/dalmatia/road.js`: samo nacrtana tekstura menja mekoću kolotraga sa 0,25 na 0,29 m i najveću neprozirnost sa 0,40 na 0,48. RGB je 76/73/62. Razmak tragova 0,95 m, mreža puta, njegova širina, trasa, visine i sudari ostaju isti.

## Provera

[verification.json](verification.json) čuva poređenje uz isti generator slučajnih brojeva i iste izdvojene kamere. Hash položaja temena, indeksa i broja instanci potpuno je isti pre i posle. Svih 1.352 mreža i 464.643 trougla sa uračunatim instancama u celoj pripremljenoj sceni ostaju isti; taj zbir uključuje i skrivene delove, nije broj po kadru.

| Kadar | Trouglovi pre i posle | Crtanja pre i posle |
|---|---:|---:|
| Početak | 74.823 | 48 |
| Četvrtina trase | 65.936 | 52 |
| Polovina trase | 72.664 | 72 |
| 80% trase | 63.971 | 53 |
| Pred štabom | 35.190 | 23 |

Kadrovi su izdvojeni pregledi kamere u 1200 × 750, ne dokaz vožnje cele trase. Posebno je pregledano 2,4 sekunde stvarnog ubrzavanja i dodirni prikaz 844 × 390. Nema prijavljenih JavaScript ili shader grešaka. ESLint za četiri izmenjena fajla prolazi. Unit testovi, cela partija i brzina na stvarnom telefonu nisu proveravani. Fizika, upravljanje, masa, snaga, protivnici i balans nisu menjani.

Radni snimci i skripte su u `test-results/dalmatia-art-review/materials/`, uključujući `final-comparison.png`, `gameplay.png` i `phone.png`. Vlasnik je posebno odobrio zamenu slike na naslovnoj. `home-screenshot.png` čuva stvarni snimak posle 2,4 sekunde ubrzavanja; umanjen je Lanczos filtrom na 600 × 375 i sačuvan kao WebP kvalitet 90/metod 6 u `assets/images/scenes/dalmatia.webp`. Njegov SHA-256 i postupak su u [source.json](source.json), a prvih deset znakova hasha čini oznaku verzije u `index.html`.
