# Panzer I

[model.glb](model.glb) je nemački laki tenk Panzer I, „easy print” STL iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/tanks/German%20tanks/Panzer%20I%20easy%20print). NDH ga je dobila od Nemaca 1942, za borbu protiv partizana ([izvori](../../../../docs/references/3d-assets-history.md)).

Svi delovi leže na jednoj ploči za štampu, pa su razdvojeni po celinama (`p0`–`p5`, najveće prvo; sitni delovi su izostavljeni) i složeni [skriptom](../../../../scripts/stl-to-glb.py) sa `999999 Z`:

```
p4.stl;p2.stl@273.53,-162.07,8.25,0,0,90;p3.stl@266.30,-174.32,12.44,0,0,90;p5.stl@-38.72,-8.34,9.44;p0f.stl@3.49,75,58.25,-90,0,0;p0t.stl@3.49,75,58.25,-90,0,0#track;p1f.stl@-0.26,62,-78.75,90,0,0;p1t.stl@-0.26,62,-78.75,90,0,0#track
```

Korito trupa (`p4`) ostaje na mestu. Nadgradnja (`p2`) leži na njemu, poravnata sa zadnjim krajem, a kupola (`p3`) i njen čep (`p5`) stoje nad rupom u krovu. Bočne ploče sa gusenicama (`p0` desna, `p1` leva) su uspravljene tako da je blatobran gore, a vrh im je u visini vrha korita. Svaka je pre sklapanja podeljena po mestu: blatobran sa zakrivljenim krajevima i zadnja ploča uz trup (`f`) u boji trupa, a gusenica sa točkovima (`t`) u čeliku. Dvostruki mitraljez kupole je izabran sa `--part gun=pick:-10.7,16.0,-5.2:-5.8,17.5,0.3:1.2`. Zatim je model smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `9500 --keep 150 --texels 1 --shading 3 --tolerance .02`.

Nadgradnja, kupola i mitraljezi su posle slaganja spušteni za 0,9 mm, jer je između nadgradnje i blatobrana iz bočnog pogleda zjapio razmak (vlasnik).

Trup je *Dunkelgrau*, gusenice sa točkovima u čeliku, a mitraljezi crni ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Oznaka nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 9.498 trouglova (od 28.484), materijala 3, bez slike; fajl 108 KB. Napred je −x. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 1,72 m i ne puca, jer bazen ne gađa iz mitraljeza.

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
