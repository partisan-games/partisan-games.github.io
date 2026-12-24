---
name: visual-bug
description: "Vodi prijavljenu grešku u izgledu u Partisan Games, kao točak koji trepće, deo koji štrči, rupu u modelu ili pogrešnu boju: ponavljanje greške u katalogu probom, uzrok, ispravku i dokaz istim snimcima. Koristi kad vlasnik javi da nešto u igri ili katalogu ne izgleda kako treba, i za svaku proveru izgleda snimcima; ne za doradu kadra i atmosfere nivoa (final-touch) ni za precrtavanje tekstura."
---

# Greška u izgledu

Ispravka se javlja tek kad isti snimci na kojima se greška videla pokažu da je nema; pretpostavljen uzrok se ne javlja kao nalaz.

## Pre pregledača

0. Uzrok se prvo traži u kodu (vlasnik): kako se deo pravi, postavlja i pomera; pregledač dolazi tek kad kod ne odgovori.
1. Kad se izmena od malopre ne vidi, prvo važi [stara stranica](../../../docs/TESTING.md#granice-provera).
2. Ono što se dâ izmeriti meri se bez pregledača ([snimci](../../../docs/DOCS.md#rad-agenata)); česte greške modela su u [obradi 3D modela](../../../docs/OBRADA-3D.md#česte-greške-preuzetih-modela).
3. Pregledač i snimci idu po [dozvolama](../../../docs/DOCS.md#rad-agenata); dozvola za proveru važi i za ponovljenu probu posle popravke.

## Ponavljanje u katalogu

Grešku ponovi na priči modela u katalogu, ne u celoj igri, osim kad je vezana za nivo. Adresu daje `addressOf` iz [catalog.js](../../../catalog/catalog.js), a zamke probe su u [Smoke i probe](../../../docs/TESTING.md#smoke-i-probe):

```
npm run probe -- catalog/3d/<grupa>/<model> click:[data-texture] click:[data-state="move"] wait:1500 shot:bez-teksture-voznja drag:<dx>,0 shot:bok
```

Uglovi (vlasnik): bez teksture (`click:[data-texture]`), u pokretu (`data-state`), sa strane (`drag` okreće kameru kataloga za `dx` piksela), u nekoliko snimaka, jer treptanje jedan kadar ne hvata. Snimke umanji pre gledanja i čuvaj korake: ista lista biće dokaz posle ispravke.

## Ispravka i dokaz

- Kada se pri okretanju kupole „cepa tekstura”, proveri pripadnost trouglova kupoli i trupu, osu ležišta i roditelje oznaka. Snimi početni položaj, okretanje ulevo, udesno i unazad, iz istog kosog pogleda na krov. [Primer Panzer I](../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće) imao je ploče trupa u kupoli i pomerenu osu.
- Pri poređenju pre i posle izvoza poredi trouglove u prostoru modela zajedno s UV i materijalom. Draco može promeniti redosled temena i ciklično poređati uglove trougla. Toleranciju veži za kvantizaciju izvoza, uz proveru početnog položaja cevi i oznaka.
- Za likove postavi istu fazu istog klipa i isti izgled na obe mreže. Uporedi lice, šake i pregibe odeće u mirovanju i u pozama koje igra koristi, posebno u hodu i čučnju.
- Za prekidač teksture sačekaj da varijacija bude spremna, pa proveri sva tri prikaza iz istog kadra. Slika treba da nestane pri isključenju i da se posle ponovnog uključenja vrati isti izgled. Za projektovane teksture prati i [pravilo o uniformama šejdera](../../../docs/OBRADA-3D.md#model-sa-slikom-viđen-bez-nje).

- Uzrok imenuj tačno i ispravi u izvoru (skript, pa ponovo izvoz), ne krpi jedan fajl; zajednički kod dobija test koji bez ispravke pada.
- Ponovi istu probu i uporedi snimke istog pogleda pre i posle; izmena koja menja nešto netraženo vraća se.
- Nova tehnika ili greška upisuje se u [obradu 3D modela](../../../docs/OBRADA-3D.md) u istom prolazu.
