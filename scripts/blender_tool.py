"""Where Blender is, for the scripts that run it in the background."""
import glob
import os


def blender():
    """BLENDER, or the newest Blender under Program Files."""
    if os.environ.get('BLENDER'):
        return os.environ['BLENDER']
    return sorted(glob.glob('C:/Program Files/Blender Foundation/Blender */blender.exe'))[-1]
