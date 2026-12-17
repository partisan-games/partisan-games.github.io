# Bristol Beaufighter

[light.glb](light.glb) je britanski dvomotorni teški lovac sa raketama, koji je 1944–1945 iz Italije napadao ciljeve u Jugoslaviji, iz GLB-a `beaufighter.glb`. Podatke mu daje [statistika](../../../../data/modelStatistics.json), a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila. Boja izduvnih prstenova prati [online reference](../../../../docs/references/ww2-yu/beaufighter/README.md).

Smanjen je [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3`, sa 12.728 na 8.438 trouglova (339 → 308 KB), bez vidljive razlike na snimcima sa svih strana i izbliza. Materijal `Material_31` (bele antene na nosu) se ne sažima: već na 134 → 20 trouglova antene vidno tanje. Sažimanje i delova ispod 64 trougla (`--keep 16`) daje samo oko 200 trouglova više.

Sadašnja mreža ima 7.268 trouglova. Pojednostavljeni su trup i nepokretni delovi krila, uz očuvane antene, elise i komandne površine.
