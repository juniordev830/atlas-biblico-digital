"""Package verified source files without replacing any existing path."""
from pathlib import Path
import hashlib
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
FILES = (
    '.github/workflows/ci.yml',
    '.gitignore',
    'LICENSE',
    'README.md',
    'docs/ENGENHARIA_REVERSA.md',
    'docs/FONTES.md',
    'docs/specs/busca-por-intervalo-de-versiculos.md',
    'docs/specs/limpar-filtros.md',
    'index.html',
    'package-lock.json',
    'package.json',
    'public/licenses/DM-Sans-OFL.txt',
    'public/licenses/geodata.txt',
    'public/licenses/project-MIT.txt',
    'public/licenses/react-MIT.txt',
    'public/licenses/react-dom-MIT.txt',
    'public/licenses/scheduler-MIT.txt',
    'scripts/browser.mjs',
    'scripts/package.py',
    'src/App.tsx',
    'src/Map.tsx',
    'src/assets/DM-Sans-LICENSE.txt',
    'src/assets/dm-sans.woff2',
    'src/land.json',
    'src/main.tsx',
    'src/places.ts',
    'src/style.css',
    'tests/atlas.test.ts',
    'tests/package_test.py',
    'tsconfig.json',
    'vite.config.ts',
)
def checked_path(path):
    path = path.absolute()
    if any(part.is_symlink() for part in (path, *path.parents)):
        raise ValueError("Links simbólicos não são permitidos.")
    return path.resolve()

def pack(output):
    output = checked_path(output)
    if output.is_relative_to(ROOT) or not output.parent.is_dir():
        raise ValueError("Escolha saída nova fora do repositório.")
    payloads = []
    for name in FILES:
        path = checked_path(ROOT / name)
        if not path.is_file() or not path.is_relative_to(ROOT):
            raise ValueError("Fonte inválida.")
        payloads.append((name, path.read_bytes()))
    with zipfile.ZipFile(output, "x", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in sorted(payloads):
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(output) as archive:
        assert archive.testzip() is None
    print("ZIP", output.stat().st_size, "bytes SHA256", hashlib.sha256(output.read_bytes()).hexdigest())

if __name__ == "__main__":
    pack(Path(sys.argv[1]))
