# Bristol Blenheim IV

[model.glb](model.glb) je britanski laki bombarder Blenheim Mk IV u bojama RAF-a (XD-A), sa Sketchfab-a: [Blenheim IV (RAF)](https://sketchfab.com/3d-models/blenheim-iv-raf-ca7eea3d4b434973898c8b6f698a174d), autor 42manako, CC-BY-NC-4.0. Stigao je kao GLB od 19.582 trougla, dve slike od 2048 px i 3,3 MB. U katalogu je među bombarderima i u [bazenu aviona](../../../../data/ww2Aircraft.json), sa pravim rasponom krila, 17,17 m; podatke daje [statistika](../../../../data/modelStatistics.json). Mk IV se od Mk I Kraljevine i NDH razlikuje dužim nosom, pa ga u igri može zameniti.

Obrada, redom:

- Tri gomile bombi od 500 lb (`WeaponManager_0` do `_2`, 3.450 trouglova i svoja slika) bile su preklopljeni izbori tereta iz igre odakle je model, zatvoreni u trupu; skinute su [glb-without-parts.py](../../../../scripts/glb-without-parts.py), uz imena i njihovih potomaka, jer skript inače ostavlja potomke van scene sa svim bajtovima.
- Glavni točkovi sa nogama i poklopcima (`GearL`, `GearR`) skupljeni su pod čvor `Gear_1`, koji se u letu ne vidi; repni točak je ostao, jer je na Blenheimu bio neuvlačiv.
- Skrivene strane ([glb-without-hidden.py](../../../../scripts/glb-without-hidden.py) sa `--keep PropellerL,PropellerR`): 16.132 → 15.746.
- Decimacija [glb-decimate.py](../../../../scripts/glb-decimate.py), binarnom pretragom po snimcima pre i posle iz sedam uglova (i odozgo i odozdo) i izbliza: labave granice (`--texels 1 --shading 3 --tolerance .01`) na 7.949 i 11.767 razvlače rondel na trupu, na 13.742 mu pomeraju gornju ivicu, na 14.714 i 15.215 brišu crvenu tačku na prednjoj ivici levog krila; `--texels .02` na 12.318 sužava trake na repu. Zadržane su podrazumevane granice skripta: 15.017 trouglova, snimci isti.
- Slike na 512 px, druga UV mapa skinuta, delovi spojeni u jedan po materijalu (elise i `Gear_1` ostaju svoji), temena zavarena, slika u WebP i Draco; [poređenje](../../../../scripts/glb-compare.mjs) sa fajlom pre Draco-a je isto. Slika od 512 px je mekša od originala (natpis 10038 i linije limova), što je granica projekta.
- Model je bio u položaju na zemlji, vratilo elisa 10,1° naviše; ispravljen je [glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs), a ishodišta čvorova `PropellerL` i `PropellerR` premeštena su na okrenuto vratilo, na sredinu kape, jer skript okreće samo temena.

Ima 15.017 trouglova, dva materijala (oplata i staklo) i jednu sliku; fajl 178 KB. Nos je ka −z, pa ne treba `noseDeg`; `size` 4,761 daje raspon od 17,17 m po kutiji kojom učitavač meri. Krilni mitraljez je na prednjoj ivici levog krila. Krilca, kormila i zakrilca su zasebni delovi u izvoru, ali spojeni sa trupom, jer ih neprijateljski bombarderi ne pomeraju.
