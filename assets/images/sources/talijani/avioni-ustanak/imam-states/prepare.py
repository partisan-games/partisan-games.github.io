"""Use the shared Italian aircraft state preparation."""
from pathlib import Path
from runpy import run_path

run_path(str(Path(__file__).resolve().parents[1] / 'prepare_states.py'))['prepare'](Path(__file__).resolve().parent)
