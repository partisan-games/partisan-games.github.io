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

Before committing, run the lint, unit tests and project check:

```
npm run verify
```

The separate checks and how the tests work: [docs/TESTING.md](docs/TESTING.md).

To try the game blocks one by one (soldiers, vehicles, aircraft, their states and shots), open the catalogue, `/pages/catalog.html`, on the same server; see [docs/KATALOG.md](docs/KATALOG.md).

To see every background picture in the project, open `/pages/pozadine.html` on the `npm start` server; it reads the folder each time, so new pictures appear without editing the page.

## TODO
See [PLAN](docs/PLAN.md).

- razrađivati postojeće nivoe redom
- u katalogu organizuj 2d vojnike u bočno i spreda. svaka od te dve grupe da bude kompatibilna sa svim igrama te perspektive (npr. neretva i otpisani koriste sve vojnike spreda). avione takođe možeš organizovati u bočno i odozgo. 2d katalog je bazen kompletnih predmeta sa standardnim stanjima, za sve igre. dodaj to u dokumentaciju. vozila ne moraš, ona su uglavnom sa strane. 
- ideja: 2d prikazi bočno i spreda dele hod, smrt i druge animacije; možda se svaki akter može proširiti da se koristi u igrama oba prikaza? 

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
