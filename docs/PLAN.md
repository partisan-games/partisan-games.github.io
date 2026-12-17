# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.


**Arhitektura**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 19 | [HEIGHTFIELD-GROUND](#heightfield-ground) | Jedan teren iz funkcije visine, sa teksturom i mešanjem tla | Claude | 🔄 U TOKU |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="heightfield-ground"></a>
## HEIGHTFIELD-GROUND · Jedan teren iz funkcije visine

Tri stvari se ponavljaju u igrama sa 3D terenom:

- **Mreža terena iz funkcije visine** (mreža tačaka, visina, normale, senka): Drvar ([terrain.js](../scenes/drvar/terrain.js)), Kraljevo ([valley.js](../scenes/kraljevo/valley.js)), Ratweek ([landscape.js](../scenes/ratweek/landscape.js)), Rajlovac ([airfieldMarkings.js](../scenes/rajlovac/airfieldMarkings.js)), Dalmacija ([nature.js](../scenes/dalmatia/nature.js), [terrain.js](../scenes/dalmatia/terrain.js)), Jablanica ([Canyon.js](../scenes/jablanica/Canyon.js)) i Oštrelj ([world.js](../scenes/ostrelj/world.js) `ground`). Kvadrati bez šava, sa normalama iz same funkcije visine, postoje u Oštrelju i Dalmaciji.
- **Tekstura tla** (sRGB, filtri, anizotropija) u osam igara, i **mešanje slojeva tla u shaderu** (`onBeforeCompile`) pet puta: Rajlovac, Oštrelj ([groundMaterial.js](../scenes/ostrelj/groundMaterial.js)), Kraljevo, Dalmacija ([groundMaterial.js](../scenes/dalmatia/groundMaterial.js)) i Jablanica.
- **Šum za mrlje tla**: zajednički je u [noise.js](../core/utils/noise.js) (Dalmacija, Rajlovac, Kraljevo); Napad Nemaca ([Meadow.js](../scenes/german-advance/Meadow.js)) ima isti šum sa drugim konstantama, pa bi prelazak promenio raspored mrlja na pozadini.

1. [x] [heightfield.js](../core3d/terrain/heightfield.js): mreža i kvadrati bez šava iz `height(x, z)`; koriste ga Oštrelj, Ratweek, livade Dalmacije i oznake piste Rajlovca. Drvar, Kraljevo (nejednak razmak tačaka), Jablanica, kvadrati Dalmacije (visine iz niza) i teren Rajlovca grade mrežu drugačije i ostaju svoji.
2. [x] Tekstura tla: `groundTexture` u [helpers.js](../core3d/helpers.js), u svih sedam igara.
2a. [ ] Jedan materijal tla sa slojevima (zemlja, kamen po nagibu) u `core3d/terrain/`.
3. [x] Šum u [noise.js](../core/utils/noise.js); Napad Nemaca čeka odluku vlasnika o promeni rasporeda mrlja.
4. [x] Prebaciti igre jednu po jednu; slike pre i posle ([visual-bug](../.agents/skills/visual-bug/SKILL.md), po odobrenju) potvrđuju da teren izgleda isto.
