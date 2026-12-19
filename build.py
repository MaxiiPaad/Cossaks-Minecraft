"""Construit le .mrpack localement avec Python 3.10+ et la bibliothèque standard."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import struct
from urllib.parse import unquote, urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "modrinth.index.json"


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


def verifier(index, dossier):
    chemins = set()
    for mod in index["files"]:
        chemin = mod["path"]
        url = urlsplit(mod["downloads"][0])
        if (url.scheme != "https" or url.netloc != "cdn.modrinth.com"
                or chemin != "mods/" + unquote(url.path.split("/")[-1])
                or not chemin.endswith(".jar") or chemin.count("/") != 1
                or "\\" in chemin or chemin in chemins):
            raise ValueError(chemin)
        chemins.add(chemin)
        if dossier:
            contenu = (dossier / Path(chemin).name).read_bytes()
            if len(contenu) != mod["fileSize"]:
                raise ValueError(f"Taille incorrecte pour {chemin}")
            for algo in ("sha1", "sha512"):
                if hashlib.new(algo, contenu).hexdigest() != mod["hashes"][algo]:
                    raise ValueError(f"{algo} incorrect pour {chemin}")


def construire(dossier=None):
    index = json.loads(INDEX.read_text(encoding="utf-8"))
    verifier(index, dossier)
    fichiers = {
        INDEX.name: INDEX.read_bytes(),
        "overrides/schematics/porte_du_bourg.nbt": porte(),
    }
    for chemin in ("overrides/config/effortlessbuilding-common.toml",
                   "overrides/kubejs/startup_scripts/atelier.js"):
        fichiers[chemin] = (ROOT / chemin).read_bytes()
    # La même géométrie est chargée sur les deux côtés, sans état mutable partagé.
    serveur = "overrides/kubejs/server_scripts/village.js"
    client = "overrides/kubejs/client_scripts/atelier.js"
    plans = (ROOT / "src/plans.js").read_bytes()
    fichiers[serveur] = (ROOT / serveur).read_bytes() + plans + (ROOT / "src/chantier.js").read_bytes()
    fichiers[client] = plans + (ROOT / "src/atelier_client.js").read_bytes()
    sortie = ROOT / ("Cossaks-Minecraft-" + index["versionId"] + ".mrpack")
    with ZipFile(sortie, "w") as archive:
        for chemin, contenu in sorted(fichiers.items()):
            info = ZipInfo(chemin, (2026, 12, 19, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, contenu, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(sortie) as archive:
        assert archive.testzip() is None
        assert {k: archive.read(k) for k in archive.namelist()} == fichiers
    print(sortie.name, len(index["files"]), "mods", hashlib.sha256(sortie.read_bytes()).hexdigest())


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--mods", type=Path, help="Vérifier aussi les JAR déjà téléchargés dans ce dossier.")
    construire(cli.parse_args().mods)
