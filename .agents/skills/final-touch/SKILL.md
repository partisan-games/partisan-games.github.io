---
name: final-touch
description: "Doteruje završni art i dizajn postojećeg 2D ili 3D nivoa u Partisan Games. Koristi za sklad scene, kadriranje, čitljivost cilja i aktera, svetlo, materijale, tragove ratnog razaranja i završnu optimizaciju nivoa."
---

# Završna dorada nivoa

[Drvar](../../../docs/ART.md#završna-dorada-3d-scene) je uzor postupka. U njemu su zid i saborac dali prvi plan, ruševina je postala orijentir, a otvoreno nebo ostavilo dovoljno mesta da se desant jasno vidi. U novom nivou pronađi njegov glavni motiv i paletu prema mestu i dobu dana.

## Pregled scene

- Kreni od uobičajenog pogleda igrača i stvarne veličine prikaza. U 3D proveri početnu poziciju, visinu kamere i glavne pravce pogleda. U 2D proveri kako se akteri, teren i pozadina uklapaju u prvom ekranu i pri pomeranju kamere.
- Izaberi kadar u kome se vide cilj, bitni akteri i put kojim igrač ide ili prvo mesto na koje treba da obrati pažnju. Odredi šta privlači pogled, šta daje meru prostora i gde treba ostaviti slobodan prostor za kretanje ili radnju. Proveri kadar i u trenutku najveće gužve.
- Iskoristi postojeći art i prepoznatljive objekte. Doteraj prvi plan, orijentir i pozadinu bojom, svetlom, senkom i izmaglicom gde odgovara. Efekti prašine, dima i magle imaju smisla tamo gde čuvaju čitljivost važnih delova scene. Uskladi razmeru, oštrinu i količinu detalja materijala na susednim površinama.
- Pri izboru ili doradi nemačkih boraca, posada i tela poginulih koristi [mapu uniformi](../../../docs/ART.md#mapa-uniformi) za mesto, period, ulogu i čin. Projektni art je likovni uzor; oficirske detalje ne prenositi na običnog vojnika. Nove reference dopunjuju postojeći unos uniforme prema [pravilima mape](../../../docs/ART.md#pravila-mape).

## Likovni stil 3D scene

Posmatraj aktere, teren, objekte, nebo i efekte zajedno, iz stvarnog pogleda igrača. Prikaz je prirodan, bez kontura i stripovskog senčenja, prema [završnoj doradi](../../../docs/ART.md#završna-dorada-3d-scene). Kadar nose svetlo, senke, izmaglica i tlo:

- Atmosfera: doba dana i vremenske prilike biraju se za mesto, a zajedničke vrednosti imaju jedan izvor ([jutro](../../../core3d/morning.js)). Magla i domet pogleda postavljaju se zajedno, prema [završnoj doradi](../../../docs/ART.md#završna-dorada-3d-scene).
- Svetlo: usmereno sunce prati igrača i baca senke na računaru, a telefon ih ne crta; opšte svetlo neba ostaje meko.
- Tlo: jedna ponovljena slika izgleda lažno. Koristi [pretapanje više slika tla](../../../docs/ART.md#završna-dorada-3d-scene) u jednom crtanju i slike tla bez pikselizacije pod kosim uglom. Novi art se ne naručuje; traži ga među postojećim slikama i modelima projekta.
- Za promenu izgleda koja se dâ uključiti parametrom (npr. `?outline=off`) daj vlasniku dve adrese za poređenje umesto izmene koda.

## Tragovi ratnog razaranja

U ratnim nivoima scenografijom pokaži šta je mesto pretrpelo.

- **Tragovi.** Prema mestu i trenutku radnje koristi tragove poput zapaljenih kuća i bunkera, okrnjenih zidova, čađi, oborenog crepa, prevrnutih vozila i olupina, tela poginulih saboraca i neprijatelja, tragova gusenica i kratera od bombi. Po potrebi dodaj i druge tragove primerene prizoru, poput polomljenog drveća, pokidanih ograda, razbijenih prozora ili rasute opreme. Koristi [postojeće rekvizite bojišta](../../../docs/ART.md#pali-borci-i-olupine) gde odgovaraju prizoru.
- **Raspored.** Rasporedi ih tako da se oštećenja čitaju kao deo istog događaja, a da igrač i dalje jasno vidi prolaze, zaklone, aktere i cilj.

## Dorada i provera

- Kreni od promene koja daje najveći vizuelni pomak u normalnom pogledu igrača. U Drvaru su položaj kamere, postojeća ruševina i odvojene boje svetla i daljine dali čitljiv kadar. Izmene položaja kamere ili objekata proveri uz prolaze, sudare, nišan i animacije. Promene pravila igre i interfejsa prate dogovoreni obim i [pravila projekta](../../../docs/DOCS.md).
- Proveri početni kadar, najgušći trenutak igre i završnicu u meri u kojoj ih dorada dotiče. Snimak praviš samo uz vlasnikovo odobrenje ([pravila rada](../../../docs/DOCS.md#rad-agenata)), a bez njega se oslanjaš na merenje i vlasnikovu povratnu informaciju. Odobren snimak praviš probom (`npm run probe -- <igra> --size=1200x750 shot`), umanjen pre pregleda, i porediš isti pogled pre i posle; ne skrivaj interfejs postavljanjem `visibility`, jer podređeni sloj sa sopstvenim `visibility: visible` tada ostaje i boji snimak.
- Precizno reci šta je provereno u stvarnoj igri, šta na izdvojenom prikazu i šta je potvrđeno tehničkim testom. Trajne usvojene likovne odluke upiši u [ART](../../../docs/ART.md).
- Na kraju dorade proveri aktuelnost snimka igre na naslovnoj i drugih slika koje je predstavljaju. Zastarele snimke osveži prema [pravilu za snimke ekrana](../../../docs/ART.md#snimci-ekrana-igara).

## Završna optimizacija nivoa

Kada su sve dorade nivoa gotove, optimizuj nivo kao poslednji korak. Pregledaj stvarni tok partije, naročito trenutak sa najviše aktera i efekata. Gde možeš da meriš u okviru pravila projekta, uporedi vreme kadra, pozive za iscrtavanje i zastoje pre i posle, u istom prizoru i sa istim podešavanjima.

Kreni od najvećeg utvrđenog troška, bilo da su to senke, efekti, ponovljeni modeli ili obrada aktera. `npm run mobile-check -- <igra>` daje broj crtanja i trouglova na telefonu. Provereni lekovi: lik se posle svog izgleda provlači kroz `optimizeGeometry`, nepokretan model dobija `mergeStill`, a magla skraćuje daljinu crtanja.

- **Isti delovi jednim crtanjem.** Mnogo pokretnih delova istog oblika i materijala, kao kamenje tvrđave u Jablanici, crta [InstancedParts](../../../core3d/assets/InstancedParts.js) jednim crtanjem, a svaki deo ostaje svoje telo fizike. Delovi moraju deliti isti primerak oblika (`geometry`), inače svaki dobija svoje crtanje.
- **Merenje po grupi.** Raspodelu po grupama meri proba: sakrij grupu, ponovo nacrtaj i uporedi `renderer.info.render.calls`. Ukupan broj iz `mobile-check` zavisi od trenutka partije, pa za poređenje pre i posle služi broj crtanja izmenjene grupe.
- **Redosled tačaka.** Učitani model se ne menja pre izgleda koji računaju na redosled njegovih tačaka ([učitavanje i resursi](../../../docs/ARHITEKTURA.md#učitavanje-i-resursi)).
- **Posle izmene.** Primeni promene koje čuvaju odobreni izgled i ponašanje nivoa, pa ponovo proveri mesto na kome si merio i prizore koje izmena dotiče. Zabeleži šta je optimizovano, merljivu korist gde je dostupna i šta još traži proveru vlasnika u igri.
