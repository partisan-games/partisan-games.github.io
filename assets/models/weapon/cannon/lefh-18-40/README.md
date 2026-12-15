# 10,5 cm leFH 18/40

[model.glb](model.glb) je nemačka laka poljska haubica iz 1942, STL za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/artillery) (`lefh18-40.stl`). Napravljen je [skriptom](../../../../../scripts/stl-to-glb.py) sa `15000 Z`; na 10.000 trouglova cev dobija ivice, a na 7.000 postaje šestougaona. Boja je *Dunkelgrau*, boja nemačkih vozila u Jugoslaviji (vlasnik), iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py) (`GLB_COLOURS`); gume nisu posebno obojene, jer STL nije zatvoren, pa ga boolean rez kida. Posle boje su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 15.000 trouglova (od 72.328), jedan materijal, bez slike; fajl 172 KB. U [ww2Guns](../../../../../core3d/actor/derived/ww2Guns.js) je visok 1,82 m ([Quartermaster Section](https://www.quartermastersection.com/german/artillery/575/10.5cmleFH1840)), pa je STL u razmeri oko 1:58. U katalogu: Artiljerija.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 15.000 na 11.420 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
