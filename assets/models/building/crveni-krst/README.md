# Crveni krst — originalni modularni ambijent

Originalni modeli za igru Breakout from Crveni Krst; mere su procena za igru, ne arhitektonsko merenje. Istorijska osnova i ograničenja: [istraživanje](../../../../scenes/crveni-krst/README.md#crveni-krst-12-februar-1942), [vizuelne reference](../../../../docs/references/ww2-yu/crveni-krst/README.md), [pravila rasporeda](../../../../scenes/crveni-krst/README.md#breakout-from-crveni-krst). Paket koriste katalog i [Escape Concentration Camp / Crveni krst](../../../../index.html#crveni-krst). Licenca originalnog koda i modela: [LICENSE.txt](LICENSE.txt).

[Katalog: zajednički sklop](../../../../pages/katalog.html#3d/scenografija/sklopovi/logor) je pod **3D → Scenografija → Sklopovi**; pojedinačni modeli imaju zasebne stavke. [Zajednički prikaz](../../../../core3d/actor/buildings/CampProp.js) čuva iste modele za oba potrošača, a [sklop nivoa](../../../../scenes/crveni-krst/CampEnvironment.js) zasebno određuje prepreke za hod, vidljivost i metke.

| Model | Namena |
|---|---|
| [Zgrada](storehouse.glb) | Zatvoren spoljašnji model, bez enterijera. |
| [Ravna ograda](fence-straight.glb) | Modul ograde; završni stub se dodaje na kraju niza. |
| [Ugao](fence-corner.glb) | Ugaoni modul sa dva kraka. |
| [Završni stub](fence-terminal.glb) | Zatvara poslednju tačku ravnog ili ugaonog modula. |
| [Kapija](gate.glb) | Dvokrilna, krila `GateLeft` i `GateRight`; likovna procena, ne potvrđen izgled kapije 1942. |
| [Drveni zaklon](timber-screen.glb) | Pun zaklon. |
| [Kula](watchtower.glb) | Prema referentnoj silueti; `SearchlightAim` nosi reflektor. |

Svih sedam modela koristi isti [atlas](materials.webp), koji nije pozajmljen sa istorijskih slika.

Model zidane zgrade (storehouse.glb) sabijen je sa 317.016 na 26.936 B uz istih 4.391 trougao i 8 delova. Poređenje GLB-a potvrđuje iste uglove, UV, normale i čvorove u preciznosti kompresije. Katalog je vizuelno upoređen iz istih uglova.
