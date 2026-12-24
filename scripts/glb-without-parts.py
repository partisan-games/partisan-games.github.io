"""Take parts off a GLB: the nodes named go, with the meshes, accessors, materials, pictures and bytes nothing else uses.

python -B scripts/glb-without-parts.py model.glb NODE [...]   (rewrites the file in place)
"""
import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location('spec_gloss', Path(__file__).with_name('glb-spec-gloss.py'))
glb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(glb)


def reindexed(items, used):
    """The items still used, and where each old index went."""
    kept = sorted(used)
    return [items[i] for i in kept], {old: new for new, old in enumerate(kept)}


def without(gltf, names):
    gone = {i for i, node in enumerate(gltf['nodes']) if node.get('name') in names}
    assert len(gone) == len(names), f'not found: {set(names) - {gltf["nodes"][i].get("name") for i in gone}}'
    for holder in gltf['nodes'] + gltf['scenes']:
        key = 'children' if 'children' in holder else 'nodes'
        if key in holder:
            holder[key] = [i for i in holder[key] if i not in gone]
    # a named node may only hold the nodes with its meshes, as a Sketchfab export's do
    under = list(gone)
    while under:
        node = gltf['nodes'][under.pop()]
        node.pop('mesh', None)
        under += node.get('children', [])


def drop_unused(gltf):
    """Without the meshes, accessors and materials nothing uses any more, the rest reindexed."""
    gltf['meshes'], meshes = reindexed(gltf['meshes'], {n['mesh'] for n in gltf['nodes'] if 'mesh' in n})
    for node in gltf['nodes']:
        if 'mesh' in node:
            node['mesh'] = meshes[node['mesh']]
    primitives = [p for mesh in gltf['meshes'] for p in mesh['primitives']]
    skins = [s for s in gltf.get('skins', []) if 'inverseBindMatrices' in s]
    samplers = [s for animation in gltf.get('animations', []) for s in animation['samplers']]
    used = {i for p in primitives for i in [*p['attributes'].values(), p.get('indices')] if i is not None}
    used |= {s['inverseBindMatrices'] for s in skins} | {s[k] for s in samplers for k in ('input', 'output')}
    gltf['accessors'], accessors = reindexed(gltf['accessors'], used)
    for skin in skins:
        skin['inverseBindMatrices'] = accessors[skin['inverseBindMatrices']]
    for sampler in samplers:
        sampler.update(input=accessors[sampler['input']], output=accessors[sampler['output']])
    gltf['materials'], materials = reindexed(gltf.get('materials', []), {p['material'] for p in primitives if 'material' in p})
    for p in primitives:
        p['attributes'] = {k: accessors[i] for k, i in p['attributes'].items()}
        if 'indices' in p:
            p['indices'] = accessors[p['indices']]
        if 'material' in p:
            p['material'] = materials[p['material']]


def save(path, gltf, binary):
    """The model written without what nothing uses, down to the pictures and bytes."""
    drop_unused(gltf)
    gltf.setdefault('textures', [])
    gltf.setdefault('images', [])
    glb.write(path, gltf, glb.pruned(gltf, binary))


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = glb.read(path)
    without(gltf, set(sys.argv[2:]))
    save(path, gltf, binary)
