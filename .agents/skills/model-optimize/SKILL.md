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
6. **Poređenje sa originalom**, ne sa ranijom lowpoly kopijom, iz iste kamere i izbliza na promenjenom delu, i iz donjeg kosog ugla zbog [dodira susednih limova](../../../docs/OBRADA-3D.md#smanjenje-trouglova).

Kada je prethodna decimacija već došla do zabeležene granice, novi pokušaj ide [drugim algoritmom posle decimacije](../../../docs/OBRADA-3D.md#smanjenje-trouglova).

Snimci pre i posle svakog pokušaja idu po veštini [visual-bug](../visual-bug/SKILL.md), sa strane, odozgo i odozdo, i izbliza delove koje README pominje.
