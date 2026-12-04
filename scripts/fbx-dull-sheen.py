"""Take the false sheen off binary FBX models.

Usage: python -B scripts/fbx-dull-sheen.py <model.fbx> [...]

Exporters, Blender's and Sketchfab's, write a material's colour as its specular colour too, often with a shininess near
0, and three.js then draws all of the model with a bright, flat sheen. Every material whose specular colour equals its
colour and is brighter than SHEEN gets SHEEN, the faint sheen of the project's vehicles, and its shininess, if below
SHINY, gets SHINY. A specular colour of its own, as a metal badge's, is a choice of the model's and stays.
"""
import importlib.util
import struct
import sys

spec = importlib.util.spec_from_file_location('fbx_patch', 'scripts/fbx-patch.py')
fp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fp)

SHEEN, SHINY = [.1] * 3, 20.


def false_sheens(path):
    """The (material, property) values that take the false sheen off the model at `path`."""
    _, nodes, _ = fp.load(path)
    values = {}
    for node in next(node for node in nodes if node[0] == b'Objects')[3]:
        if node[0] != b'Material':
            continue
        material = fp.read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0]
        own = {}
        for group in node[3]:
            if group[0] == b'Properties70':
                for p in group[3]:
                    raw = fp.read_props(p[1], 0, p[2])
                    own[raw[0][5:]] = [struct.unpack('<d', r[1:])[0] for r in raw[4:] if r[:1] == b'D']
        colour = own.get(b'DiffuseColor') or own.get(b'Diffuse')
        sheens = [key for key in (b'SpecularColor', b'Specular') if own.get(key) == colour and max(colour or [0]) > SHEEN[0]]
        if not sheens:
            continue
        values.update({(material, key): SHEEN for key in sheens})
        values.update({(material, key): [SHINY] for key in (b'Shininess', b'ShininessExponent')
                       if key in own and own[key][0] < SHINY})
    return values


if __name__ == '__main__':
    for path in sys.argv[1:]:
        values = false_sheens(path)
        if values:
            fp.patch(path, values=values)
