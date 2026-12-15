# Sneg na tlu Jablanice

Vlasnik je posle snega na Neretvi zatražio da se doda i u Jablanicu. Prethodni predlog bio je slabiji snežni pokrivač uz očuvanu čitljivost topa i kasarne. Postojećim pahuljama dodate su vidljive nepravilne površine zaostalog snega na zemlji, oko topa i bočnih zaklona. Tamna zemlja ostaje između njih.

Nema nove generisane slike. Koristi se postojeća, neizmenjena `assets/images/textures/terrain/snow.jpg`, zajedno sa već korišćenim slikama stene, zemlje i peska. [source.json](source.json) čuva njen hash i hashove `scenes/jablanica/Canyon.js` pre i posle dorade. Ranije poreklo same teksture nije utvrđivano niti joj je pripisano novo autorstvo.

## Priprema u sceni

`earthMaterial()` u `scenes/jablanica/Canyon.js` učitava sneg i pretapa ga u postojeći materijal tla. Maska kombinuje dva talasasta polja u svetskim X/Z koordinatama i detalj postojeće kamene slike; prelaz je između 0,69 i 0,78. Slika snega ponavlja se na 3,5 metra i dobija hladniji ton 0,86 / 0,91 / 0,96 pre osvetljavanja scene. Linearni mip filter i anisotropy 4 prate ostale slike tla. Sneg se oslobađa zajedno sa materijalom.

Menjaju se samo boje materijala i njegova tekstura. Geometrija, položaji, fizička tela, visina obale, kamera, top, projektili, snaga i šteta nisu menjani. Nema dodatnog objekta, poziva crtanja ni trougla zbog snega.

## Provera i naslovna

Početni kadar pre i posle pregledan je u 1200 × 750; oba imaju 397 poziva crtanja i 111.342 trougla, istu kameru i isti broj korenskih objekata. To je poređenje složenosti istog kadra, ne merenje brzine uređaja. Pregledan je i dodirni prikaz 844 × 390. Nema prijavljenih JavaScript ili shader grešaka.

Kratko stvarno igranje pokrenuto je dugmetom Start mission. Držanje Space 850 ms i čekanje 900 ms posle otpuštanja dalo je snimak paljbe i pogotka, sa čitljivom posadom i kasarnom. Cela partija, pobeda i predaja nisu proveravane ovom doradom. ESLint za `Canyon.js` prolazi; unit testovi nisu pokretani.

Snimci i probe su u `test-results/jablanica-snow/`. `home-screenshot.png` čuva stvarni snimak korišćen za naslovnu; smanjuje se na 600 × 375 Lanczos filtrom i čuva kao WebP kvalitet 90/metod 6 u `assets/images/scenes/jablanica.webp`. Oznaka verzije u `index.html` prati prvih deset znakova SHA-256 izlaza. Hashovi i postupak su u [source.json](source.json).
