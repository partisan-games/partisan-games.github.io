# Oznake na partizanskim kapama

Nacrtana zajednička petokraka registrovana je na pet postojećih 2D atlasa. Na najmanjim kapama koristi se crvena tačkica iz njenog središta. Ostatak crteža, geometrija ćelija i alfa ostaju identični originalima.

- `generation.json`: zahtev generatoru i konačni hashovi.
- `generated-star.png`: izvorni rezultat; `badge.png`: pripremljena oznaka bez neželjenog providnog sjaja.
- `originals/`: tačne polazne slike pre dodavanja oznaka.
- `marks.json`: pregledani položaji za sve poze, uključujući ručne ispravke pognutih glava, podignutih ruku i pada.
- Položaji se mere i pregledaju ručno prema stvarnoj prednjoj strani kape; automatsko prepoznavanje obrisa nije deo pripreme.

Posle ponovne pripreme jednog od polaznih atlasa pokrenuti iz korena projekta:

```sh
python -B assets/images/sources/partizani/cap-stars/prepare.py
```

Priprema prihvata samo poznati original ili prethodni rezultat, proverava neizmenjenu alfu i identične piksele van maski, pa čuva lossless WebP. Ako se promenio osnovni crtež, prvo ponovo pregledati položaje; ne forsirati stare koordinate. Ova zajednička priprema ne menja oznake bombaša, trkača, puškomitraljesca i zastavnika; zastavnik ima zasebnu [ciljanu doradu kape](../bearer-cap-cleanup/generation.json). Oznaka sme stajati samo napred, na sredini prednje strane kape. To nije sredina vidljivog obrisa kape: ako se stvarno mesto oznake ne vidi zbog perspektive ili zaklona, taj kadar ostaje bez nje. Ne premeštati je na bočnu stranu, teme ili pozadinu radi vidljivosti. Svaku pozu pregledati zasebno; automatsko poklapanje kape nije potvrda mesta oznake. Italijanski kadrovi zajedničkog atlasa minobacača ostaju netaknuti.

Kurir ima ukupno 22 prednje oznake; novi mirni idle ima petokraku 5 × 5 px na fiksnom mestu (143, 64) u sva četiri kadra, dok ostale podržane poze imaju male prednje tačkice. Šest poza sa nejasnom ili zaklonjenom sredinom prednje strane ostaje bez dodatne oznake. Njegova polazna slika za ovaj prolaz je [registrovani atlas novog idle crteža](../courier-idle/registered-base.webp), a ne prvobitni par skokovitih poza. Strelac i njegova stojeća dopuna imaju prazne spiskove dodataka, tako da priprema čuva njihove izvorne prednje oznake. Završne poze nosača i minobacačke posade sa zaklonjenim prednjim delom kape takođe nemaju dodatak. Posada topa zadržava prethodni raspored oznaka.

Originalni Bombaš ima zasebno [čišćenje sive kape](../grenadier-cap-cleanup/generation.json): u njegovom profilu nema prisilno dodate oznake. Ovaj zajednički postupak ga ne prepravlja.
