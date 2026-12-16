"""
The colours of the project's uniforms, as red, green and blue of 0 to 255, each only here. The scripts that made the
textures from them, prepare-german-feldgrau.py and prepare-german-field-uniforms.py, are restored from commit
3bbb923f when a colour changes.
"""

# the Wehrmacht's standard feldgrau from 1935 to the end of the war, RAL 6006 Grauoliv (owner, 2026-12-03), as the
# HEX of docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md: the colour of its paint, as its cloth had none
FELDGRAU = (0x40, 0x43, 0x3B)

# the army's tropical cotton drill as issued, olive khaki, worn in Yugoslavia by the 92nd Grenadier Regiment (owner,
# 2026-12-03): Vallejo Khaki 70.988, the paint the Artizan Designs guide to the Afrika Korps gives for the new uniform,
# a modeller's match, as no colour of the cloth is known
TROPICAL = (0x8B, 0x7D, 0x5B)

# the grey olive of the JNA, SMB, which has no official colour: the project's own, the middle tone of the simple German
# rifleman's pixel art cloth as drawn (owner, 2026-12-03); the grey olive of the Royal Yugoslav Army's M1922, as worn
# by the chetniks, is the same (owner, 2026-12-03)
SMB = (0x57, 0x56, 0x44)
# its alternative, a little lighter, 0x5f5c4b, the colour of Sava's former SMB blouse

# the grey green of the Royal Italian Army's field uniform in Europe, grigioverde (owner, 2026-12-03), as Olive Grey,
# FS 34096, of the uniform table of https://paolomarcucci.com/2023/06/regio-esercito-colors-in-wwii: a modeller's
# match, as the army had no colour chart
GRIGIOVERDE = (0x3F, 0x56, 0x4D)

# a cold light grey white, of the partisans' winter whites, Sava's snow look (owner, 2026-12-03)
SNOW = (0xCF, 0xD1, 0xCB)

# the olive of Sava's pixel art blouse, the middle tone of its cloth as drawn (owner, 2026-12-03): his own picture
# keeps it, as no texture is made from it
OLIVE = (0x50, 0x53, 0x2D)

# the brown of Sava's brown look, as the flat brown of his blouse, smedji of core3d/actor/derived/ww2/partisanLooks.js
BROWN = (0x66, 0x55, 0x41)
