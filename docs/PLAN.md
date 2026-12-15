# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [QA-MOBILE-ALL](#qa-mobile-all) | Proveriti i osposobiti sve igre za upotrebu i igranje na mobilnom | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="qa-mobile-all"></a>
### QA-MOBILE-ALL · Sve igre upotrebljive i igrive na mobilnom

Claude proverava sve 2D i 3D igre iz [spiska igara](../games.js) i otklanja prepreke zbog kojih neka igra nije upotrebljiva ili igriva na telefonu. Uspešno učitavanje samo po sebi nije dovoljna provera.

- [ ] Svaku igru odigrati dodirom do pobede ili poraza u emulaciji telefona (bot ili `npm run probe`, uz vlasnikovo odobrenje pregledača), uz više istovremenih dodira gde ih igra traži, i popraviti šta zapne.
