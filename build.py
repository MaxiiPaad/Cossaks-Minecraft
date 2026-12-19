"""Construit le paquet CurseForge avec Python 3.10+ et le JDK 17."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import struct
from io import BytesIO
import os
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
VERSION = "0.4.0"
INDEX = ROOT / "mods.lock.json"
CAMERA = "overrides/mods/cossaks-vue-" + VERSION + ".jar"


def porte():
    """Structure NBT originale de 7 × 5 × 3. Le vide reste libre dans le plan."""
    blocs = {}

    def poser(x, y, z, materiau):
        assert (x, y, z) not in blocs
        blocs[x, y, z] = materiau

    for z in (0, 2):
        for x in (0, 1, 5, 6):
            for y in range(3):
                poser(x, y, z, 0)
        for x in range(7):
            poser(x, 3, z, 0)
            if x % 2 == 0:
                poser(x, 4, z, 0)
    for x in (0, 6):
        for y in range(3):
            poser(x, y, 1, 1)
        poser(x, 4, 1, 0)
    for x in range(7):
        poser(x, 3, 1, 1)
    for x in (1, 5):
        poser(x, 2, 1, 1)
    poser(3, 4, 1, 1)
    assert len(blocs) == 64 and sum(blocs.values()) == 16

    def entier(n):
        return struct.pack(">i", n)

    def texte(s):
        return struct.pack(">H", len(s)) + s.encode("ascii")

    def champ(tag, nom, contenu):
        return bytes([tag]) + texte(nom) + contenu

    def liste(nom, tag, valeurs):
        return champ(9, nom, bytes([tag]) + entier(len(valeurs)) + b"".join(valeurs))

    def point(nom, coords):
        return liste(nom, 3, [entier(c) for c in coords])

    palette = ["minecraft:stone_bricks", "minecraft:oak_planks"]
    data = (
        champ(3, "DataVersion", entier(3465))
        + point("size", (7, 5, 3))
        + liste("palette", 10, [champ(8, "Name", texte(s)) + b"\0" for s in palette])
        + liste("blocks", 10, [
            point("pos", pos) + champ(3, "state", entier(blocs[pos])) + b"\0"
            for pos in sorted(blocs, key=lambda a: (a[1], a[0], a[2]))
        ])
        + liste("entities", 10, []) + b"\0"
    )
    return gzip.compress(champ(10, "", data), mtime=0)


def verifier(mods, dossier):
    ids, noms = set(), set()
    for mod in mods:
        if mod['projectID'] in ids or mod['filename'] in noms:
            raise ValueError('Mod en double')
        ids.add(mod['projectID'])
        noms.add(mod['filename'])
        if dossier:
            data = (dossier / mod['filename']).read_bytes()
            if len(data) != mod['size'] or hashlib.sha512(data).hexdigest() != mod['sha512']:
                raise ValueError('JAR modifié ' + mod['filename'])


def zipper(fichiers):
    tampon = BytesIO()
    with ZipFile(tampon, 'w') as archive:
        for chemin, contenu in sorted(fichiers.items()):
            info = ZipInfo(chemin, (2026, 12, 19, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, contenu, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(tampon) as archive:
        assert archive.testzip() is None
        assert {k: archive.read(k) for k in archive.namelist()} == fichiers
    return tampon.getvalue()


def arbre(dossier):
    return {f.relative_to(dossier).as_posix(): f.read_bytes() for f in dossier.rglob('*') if f.is_file()}


def compiler(libs):
    # Les sources ciblent les noms SRG du client Forge installé.
    libs = libs.resolve()
    jars = sorted(p for p in libs.rglob('*.jar') if not any(
        mot in p.as_posix() for mot in ('-server.jar', '/minecraft/server/', '-slim.jar', '-extra.jar')))
    if not any(j.name == 'forge-1.20.1-47.4.32-client.jar' for j in jars):
        raise ValueError('L’installation du client Forge 47.4.32 doit être complète.')
    dossier = ROOT / 'camera'
    code = sorted(str(f) for f in (dossier / 'src').rglob('*.java'))
    with TemporaryDirectory() as temporaire:
        subprocess.run(['javac', '-proc:none', '--release', '17', '-encoding', 'UTF-8',
                        '-cp', os.pathsep.join(map(str, jars)), '-d', temporaire, *code], check=True)
        fichiers = arbre(dossier / 'resources') | arbre(Path(temporaire))
        fichiers['META-INF/MANIFEST.MF'] = (
            b'Manifest-Version: 1.0\r\nMixinConfigs: cossaks_vue.mixins.json\r\n\r\n')
        return zipper(fichiers)


def construire(libs, dossier):
    mods = json.loads(INDEX.read_text(encoding='utf-8'))
    verifier(mods, dossier)
    manifeste = {
        'minecraft': {'version': '1.20.1', 'modLoaders': [{'id': 'forge-47.4.32', 'primary': True}]},
        'manifestType': 'minecraftModpack', 'manifestVersion': 1,
        'name': 'Cossaks Minecraft', 'version': VERSION, 'author': 'MaxiiPaad',
        'files': [{'projectID': m['projectID'], 'fileID': m['fileID'], 'required': True} for m in mods],
        'overrides': 'overrides'
    }
    commun = (ROOT / 'src/plans.js').read_bytes() + (ROOT / 'src/etats.js').read_bytes()
    serveur = 'overrides/kubejs/server_scripts/village.js'
    fichiers = {
        'manifest.json': (json.dumps(manifeste, indent=2) + '\n').encode(),
        'overrides/schematics/porte_du_bourg.nbt': porte(),
        CAMERA: compiler(libs),
        serveur: commun + (ROOT / serveur).read_bytes() + (ROOT / 'src/chantier.js').read_bytes(),
        'overrides/kubejs/client_scripts/atelier.js': commun + (ROOT / 'src/atelier_client.js').read_bytes(),
    }
    for chemin in ('overrides/config/effortlessbuilding-common.toml',
                   'overrides/kubejs/startup_scripts/atelier.js'):
        fichiers[chemin] = (ROOT / chemin).read_bytes()
    data = zipper(fichiers)
    sortie = ROOT / ('Cossaks-Minecraft-' + VERSION + '.zip')
    sortie.write_bytes(data)
    print(sortie.name, len(mods), 'mods externes + caméra', hashlib.sha256(data).hexdigest())


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--libraries', type=Path, required=True, help='Dossier libraries de Forge 47.4.32')
    cli.add_argument('--mods', type=Path, help='Vérifier la taille et SHA-512 des mods CurseForge')
    args = cli.parse_args()
    construire(args.libraries, args.mods)
