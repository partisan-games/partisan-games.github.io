# Maxim M1910

[model.glb](model.glb) je sovjetski teški mitraljez Maxim M1910 na Sokolovljevom postolju sa točkovima i štitom, STL za štampu (`Maxim gun.stl`, 21.303 trougla) iz Telegram arhive. Smanjen je u pymeshlab-u binarnom pretragom: 2,5x izgleda isto, a na 3x i 3,5x omotač cevi gubi rebra. [Skript](../../../../../scripts/stl-to-glb.py) je napravio GLB, pa su skinute skrivene strane.

Ima 6.235 trouglova. Ceo je u sovjetskoj zaštitnoj zelenoj (vlasnik); mitraljez (`gun`) i točkovi (`track`, `ring:-42.9,34.7,0,33,37`) su zasebni materijali iste boje, a delove razdvajaju senke u uglovima ([glb-bake-occlusion.py](../../../../../scripts/glb-bake-occlusion.py)). Cev je duž -z. Dužina mitraljeza, 1,107 m ([Wikipedia](https://en.wikipedia.org/wiki/PM_M1910)), daje razmeru, pa je sklop visok 0,75 m. U katalogu.
