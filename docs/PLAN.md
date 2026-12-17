# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 1 | [KAT-LAKI-MODELI](#kat-laki-modeli) | Automatski odbiti lakši model nivoa koji nema dostupnu stavku u katalogu | 📋 TODO |
| 2 | [WW2-MREZE](#ww2-mreze) | Smanji najteže modele iz WW2 igara redom | ⏸ Pauzirano posle Danice |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="kat-laki-modeli"></a>
## KAT-LAKI-MODELI · Obavezna provera pre ulaska u nivo

Pravilo je već upisano u [katalog](KATALOG.md#lakši-model-prvo-u-katalog). Predlog sprovođenja proveravan je na reviziji `04fc1fb5` i postojećim izmenama radne kopije. Sadašnji [test pokrivenosti](../tests/unit/catalog/catalogCoverage.test.js#L98) poredi module, pa dva modela iz istog modula mogu proći sa jednom pričom. [CI](../.github/workflows/ci.yml) već pokreće `npm test`.

1. [ ] Popiši lakše mreže povezane sa nivoima i njihove javne stavke, uključujući modele za daljinu i modele koje igra koristi na svim udaljenostima. Prođi kroz zajedničke opise, odložena učitavanja i starije nazive kao `light.glb` i `model-far.glb`. Gde ista mreža nema javnu stavku, prvo je dodaj ili ukloni njenu vezu iz nivoa.
2. [ ] U zajedničkom opisu označi lakšu mrežu i poveži je sa ID-jem stavke koja je prikazuje. Izvedi popis kataloških putanja iz stvarnih priča i njihovih opisa, uz postojeći [generator indeksa](../scripts/catalogIndex.js). Nivo treba da koristi taj registrovani opis i istu normalizovanu putanju do GLB, FBX ili OBJ fajla. Dodaj proveru novih sirovih putanja do lakših resursa u kodu nivoa i zajedničkim učitavačima. Ime fajla koristi kao pomoć pri pronalaženju, uz izričitu oznaku u opisu modela.
3. [ ] Dodaj proveru u `npm test` i zahtevaj prolazak postojećeg CI posla pre spajanja. Provera pada ako se ukloni ili sakrije stavka, ako njen pregled pokazuje drugi fajl, ako putanja nedostaje ili ako nivo zaobiđe zajednički opis. Dokaži negativan slučaj na [Kukuruzu](../pages/catalog.html#3d/kukuruz), koji koristi lakšu mrežu na svim udaljenostima, i na zasebnom modelu za daljinu, pa potvrdi da njihove ispravne stavke i postojeći nivoi prolaze. Provera se izvršava van igre.

<a id="ww2-mreze"></a>
## WW2-MREZE · Smanjenje najtežih mreža

Preostali redosled je SS strelac, SS oficir, brvnara, Mira, B-24 Liberator, Kübelwagen s krovom i Junkers Ju 52. Kreni od važećih fajlova u `assets/models/`. Uporedi varijante sa originalom u katalogu, proveri pokretne delove i upotrebu u igri. Posle svakog modela pošalji ishod sa kataloškim linkom i stani do odobrenja za sledeći model (vlasnik).
