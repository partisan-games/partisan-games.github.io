"""Build the Halifax comparison model while preserving the fuselage, interior, glazing, gear and propellers."""
import importlib.util
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/handley-page-halifax'
MATERIALS = (
    'N36-FACES,N35-FACES,N34-FACES,N28-FACES,Tube01-FACES,Line36-FACES,'
    'Line30-FACES,Line29-FACES,Line32-FACES,krilo_W15-FACES,krilo_W14-FACES,'
    'kil09-FACES,gor_oper04-FACES,gor_oper03-FACES,Cylinder01-FACES,'
    'Sphere01-FACES,Cylinder02-FACES,Cylinder03-FACES'
)


def run(*command):
    subprocess.run([str(value) for value in command], cwd=ROOT, check=True)


def main():
    spec = importlib.util.spec_from_file_location('blender_tool', ROOT / 'scripts/blender_tool.py')
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    with TemporaryDirectory() as temporary:
        source = Path(temporary) / 'source.glb'
        shutil.copyfile(HERE / 'model-source.glb', source)
        run('node', ROOT / 'scripts/glb-draco.mjs', '--undo', source)
        output = MODEL / 'light.glb'
        run(tool.blender(), '-b', '--factory-startup', '-P', ROOT / 'scripts/glb-decimate.py', '--',
            source, 6500, output, '--only', 'Body', '--materials', MATERIALS,
            '--keep', 0, '--texels', .04, '--shading', 1, '--tolerance', .003)
        run('node', ROOT / 'scripts/glb-draco.mjs', output)
        run('node', HERE / 'meshopt.mjs', output, output, HERE / 'meshopt-report.json', .002)


if __name__ == '__main__':
    main()
