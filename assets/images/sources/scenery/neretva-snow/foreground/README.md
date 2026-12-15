# Vidljiv sneg u prvom planu

Vlasnik je izričito tražio da se sneg vidi u prvom planu, a ne samo na udaljenim planinama. U oba borbena pogleda nacrtane su široke nepravilne snežne površine do donje ivice slike, sa otkrivenom zemljom, travom i kamenjem između njih. Kod mosta sneg prekriva delove bliže obale i puta; sama konstrukcija i putanja prelaska zadržavaju prethodni crtež.

Tri crteža napravljena su ugrađenim `image_gen` alatom prema postojećim pozadinama sa snegom na planinama. [prompts.json](prompts.json) čuva tačne zahteve, [generation.json](generation.json) poreklo, `generated/` sirove izlaze, a `before/` prethodne slike sa hashovima u [before.json](before.json).

Iz korena projekta pokrenuti `python -B assets/images/sources/scenery/neretva-snow/foreground/prepare.py`. Postupak koristi postojeće izdvajanje generatorovog snega iz roditeljskog `prepare.py`: modalna mreža 2 × 2, najviše 16 nijansi, PNG izvor i WebP kvalitet 90/metod 6. Menja se oblast izdvajanja: tlo ispod obrisa borbenih padina i bliža obala sa putem kod mosta. To su selekcione maske generisanog crteža, ne programski nacrtan sneg. Svi pikseli izvan konačnih maski ostaju identični ulaznom PNG-u. WebP se ponovo kodira sa gubicima.

Prepisivanje nezavisno izmenjenih izlaza sprečavaju hashovi. Roditeljski postupak za planine namerno odbija da pregazi ovu noviju doradu; za konačne slike koristi se ovaj postupak. [preparation.json](preparation.json) navodi ulazne i izlazne hashove, veličine i broj dodatih snežnih piksela. Konačne maske su uz ovaj dokument.

Sva tri kadra vizuelno su pregledana sa likovima u 1280 × 720 i 1024 × 768; sneg se jasno vidi do donje ivice, a položaji i figure ostaju čitljivi. Nekoliko protivnika namenski je podignuto u pozu nišanjenja radi pregleda. Snimci `foreground-after-*` i kontaktni pregled `foreground-review.png` su u `test-results/neretva-snow/`. Nije odigrana cela partija i nisu pokretani unit testovi. Nema prijavljenih JavaScript grešaka. Kod scene i gameplay nisu menjani.
