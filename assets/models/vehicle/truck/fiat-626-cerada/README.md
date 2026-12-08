# Fiat 626 pod ceradom

[model.glb](model.glb) je [Fiat 626](../fiat-626/README.md) sa ceradom preko sanduka, iz istog izvora (`FX_-_Fiat_626_Closed_Bed.stl`), izgled „Pod ceradom” istog modela u bazenu. Cerada je zaseban komad mreže, pa je u svom materijalu, a gume su izdvojene kao na otvorenom.

Napravljen je sa `Closed_body.stl;Closed_tyre.stl#tyre;Closed_canvas.stl#canvas 999999 Z 0,0,180`. Binarna pretraga istim [skriptom](../../../../../scripts/glb-decimate.py) i istim granicama: 50.122, 25.061 i 18.796 izgledaju isto, a na 16.447 nabori cerade odozgo blede, pa ostaje 17.230. Cerada je u italijanskoj peščanoj boji, kao procena, jer izvor njenu boju ne daje.

Ima 17.230 trouglova (od 100.244), materijala 3, bez slike; fajl 158 KB. Napred je −z; pri dužini od 6,21 m visok je 2,71 m, blizu 2,675 m iz izvora.

Deo `tyre` je posle sabijen posebno (`--materials tyre --texels 1 --shading 3 --tolerance .02`. [AR-41](../../../../../docs/PLAN.md#ar-41)) sa 6.677 na 3.338 trouglova (50 %). jer na 35 % gume postaju uglaste; model sada ima 13.886 trouglova. fajl 131 KB.
