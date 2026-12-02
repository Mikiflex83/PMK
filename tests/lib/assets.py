"""Resolve shipped JS under Koha/Plugin/PimpMyKoha/assets/."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'Koha' / 'Plugin' / 'PimpMyKoha' / 'assets'


def resolve_asset(rel: str) -> Path:
    clean = str(rel or '').lstrip('/')
    under_assets = ASSETS / clean
    if under_assets.exists():
        return under_assets
    under_root = ROOT / clean
    if under_root.exists():
        return under_root
    return under_assets
