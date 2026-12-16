# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.


**Kvarovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 16 | [KRUPANJ-ENEMY-FIRE-SOUND](#krupanj-enemy-fire-sound) | U Krupnju se ne čuje pucanje neprijatelja | Claude | 📋 TODO |
| 17 | [NERETVA-ENEMY-VARIETY](#neretva-enemy-variety) | U Neretvi su svi četnici isti: dodati različite neprijatelje | Claude | 📋 TODO |

**Ideje za probu**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 15 | [NERETVA-SELECTIVE-COLOR](#neretva-selective-color) | Probni crno-beli ambijent Neretve sa akterima u boji | — | 📋 TODO |
Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="neretva-enemy-variety"></a>
## NERETVA-ENEMY-VARIETY · Različiti neprijatelji u Neretvi

U [Neretvi](http://localhost:8080/#neretva) su svi četnici isti (vlasnik). Treba dodati različite neprijatelje.

<a id="neretva-selective-color"></a>
## NERETVA-SELECTIVE-COLOR · Probni izgled Neretve

Za eventualni nastavak probe [selektivne boje](ART.md#pozadine-i-scene), polazni uzor je [probni kadar prve etape](../assets/images/background/neretva-proba/kadar.webp), sa [novim crtežom i metapodacima](../assets/images/background/neretva-proba/README.md). Preostaje pripremiti ostale etape i povezati zaseban izbor kompletnog izgleda uz sačuvan prikaz u boji za poređenje; probu ne postavljati automatski kao podrazumevani izgled.

Ulazi: [Main](../scenes/neretva/Main.js), [Battlefield](../scenes/neretva/Battlefield.js) i [Cover](../core/objects/Cover.js). Proveriti obe borbene etape i prelaz preko mosta, čitljivost figura i pogodaka na računaru i telefonu, uz iste komande, mere i ponašanje u oba izgleda.

<a id="krupanj-enemy-fire-sound"></a>
## KRUPANJ-ENEMY-FIRE-SOUND · Pucanje neprijatelja u Krupnju

U [Krupnju](http://localhost:8080/#krupanj) se ne čuje kad neprijatelj puca (vlasnik). Uzrok još nije istražen.
