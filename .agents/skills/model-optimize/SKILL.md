---
name: model-optimize
description: "Olakšava 3D model u Partisan Games bez promene izgleda: manje trouglova binarnom pretragom do granice deformacije, skrivene strane, spajanje materijala, delova i temena, manje slike, WebP i Draco. Koristi kad vlasnik traži lakši, brži ili manji model, ili lowpoly kopiju; ne za pokretne delove (game-ready-model) ni za boju (model-paint)."
---

# Optimizacija modela

Pravila, granice i tehnike su u [obaveznim optimizacijama](../../../docs/OBRADA-3D.md#obavezne-optimizacije) i [smanjenju trouglova](../../../docs/OBRADA-3D.md#smanjenje-trouglova); ovde je redosled rada. Nova tehnika ili granica upisuje se tamo, u istom prolazu.

## Redosled

1. **Cilj** je manje trouglova, pa tek onda manji fajl, bez promene izgleda; granice (lowpoly, gornja granica, već pokušan model) su u [smanjenju trouglova](../../../docs/OBRADA-3D.md#smanjenje-trouglova).
2. **Polazni fajl:** GLB bez Draco-a, a izvorni mesh se sabija pre pretvaranja u GLB (korak 6 [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije)).
3. **Skrivene strane**, pa **binarna pretraga** [glb-decimate.py](../../../scripts/glb-decimate.py) (lik sa kostima [fbx-decimate.py](../../../scripts/fbx-decimate.py)), nikad Blenderov Decimate direktno; pravila pretrage i sabijanje po delovima su u [smanjenju trouglova](../../../docs/OBRADA-3D.md#smanjenje-trouglova).
4. **Ostali koraci** [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije) redom, do Draco-a i poređenja.
5. **Dodatna lowpoly kopija** dobija zasebnu stavku, naziv sa `lowpoly`, ID i fasciklu sa `-lowpoly`; izvorni model zadržava ime i adresu ([pravilo kataloga](../../../docs/KATALOG.md#stavke-kataloga-i-varijante)). Lakši model zamenjuje stari čim snimci pokažu da ništa nije slomljeno; poređenje je posao agenta, ne vlasnika ([uvoz](../game-asset-import/SKILL.md#1-izbor-i-smeštaj)).
6. **Spojevi limarije** proveravaju se i iz donjeg kosog ugla. Posle uklanjanja unutrašnjosti i sažimanja mali nosači, stepenici, branici i rubovi blatobrana moraju zadržati stvarni dodir sa oplatom; samo slična silueta i manji broj trouglova nisu dovoljan dokaz. Otvorene ili skraćene završetke popraviti u mreži pre prenosa teksture ([obrada spojeva](../../../docs/OBRADA-3D.md#smanjenje-trouglova)).
7. **Poređenje sa originalom.** Referenca je izvorni model, uz istu kameru i krupan kadar promenjenog dela. Prethodna lowpoly kopija ne zamenjuje original kao uzor. Tanko gazište i njegov nosač ostaju odvojeni oblici; njihova zajednička kutija nije prihvatljiva zamena. Istovremeno se čuvaju debljina, obris i spoj sa karoserijom.

Kada je prethodna decimacija već došla do zabeležene granice, za traženi novi pokušaj razmotri [glb-attribute-simplify.mjs](../../../scripts/glb-attribute-simplify.mjs) prema [drugom algoritmu posle decimacije](../../../docs/OBRADA-3D.md#smanjenje-trouglova). Vizire, zakivke, otvore i obruče proveri izbliza. Parametre prilagodi modelu i njegovim pokretnim delovima.

Snimci pre i posle svakog pokušaja idu po veštini [visual-bug](../visual-bug/SKILL.md), sa strane, odozgo i odozdo, i izbliza delove koje README pominje.
