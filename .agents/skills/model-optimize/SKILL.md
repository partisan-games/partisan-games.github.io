---
name: model-optimize
description: "Olakšava 3D model u Partisan Games bez promene izgleda: manje trouglova binarnom pretragom do granice deformacije, skrivene strane, spajanje materijala, delova i temena, manje slike, WebP i Draco. Koristi kad vlasnik traži lakši, brži ili manji model, ili lowpoly kopiju; ne za pokretne delove (game-ready-model) ni za boju (model-paint)."
---

# Optimizacija modela

Pravila, granice i tehnike su u [obaveznim optimizacijama](../../../docs/OBRADA-3D.md#obavezne-optimizacije) i [smanjenju trouglova](../../../docs/OBRADA-3D.md#smanjenje-trouglova); ovde je redosled rada. Nova tehnika ili granica upisuje se tamo, u istom prolazu.

## Redosled

1. **Cilj** je manje trouglova, pa tek onda manji fajl, bez promene izgleda; granice (lowpoly, gornja granica, već pokušan model) su u [smanjenju trouglova](../../../docs/OBRADA-3D.md#smanjenje-trouglova).
2. **Polazni fajl.** Izvorni mesh se pojednostavljuje pre pretvaranja u GLB po koraku 6 [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije). Pre Python skripti raspakuj Draco.
3. **Skrivene strane**, pa [isti postupak](../../../docs/OBRADA-3D.md#postupak-pojednostavljenja-glb-mreže) za redovne i udaljene modele. Za indeksirani statični GLB prvo isprobaj [Meshoptimizer sa zaštitom atributa i ivica](../../../scripts/glb-attribute-simplify.mjs). Suzi izbor od istog polaznog fajla. Uporedi rezultat sa [glb-decimate.py](../../../scripts/glb-decimate.py) ako je potrebno. Za FBX sa kostima koristi [fbx-decimate.py](../../../scripts/fbx-decimate.py).
4. **Ostali koraci** [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije) redom do završnog GLB-a sa Draco-om i vizuelnog poređenja.
5. **Dodatna lowpoly kopija** dobija zasebnu stavku, naziv sa `lowpoly`, ID i fasciklu sa `-lowpoly`; izvorni model zadržava ime i adresu ([pravilo kataloga](../../../docs/KATALOG.md#stavke-kataloga-i-varijante)). Lakši model se povezuje sa nivoom tek posle [provere u katalogu](../../../docs/KATALOG.md#lakši-model-prvo-u-katalog), i kad je namenjen samo udaljenom prikazu. Poređenje je posao agenta ([uvoz](../game-asset-import/SKILL.md#1-izbor-i-smeštaj)).
6. **Poređenje sa originalom**, ne sa ranijom lowpoly kopijom, iz iste kamere i izbliza na promenjenom delu, i iz donjeg kosog ugla zbog [dodira susednih limova](../../../docs/OBRADA-3D.md#smanjenje-trouglova).

Kad model ima zabeleženu granicu, probaj drugi algoritam ili izuzmi delove koji su ograničili prethodni pokušaj.

Snimci pre i posle svakog pokušaja idu po veštini [visual-bug](../visual-bug/SKILL.md), sa strane, odozgo i odozdo, i izbliza delove koje README pominje.
