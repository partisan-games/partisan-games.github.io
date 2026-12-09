![](screen.png)

# Partisan Games ★

Small games inspired by Yugoslav partisans.

Play here: [partisan-games.github.io](https://partisan-games.github.io/)

## Development

```
git checkout develop
npm i
npm start
```

Then open http://127.0.0.1:8080/

Before committing, run the lint, unit tests and project check:

```
npm run verify
```

The separate checks and how the tests work: [docs/TESTING.md](docs/TESTING.md).

To try the game blocks one by one (soldiers, vehicles, aircraft, their states and shots), open the catalogue, `/pages/catalog.html`, on the same server; see [docs/KATALOG.md](docs/KATALOG.md).

To see every background picture in the project, open `/pages/pozadine.html` on the `npm start` server; it reads the folder each time, so new pictures appear without editing the page.

## TODO
See [PLAN](docs/PLAN.md).

- rajlovac: da nosi automatsku pušku i da puca brže, bez pauze između pojedinačnih metaka, samo za reload.
- rajlovac: dodati saborce koji ga prate. u početku se šunjaju do prvog napada, a onda kreću da pale avione i da se bore.
- fps: kada umre čuje se zvuk vatre. to je pogrešno, ne treba.
- katalog: dodati indikator učitavanja modela
- fps: mozda sneak prebaciti na levi shift
- navigacija: prikazivati linkove katalog i enciklopedija javno. dodati isti header na sve stranice.
- nikoletina: siva pixel art varijacija da bude default.
- sava: smb varijacija default
- Peko, Kapa: {"size":0.97,"up":-0.02,"forward":0.012,"aside":0,"tilt":0}
- Danica, Kapa: {"look":"sutjeska","size":1,"up":0,"forward":0.004,"aside":0,"tilt":0}
- dodati ikonicu za full screen negde na ekranu (i pronaći zgodno mesto za novu ikonicu)? ili samo dodati hint za F12?
- razrađivati postojeće nivoe redom
- FINALIZACIJA: final tač scena. proveriti validnost svih naslova i podnaslova na naslovnoj. sadržaj i cilj nekih igara se promenio. ažurirati sve snimke ekrana.
- optimizacija sajta https://pagespeed.web.dev/analysis/https-partisan-games-github-io/w8u12gzqrdv4900ucve1qi?form_factor=mobile

https://sketchfab.com/3d-models/airplane-b-17-heavy-bomber-f41848d4f88740e0a3a7560b9e4c2f96
https://sketchfab.com/3d-models/autoblinda-bd0c0b8c274b447b89ead76517e40b7e

## Credits

- [JuniorGeneral](https://www.juniorgeneral.org/) - pixel art soldiers and ideas 

Free 3D Models are from: 
- opengameart.org
- 3dwarehouse.sketchup.com
- sketchfab.com
- turbosquid.com 
- mixamo.com
- archive3d.net
- rigmodels.com
and other respected sites.

If I have missed some source, please let me know. I've been following various books, courses, repositories and other materials for more than a decade, I don't even know where I found something anymore.
