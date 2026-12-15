# Tehničke dorade materijala aviona

Po vlasnikovom nalogu „popravljaj redom”, 2026-12-15. Koristi se postojeći art; ovde nema novog crteža niti promene istorijske šeme.

## Priprema

`python -B assets/images/sources/aircraft/material-review/prepare.py`

Skript čita **trenutni** model i menja samo navedene materijale. Ne vraća staru geometriju iz izvornika. Prvi ulaz čuva se uz svaki model kao `art-source/materials-before.glb`; postojeća kopija se ne prepisuje. Kopija služi samo poređenju i briše se kad ga vlasnik završi, jer nosi stare greške materijala. Zapis [preparation.json](preparation.json) sadrži otiske izlaza i provere očuvanja podataka. Privremeni izlaz se proverava pre zamene modela; istovremena promena ulaza prekida obradu.

- **Ju 87 B-2:** slika iz `emissiveTexture` prelazi u `baseColorTexture`, sa belim faktorom; emisija se uklanja, metalnost 0 i postojeća hrapavost 0,6 ostaju. Slika 64 × 64 prelazi iz PNG od 216 bajtova u bezgubitni WebP od 134 bajta, sa potpuno istim dekodiranim RGBA pikselima. Ponovo se koristi prostor slike u BIN-u, uz dopunu nulama; pomeraji i bajtovi geometrije ostaju isti. `EXT_texture_webp` pravilno registruje novi format.
- **Ju 88:** svih šest materijala dobija izričit `metallicFactor: 0`, prema postojećem postupku `glb-matte.py`. Četiri materijala bojenih površina (`Main_Wings`, `Secondary_Wing`, `Main_Plane_Body`, `Engine`) gube vezu sa pakovanom mapom metalnosti/hrapavosti i dobijaju hrapavost 0,9, kao već prihvaćen mat završni sloj Storcha. Dva materijala zastakljenja (`Front_Glass_Frame`, `Cockpit_frame_glass`) zadržavaju svoju mapu hrapavosti, približno 0,30. Sve slike, njihove pozicije, normale i UV ostaju iste; pakovane mape ostaju ugrađene, iako četiri više nisu u upotrebi. Ne čiste se usput da se sačuvaju njihove originalne pozicije i ostali podaci.
- **B-17:** README dokumentuje SketchUp poreklo, a `paint-vehicles.py` već ispravlja `Green_Medium` i `Medium_Gray`. Preostala četiri ravna materijala još nose autorove sRGB kanale direktno u linearnom polju: `material` (127,127,199), `Cristal_blanco_translcido` (244,244,255), `material_0` (224,224,199) i `Green_ZincChromate` (88,115,52). Njihovi RGB faktori pretvoreni su u linearni zapis, uz istu alfu; trup, podtrup, crna boja, sve slike i ostali parametri ostaju isti. Priprema prepoznaje već ispravljene vrednosti i ne pretvara ih dvaput.
- **La-5FN:** dokumentovani SketchUp izvoz već ima ispravljen trup u `GLB_COLOURS`; providni `material_2` bio je namerno izuzet jer staro opšte bojenje postavlja alfu na 1. Ovde se ispravlja samo njegov sRGB `(123,128,80)`, uz očuvanu alfu 0,45098. Svetla kamuflaža ostaje ista.
- **P-47:** dokumentovani SketchUp izvoz zadržao je sRGB sivu `(128,128,128)` u linearnom `Translucent_Glass_Gray`. Ispravljen je samo RGB, uz alfu 0,501961. Isti materijal deli i disk elise, zato nije pretvoren u plavo staklo niti mu je menjana providnost.
- **Me 262:** pet preostalih ravnih nijansi dokumentovanog SketchUp izvoza ispravljeno je u linearni zapis: `Burnt_Umber_1` `(7,3,2)`, `Color_007` `(58,58,58)`, `Color_003` `(170,170,170)`, `Color_002` `(198,198,198)` i `LightGray` `(169,169,169)`. Njihova alfa i hrapavost ostaju iste. Glavni crtež, donja slika i već plava kabina ostaju isti. Ispravka je dodata i izvornoj `me-262-pixel-art/prepare.py`, bez ponovnog izvoza geometrije ili slika u ovom prolazu.
- **Ju 87 lowpoly:** jedini `Windows`, beo sa alfom 0,99 i podrazumevanom hrapavošću 1, dobija postojeću plavosivu boju kabine Me 262 `(81,117,137)` i hrapavost 0,28. Alfa i sve ostale boje ostaju iste. To je lokalno usklađivanje izgleda stakla, ne tvrdnja da je autorov beli broj bio pogrešno kodiran. Odobreni Ju 87 lowpoly 2 nije menjan.

## Odobrena provera u katalogu

Vlasnik je izričito odobrio tri aviona, najviše dva snimka po modelu. Probe su pokrenute redom, bez paralelnih pregledača, u 900 × 650. Nema prijavljenih grešaka učitavanja. Sačuvani koraci:

```
node scripts/probe.js catalog/3d/avioni/junkers-ju-87-b-2 wait:700 shot:materials-ju87b2-before --size=900x650
node scripts/probe.js catalog/3d/avioni/junkers-ju-88 wait:700 shot:materials-ju88-before --size=900x650
node scripts/probe.js catalog/3d/avioni/north-american-p-51-mustang wait:700 shot:materials-p51-before --size=900x650
# posle pripreme:
node scripts/probe.js catalog/3d/avioni/junkers-ju-87-b-2 wait:700 shot:materials-ju87b2-after --size=900x650
node scripts/probe.js catalog/3d/avioni/junkers-ju-88 wait:700 shot:materials-ju88-after --size=900x650
node scripts/probe.js catalog/3d/avioni/north-american-p-51-mustang wait:700 drag:-100,90 wait:300 shot:materials-p51-review --size=900x650
```

Snimci su u `test-results/probe/`. Ju 87 B-2 sada prima osvetljenje po plohama; Ju 88 gubi jake metalne odsjaje trupa, a zadržava drugačiji završni sloj kabine. Položaji kamuflaže i oznaka ostaju isti. P-51 je u oba pregledana ugla srebrn sa naslikanim habanjem; nije ustanovljena jasna vizuelna greška koja bi opravdala brisanje njegovih mapa hrapavosti. **P-51 nije menjan.** Ova ograničena provera ne potvrđuje sve uglove ni stanja oštećenja.

## WebP izuzeci nisu kvar

`scripts/glb-textures-webp.py` izričito čuva format slike kada bi njegova WebP verzija bila veća. Pet preostalih JPEG slika prolazi taj izuzetak; prvobitni inventar ih je neopravdano svrstao u propuste pripreme. Ne prepisivati ih većim fajlovima niti prolaziti dodatno gubitno kodiranje samo radi nastavka imena:

| Model / slika | Postojeći JPEG | WebP postojećim postupkom |
|---|---:|---:|
| P-40 / 9 | 739 B | 866 B |
| P-40 / 11 | 794 B | 1218 B |
| C-47 / 2 | 1056 B | 1078 B |
| La-5FN / 0 | 6036 B | 15988 B |
| Me 262 B / 38 | 11818 B | 12758 B |

Ove slike su ostale neizmenjene. Bele osnove ispod mapa, namerno svetle donje površine i hrapavost kabine ne proglašavati greškom bez dodatnog dokaza.

## Druga odobrena grupa

Vlasnik je zatim odobrio B-17, Beaufighter, P-40, Hurricane i Jak-7, najviše dva snimka po modelu. Svaka proba je izvršena zasebno, u 900 × 650, bez grešaka učitavanja. Kataloški paneli privremeno su skriveni samo u otvorenoj stranici da ne zaklanjaju krila:

```
eval:document.querySelectorAll('.catalog-panel,.catalog-list,.site-header,.joystick,.button-container').forEach(e=>e.style.visibility='hidden')
```

Adrese su `catalog/3d/avioni/` sa nastavcima `boeing-b-17-flying-fortress`, `bristol-beaufighter`, `curtiss-p-40-warhawk`, `hawker-hurricane` i `yakovlev-yak-7`. Prvi kadar: navedeni `eval`, `wait:700`, `shot:materials-<ime>-before`. Kratka imena su `b17`, `beaufighter`, `p40`, `hurricane`, `yak7`.

B-17 je posle pripreme snimljen istim koracima kao `materials-b17-after`; sačuvani su trup, oznake i raspored boja, a promena je ograničena na navedene manje materijale. Drugi snimak preostala četiri modela koristi `wheel:-350 drag:75,20 wait:700 shot:materials-<ime>-review`. U ovim kadrovima nije potvrđen materijalni kvar: slike kamuflaže su različite, ali ne postoji razlog da se njihove šeme izjednače globalnim zatamnjivanjem. Ta četiri modela nisu menjana. Provera ne obuhvata svaki skriveni deo pilota, trap niti sve uglove, pa nije dokaz da je svaki ravni faktor istorijski i tehnički tačan.

## Lažni signali početnog inventara

Jednake PBR definicije nisu same po sebi vizuelna greška. Njihovo spajanje zahteva proveru imena u potrošačima i zasebnu procenu učinka; broj jednakih materijala nije automatski broj ušteđenih crtanja. Nije vršeno u ovom prolazu.

Arado Ar 196 ima ravnu podrazumevanu sivu 0,8, Hs 123 (2) sivu 0,8 i belu 1, a jedini signal kod He 111 B je bela 1. Ti brojevi sami ne dokazuju pogrešan prostor boje; bela 1 se ni ne menja sRGB konverzijom. Ovi signali su uklonjeni iz reda za gama korekciju. Kod ostalih neproverenih ravnih boja potrebno je poreklo ili jasan vizuelni razlog pre izmene.

## Treća odobrena grupa i završne provere

Vlasnik je odobrio preostalih 14 kandidata, najviše dva snimka po modelu (pregled i drugi samo posle potrebne ispravke). Lancaster nema aktivnu priču u katalogu i pregledan je samo statički; nije mu dodavan novi prikaz. Ostalih 13 otvoreno je redom u jednom pregledaču, promenom `location.hash`, uz 1400 ms čekanja, potvrdu naslova učitane priče i isto privremeno skrivanje panela kao iznad. Nije bilo grešaka učitavanja.

| Kratko ime snimka | Nastavak `catalog/3d/avioni/` | Ishod u pregledanom kadru |
|---|---|---|
| b24 | consolidated-b-24-liberator | Bez potvrđenog materijalnog kvara; postojeći izgled ostaje |
| fiatg50 | fiat-g-50-freccia | Bez dokaza za globalnu gama korekciju |
| he70 | heinkel-he-70-blitz | Bez potvrđenog materijalnog kvara |
| ju87low | junkers-ju-87-lowpoly | Bela kabina zamenjena lokalnom bojom stakla |
| la5 | lavochkin-la-5fn | Ispravljen samo preostali providni faktor |
| me262 | messerschmitt-me-262 | Ispravljeno pet preostalih ravnih faktora |
| me262b | messerschmitt-me-262-b | Bez dokaza za globalnu gama korekciju |
| b25 | north-american-b-25-mitchell | Bez potvrđenog materijalnog kvara |
| po2 | polikarpov-po-2 | Bez potvrđenog materijalnog kvara |
| p47 | republic-p-47-thunderbolt | Ispravljen sivi faktor uz istu alfu deljenih površina |
| lysander | westland-lysander | Bez potvrđenog materijalnog kvara |
| yak1 | yakovlev-yak-1 | Bez potvrđenog materijalnog kvara |
| yak3 | yakovlev-yak-3 | Bez potvrđenog materijalnog kvara |

Koraci za prvi kadar su `wait:1400`, čitanje `document.querySelector('#catalog-panel h2')?.textContent`, skrivanje panela i `shot:materials-<kratko-ime>-before`, u 900 × 650. Drugi kadar istih koraka imaju samo četiri izmenjena modela, sa nastavkom `-after`; sve kamere ostaju na istom početnom položaju. Ukupno je kroz tri odobrenja pregledan 21 model i sačuvana 33 snimka; sedam modela je menjano. Granica provere su ti kadrovi: nisu pregledani svi skriveni delovi, svi alternativni izgledi ni faze oštećenja.

Za svih sedam izlaza prema sačuvanim ulazima provereni su identični meševi, pristupnici (uključujući UV), čvorovi, kosturi i animacije, te bajtovi svakog bufferView-a koji nije slika. Sve slike imaju identične dekodirane RGBA piksele; jedina promena kodiranja je lossless WebP Ju 87 B-2. Kod sRGB korekcija alfa ostaje ista. Prihvaćeni crteži i geometrija nisu ponovo generisani.

Statička provera strogih duplikata (uključujući `extras`, bez imena) pokazuje da kod većine ponavljanja materijali pripadaju odvojenim meševima: samo spajanje definicija tada ne smanjuje broj crtanja. Storch ima tri različite definicije kada se sačuvaju `extras.bare`, pa ga ne treba spajati prema nepotpunom potpisu. C-47 ima 31 ponavljanje unutar istih meševa, B-25 jedno: to su kandidati za zasebnu optimizaciju uz očuvanje imenovanih izgleda, a ne dokaz različite boje ili sjaja. U ovom prolazu nije menjana struktura meševa.

## Arhivski modeli pre ponovne upotrebe

Bristol F2B i Sopwith ostaju FBX arhive sa izvornim adresama u svojim readme.txt fajlovima. He 111 ostaje arhivski FBX sa ispravljenim vezama tekstura. Do 217 i stari Ju 87 Stuka ostaju OBJ arhive. Lancaster ostaje GLB arhiva sa ugrađenim WebP mapama i odvojenim pokušajem pixel art mapa. Nijedan od ovih šest modela nema aktivnu registraciju u tekućem katalogu ili scenama.

[prepare-archives.py](prepare-archives.py) čuva i ponavlja uklanjanje izgubljene He 111 veze i pripremu tri Do 217 mape do 512 px. [archives-preparation.json](archives-preparation.json) sadrži otiske i mere. Potvrđene su iste definicije geometrije i materijala He 111 i potpuno isti dekodirani pikseli umanjenih Do 217 mapa. Poreklo ravnih boja Lancastera ostaje dokumentovano ograničenje pre eventualnog ponovnog uključivanja, uz očuvan model.
