from pathlib import Path

root = Path(__file__).resolve().parents[1]
plan = root / 'docs/PLAN.md'
before = plan.read_text(encoding='utf-8')
with (root / 'tmp/PLAN-before-krupanj-audio-finding.md').open('x', encoding='utf-8') as f:
    f.write(before)
old = 'U [Krupnju](http://localhost:8080/#krupanj) se ne čuje kad neprijatelj puca (vlasnik). Uzrok još nije istražen.'
new = ('U [Krupnju](http://localhost:8080/#krupanj) popraviti miks neprijateljskog mitraljeza: '
       '`core/actor/soldiers/MachineGunnerSprite.js` koristi pojedinačni `rifle.mp3` za svaki od pet metaka, umesto pripremljenog rafala. '
       'U odobrenoj ciljanoj proveri svih pet zvučnih događaja zaista je dobilo native reprodukciju; potpuno odsustvo reprodukcije nije potvrđeno. '
       'Za izmereni raspored izvora i igrača nominalni RMS pojedinačnog glasa bio je oko -43,3 dBFS, panorama 0,975 (gotovo samo desni kanal), cutoff oko 2134 Hz. '
       'Pri ispravci proveriti `VoiceBudget.js`, `SpatialAudio.js` i `audioProfiles.js`, zadržati smislen smer/udaljenost ali obezbediti jasnu čujnost rafala na oba kraja bojišta. '
       'Dodati ciljanu proveru veze stvarnog MG34 rafala i zvuka, uz proveru pauze i završetka; ponašanje pucanja ostaje isto. '
       'Igra u ovoj dijagnostici nije menjana.')
assert before.count(old) == 1
after = before.replace(old, new, 1)
assert after.replace(new, old, 1) == before
assert plan.read_text(encoding='utf-8') == before
plan.write_text(after, encoding='utf-8')
assert plan.read_text(encoding='utf-8').replace(new, old, 1) == before
print('Recorded exact audio finding; all other plan content preserved.')
