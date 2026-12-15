# Hotchkiss H35: tri AO mape od 512 px

Vlasnik je zatražio smanjenje tri mape senčenja, uz iste bojene teksture i geometriju, i odabrao pripremu bez pregledača. Ovo je tehnička priprema postojećih podataka; nema novog crtanja.

## Postupak

```
python -B assets/images/sources/vehicles/hotchkiss-h35-ao-512/prepare.py
```

Skript menja samo `ao-clean-body.webp`, `ao-clean-running-gear.webp` i `ao-clean-turret.webp` u `assets/models/tank/hotchkiss-h35/`. Oba registrovana GLB izgleda upućuju na ista tri spoljašnja fajla. GLB-ovi, njihove putanje, geometrija, UV, materijali, gusenice i sve slike boje ostaju potpuno isti.

Tačni prethodni WebP fajlovi od 1024 px i raniji `art.json` sačuvani su u `assets/models/tank/hotchkiss-h35/art-source/ao-1024/`. Izvorni PNG rezultati pečenja ostaju na 1024 px. Mape se smanjuju Lanczos filtrom u izvornim vrednostima podataka, bez promene prostora boje. Za manje WebP kodiranje bira se najmanji fajl čije maksimalno odstupanje svakog kanala od umanjene ulazne slike ne prelazi 12/255, prema projektnom postupku za mape senčenja. U sva tri slučaja izabran je kvalitet 95; stvarno najveće odstupanje je 10, 10 i 8, a prosečno po kanalu manje od 0,53/255. Mape su potpuno neprovidne.

Pri ponavljanju skript polazi od sačuvanih 1024px WebP izvornika, pa nema uzastopnog gubitnog kodiranja. Prepisivanje nepoznatog novog AO crteža prekida se proverom otiska. Za ponavljanje prvobitnog `pixel-paint-glb.py` postupka vratiti sačuvane 1024px AO WebP izvornike na radne putanje pre crtanja, da ulaz senčenja ostane isti; ovu pripremu primeniti poslednju. Ne precrtavati bojene mape radi smanjenja AO resursa.

## Rezultat i granice provere

- Tri AO fajla zajedno: 104.038 → 77.286 bajtova, približno 25,7% manje.
- RGBA sa punim mip nizom: 12.582.912 bajtova manje po učitanom izgledu, tačno 12 MiB u toj proceni.
- Podrazumevani pixel art ima tri albeda od 256 px, tri AO mape od 512 px i gusenicu 32 × 64: približno 5,01 MiB RGBA sa mip nivoima, umesto 17,01 MiB.
- Izvorni izgled zadržava svoja tri albeda od 1024 px i sada deli manje AO mape: približno 20,01 MiB, umesto 32,01 MiB. Smanjenje njegovih bojenih mapa ostaje zaseban posao.

Veličine WebP fajlova su izmerene; RGBA memorija je izračunata uz četiri bajta po pikselu i pune mip nivoe, nije merenje FPS-a. [preparation.json](preparation.json) čuva otiske, veličine, granice odstupanja i obe varijante. Proverena je potpuna bajtovska jednakost oba GLB-a, svih bojenih mapa, gusenice, francuskog izvornika i PNG mastera. Pregledač, snimci i renderi nisu pokretani; izgled posle umanjenja nije vizuelno potvrđen.
