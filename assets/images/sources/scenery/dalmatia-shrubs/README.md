# Lisnato žbunje Dalmacije

Vlasnik je primetio da je žbunje suviše uglasto i geometrijsko. Pune poligonalne grudve zamenjene su sa tri ukrštene lisnate ravni, nejednakih širina, visina, blagih nagiba i pomaka. Prirodniji obris daju stvarni izrezi lišća, umesto stranica ikosaedra. Jedan žbun sada ima 6 umesto 20 trouglova.

## Izvori i priprema

Koristi se neizmenjena providna tekstura materijala `oakblaetter` iz postojećeg `assets/models/nature/trees/oak.glb`, dimenzija 128 × 128. `shrubMaterial()` u `scenes/dalmatia/nature.js` uzima istu mapu iz već učitanog modela. Nema nove generisane slike, preuzimanja resursa ili zasebne GPU teksture. [source.json](source.json) čuva hash izvornog GLB-a i programskog fajla pre i posle dorade.

Tri ravni pripremaju se jednom i spajaju u zajednički oblik, koji postojeće instance dele. Lambert materijal ima obostrani prikaz, alpha-test 0,5 i uključen upis dubine; ne koristi providno pretapanje niti sortiranje. Lisnati detalj ima 0,35 izvorne zasićenosti i prigušen ton 0,70 / 0,75 / 0,61. Boje instanci su svetlije neutralne nijanse da tekstura ne postane dvostruko zatamnjena starom bojom zelenih grudvi.

Broj, položaji, razmere i prostorne grupe žbunja ostaju isti. Trava, stene, krošnje, teren, prolazi i fizika nisu menjani.

## Provera i trošak

[verification.json](verification.json) poredi isti raspored scene. Hash položaja, indeksa i broja instanci svih mreža osim žbunja potpuno je isti. U ovom rasporedu postoji 1.245 žbunova; smanjenje sa 20 na 6 trouglova štedi 17.430 trouglova cele pripremljene scene. Broj mreža i crtanja ostaje isti.

| Kadar | Trouglovi pre | Trouglovi posle | Crtanja pre i posle |
|---|---:|---:|---:|
| Početak | 69.924 | 67.460 | 52 |
| Četvrtina trase | 54.821 | 51.923 | 50 |
| Polovina trase | 77.369 | 73.757 | 75 |
| 80% trase | 70.644 | 67.704 | 59 |
| Pred štabom | 40.852 | 40.068 | 25 |

To je 70% manje geometrije samog žbunja. Alpha-test sada crta izrezane listove, pa manji broj trouglova sam po sebi nije dokaz boljeg vremena kadra. Upoređeno je pet izdvojenih pogleda u 1200 × 750; dodatno je pregledano kratko stvarno ubrzavanje i dodirni prikaz 844 × 390, bez prijavljenih JavaScript ili shader grešaka. ESLint za `nature.js` prolazi. Cela trasa, unit testovi i brzina na pravom telefonu nisu proveravani ovom doradom.

Radni snimci i probe su u `test-results/dalmatia-art-review/materials/`, sa prefiksima `shrubs-before` i `shrubs-after` i pregledom `shrubs-comparison.png`. `home-screenshot.png` je stvarni snimak za prethodno odobreno osvežavanje naslovne, umanjen na 600 × 375 Lanczos filtrom i sačuvan kao WebP kvalitet 90/metod 6. Završni hashovi su u [source.json](source.json).
