---
name: history-research
description: "Traži i beleži istorijske podatke za Partisan Games: naoružanje, municiju i bombe, boje i oznake vozila, uniforme, jedinice, istorijsku pozadinu igre ili nivoa (događaj, mesto, vreme i godišnje doba, protivnici, predeo), i stvarne mere i osobine mašina. Koristi kad rad traži istorijsku činjenicu ili vlasnik pita kako je nešto stvarno bilo; ne za balans igre."
---

# Istorijsko istraživanje

Pravila dokaza su u [istorijskoj vernosti](../../../docs/IGRE.md#istorijska-vernost), a zapisivanja u [DOCS](../../../docs/DOCS.md#kako-zapisujemo-znanje); ovde je redosled rada.

## Redosled

1. **Šta igra traži.** Balans igre (brzina, šteta, učestalost) ne traži izvor ([ARHITEKTURA](../../../docs/ARHITEKTURA.md#gradivni-blokovi)), a vlasnikova odluka koja odstupa od istorije, kao siva nemačka vozila, ne istražuje se ponovo.
2. **Prvo postojeće.** Pročitaj matično mesto teme iz [tabele znanja](../../../docs/DOCS.md#gde-pripada-znanje) i njegov indeks izvora pre nove pretrage. Za oružje partizana prvo [Oružje NOB](../../../docs/IGRE.md#oruzje-nob), za uniforme [mapu uniformi](../../../docs/ART.md#mapa-uniformi), za boje vozila [istorijsku boju](../../../docs/OBRADA-3D.md#istorijska-boja).
3. **Pretraga** po pravilima dokaza iz [istorijske vernosti](../../../docs/IGRE.md#istorijska-vernost); podatak bez izvora tretira se po [pravilu istorije](../../../docs/DOCS.md#rad-agenata).
4. **Zapis u istom prolazu**, u matično mesto teme, sa izvorom, kontekstom i ograničenjem; podatak za kod ide u JSON zapis sa `source`. Vlasniku se javlja zaključak i link na zapis.

## Pozadina igre ili nivoa

- **Lanac.** Pozadina se izvodi iz događaja redom koji daje [istorijska vernost](../../../docs/IGRE.md#istorijska-vernost), od glavnih izvora za bitke ka članku o konkretnom događaju i njegovoj literaturi.
- **Godišnje doba** iz datuma događaja određuje scenografiju i uniforme ([godišnja doba](../../../docs/IGRE.md#godišnja-doba-ratnih-ambijenata)).
- **Predeo** po [pejzažima mesta](../../../docs/IGRE.md#pejzaži-mesta); novo mesto dobija tamo svoj red, a fotografije idu u [references/ww2-yu](../../../docs/references/ww2-yu/).
- **Zapis** ide u odeljak istorije u README-u igre, kao u [Ratweeku](../../../scenes/ratweek/README.md#dolina-morave-septembar-1944): šta je potvrđeno u izvorima, sa linkom uz svaku tvrdnju, i šta nije utvrđeno, sa izvorom koji bi to rešio.
