"""Bind the Orun cast to the unmodified Quaternius base used by the game."""

import argparse, io, struct, json, subprocess, tempfile, hashlib
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
import scipy.sparse as sp
from PIL import Image

MODELS = Path(__file__).resolve().parents[1] / "public/assets/models"
# Pinned input filenames and Git blob IDs. The fitting parameters depend on
# exact topology (including the part order for Nyra).
SOURCES = [
    ("Ila.glb", "cb794b6b9a59bfbc9570c0904b566d7d369b757a"),
    ("Irav the Hollow Monk.glb", "5279e5d3450c938748a424b7c806321ab8174f62"),
    ("Kesara.glb", "85a68e16016cca4d4895b778c11be29a267282be"),
    ("Knight.glb", "1538666168858dd97ba4805feb2e485d0c18fbd3"),
    ("Marshal Dara in Bronze River Armor.glb", "2b2cbbeabaa64bb8d8c4af4923c4fb53fc823304"),
    ("Master Vey.glb", "d4b049a2b224bbceb5aca2c19f4110573fa774c0"),
    ("Regent Sova.glb", "59afb18a1cf5172f7eca58a327cfb55ad277a3d5"),
    ("The Glass Widow.glb", "96ff01ca6f3c825299ed9bc2ce0c98e540e8a09e"),
    ("hellforged_behemoth__the_infernal_titan.glb", "b496e419f5160ec4f16b9ab6e3663e8cfcede4be"),
    ("krovath__the_bloodhorn_tyrant.glb", "e31c2936eddb2c09f3a58509a7c4a98488e7d1e2"),
    ("nyra_woman_warrior.glb", "fa87087add26d277f880bf7d9c2ff19c815b55a7"),
    ("rhaum__the_hellforged_colossus.glb", "c3512b4cd76005ab7e5e0a5afa50b58f75f5bab1"),
]


def read(p):
    d = Path(p).read_bytes()
    l = struct.unpack_from("<I", d, 12)[0]
    j = json.loads(d[20 : 20 + l])
    b = memoryview(d)[28 + l :]

    def buf(i):
        v = j["bufferViews"][i]
        o = v.get("byteOffset", 0)
        return b[o : o + v["byteLength"]]

    def get(i):
        a = j["accessors"][i]
        v = j["bufferViews"][a["bufferView"]]
        dt = {5126: "f4", 5125: "u4", 5123: "u2", 5121: "u1", 5122: "i2"}[a["componentType"]]
        w = {"VEC3": 3, "VEC4": 4, "SCALAR": 1, "VEC2": 2, "MAT4": 16}[a["type"]]
        el = np.dtype(dt).itemsize
        return np.ndarray(
            (a["count"], w),
            dt,
            buffer=buf(a["bufferView"]),
            offset=a.get("byteOffset", 0),
            strides=(v.get("byteStride", w * el), el),
        )

    return j, get, buf


def mats(j, i=0, m=np.eye(4)):

    n = j["nodes"][i]
    a = np.eye(4)
    a[:3, :3] = Rotation.from_quat(n.get("rotation", [0, 0, 0, 1])).as_matrix() @ np.diag(
        n.get("scale", [1] * 3)
    )
    a[:3, 3] = n.get("translation", [0] * 3)
    m = m @ (np.array(n["matrix"]).reshape(4, 4).T if "matrix" in n else a)
    if "mesh" in n:
        for p in j["meshes"][n["mesh"]]["primitives"]:
            yield m, p
    for c in n.get("children", []):
        yield from mats(j, c, m)


def parts(j):
    for root in j["scenes"][j.get("scene", 0)]["nodes"]:
        yield from mats(j, root)


# Artist landmarks in the front projection (420 units tall, centred, y down).
# Shoulder, elbow and wrist include depth. Last five entries describe the
# inner sleeve contour, hand cutoff, knee separation, and robe width.
profiles = {
    "Ila": ((36, 90, 0), (64, 145, -5), (89, 193, -1), (28, 43, 65), 235, 30, 32),
    "Irav": ((40, 82, -6), (60, 143, -14), (75, 198, -3), (35, 46, 58), 246, 35, 34),
    "Kesara": ((43, 99, -7), (66, 151, -11), (89, 202, 3), (36, 46, 63), 249, 34, 8),
    "Knight": ((54, 79, -11), (100, 122, 6), (143, 137, 40), (41, 52, 69), 164, 54, 38),
    "Dara": ((52, 91, -15), (73, 150, -21), (85, 199, -4), (42, 50, 63), 241, 43, 36),
    "Vey": ((50, 86, -11), (75, 150, -12), (94, 198, 0), (42, 53, 66), 244, 40, 19),
    "Sova": ((37, 107, -7), (58, 158, -9), (78, 203, 2), (28, 39, 55), 247, 32, 32),
    "Widow": ((34, 107, -12), (51, 164, -8), (66, 211, 10), (26, 36, 49), 254, 28, 45),
    "Behemoth": ((92, 117, -23), (125, 185, -32), (150, 258, 18), (75, 92, 103), 360, 68, 24),
    "Krovath": ((68, 104, -6), (93, 161, 3), (110, 220, 11), (49, 64, 81), 276, 48, 18),
    "Nyra": ((34, 88, 2), (47, 148, 0), (58, 192, 7), (29, 36, 42), 230, 16, 6),
    "Rhaum": ((81, 105, 0), (106, 168, 8), (120, 241, 34), (59, 71, 89), 317, 58, 16),
}


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(x):
    return x / np.maximum(1e-12, np.linalg.norm(x, axis=-1, keepdims=True))


def adjacency(v, faces):
    # UV islands must agree on their weights or the skin splits during a cut.
    _, first, rev = np.unique(v.round(3), axis=0, return_index=True, return_inverse=True)
    rev = rev.ravel()
    f = rev[faces]
    A = sp.csr_matrix(
        (np.ones(f.size), (f.ravel(), np.roll(f, 1, axis=1).ravel())), shape=(len(first),) * 2
    )
    A = A + A.T
    return A, first, rev


def bind(name, v, n, faces, joints, part):
    A, first, rev = adjacency(v, faces)
    sh, el, wr, border, end, knee, skirt = profiles[name]
    x, y, z = v[first].T
    ax = np.abs(x)
    # Piecewise mapping keeps shoes at ground level and eyes above the collar.
    height = np.interp(
        y,
        [0, sh[1], sh[1] + 65, 212 if sh[1] < 110 else 240, 320, 400, 420],
        [1.455 + sh[1] * 0.00415, 1.455, 1.16, 0.949, 0.54, 0.086, 0.0],
    )
    size = 0.00425
    body = np.stack([x * size, height, z * size - 0.03], axis=1)
    pos = body.copy()
    weights = np.zeros((len(x), 65))
    t = np.array([0.95, 1.075, 1.18, 1.31, 1.52, 1.60])
    for k, h in enumerate(t):
        low = t[k - 1] if k else -1.0
        high = t[k + 1] if k < 5 else 3.0
        weights[:, k + 1] = np.where(
            height < h, smooth(low, h, height) if k else 1, 1 - smooth(h, high, height) if k < 5 else 1
        )
    legs = 1 - smooth(0.87, 1.045, height)
    weights *= 1 - legs[:, None]
    split = smooth(-skirt, skirt, x)
    if name == "Nyra":
        split = smooth(-4, 4, x - 2)
        if part == 20:
            split[:] = 1
        blend = smooth(210, 288, y)
        pos[:, 0] += (split - 0.5) * 0.066 * blend
        pos[:, 2] -= (1 - split) * blend * 0.102
        body = pos.copy()
    for side, base in [(1, 55), (-1, 60)]:
        leg = legs * (split if side == 1 else 1 - split)
        shin = 1 - smooth(0.465, 0.61, height)
        foot = 1 - smooth(0.069, 0.164, height)
        toes = foot * smooth(0.019, 0.113, pos[:, 2])
        weights[:, base : base + 4] = leg[:, None] * np.stack(
            [1 - shin, shin - foot, foot - toes, toes], axis=1
        )
    # Close wide stances slightly to match the stock run and crouch cycles.
    pos[:, 0] -= (split * 2 - 1) * (knee * size - 0.114) * legs * 0.65
    # Below the elbow, a sleeve can come within millimetres of the skirt.
    # Use the connected forearms instead of an x threshold at the cuff.
    isolated = y > el[1] + 3
    sleeves = np.zeros(len(x))
    if name not in ["Knight", "Nyra", "Behemoth"]:
        _, labels = sp.csgraph.connected_components(A[isolated, :][:, isolated], directed=False)
        for label in np.unique(labels):
            ix = np.where(isolated)[0][labels == label]
            if len(ix) > 42 and y[ix].max() < end and ax[ix].mean() > border[1]:
                sleeves[ix] = np.sign(x[ix].mean())
    armMap = {}
    for side, base in [(1, 8), (-1, 32)]:
        S, E, W = np.array([sh, el, wr], float) * [side, -1, 1]
        if name == "Krovath" and side < 0:
            E[2] = -26
            W[2] = -44
        if name == "Nyra" and side < 0:
            S, E, W = np.array([[-32, -88, 1], [-43, -149, -3], [-45, -190, 2]])
        p = v[first] * [1, -1, 1]
        d0 = unit(E - S)
        d1 = unit(W - E)
        u0 = (p - E) @ d0
        u1 = (p - W) @ d1
        threshold = np.interp(y, [sh[1], el[1], wr[1]], border)
        if name == "Nyra" and side < 0:
            threshold -= np.interp(y, [88, 190], [0, 9])
        a = smooth(-3, 3, side * x - threshold) * smooth(sh[1] - 43, sh[1] - 8, y) * (y < end)
        if name == "Knight":
            a *= smooth(37, 55, ax)
        if name == "Nyra":
            a *= (z < 31) & (z > -25)
            if part not in [16, 17, 19, 22]:
                a[:] = 0
            if part == 22:
                a *= 1 - smooth(154, 185, y) * (1 - smooth(39, 49, ax) * (x < 0))
            if part in (16, 19):
                a[:] = float((side < 0) == (part == 16))
        if name in ["Behemoth", "Krovath", "Rhaum"]:
            a *= smooth(0, 13, ax - threshold + 6)
        a *= smooth(-23, 8, (p - S) @ d0 + np.maximum(0, ax - abs(S[0])) * 0.6)
        if name not in ["Knight", "Nyra", "Behemoth"]:
            a[isolated] = sleeves[isolated] == side
        if name == "Behemoth":
            a *= 1 - smooth(282, 355, y) * (1 - smooth(108, 122, ax))
        # On the clavicle blend the sleeve back into the original chest.
        elbow = smooth(-12, 12, u0)
        hand = smooth(-9, 6, u1)
        weights *= 1 - a[:, None]
        weights[:, base : base + 3] = a[:, None] * np.stack(
            [1 - elbow, elbow * (1 - hand), elbow * hand], axis=1
        )
        for off, (start, d, nextP) in enumerate([(S, d0, E), (E, d1, W), (W, d1, None)]):
            target = joints[base + off]
            # Use the shortest rotation towards the rig's outstretched arm.
            direction = np.array([side, 0, 0])
            cross = np.cross(d, direction)
            R = Rotation.from_rotvec(unit(cross) * np.arccos(np.clip(d @ direction, -1, 1))).as_matrix()
            dest = (p - start) @ R.T * size
            if nextP is not None:
                dest[:, 0] *= abs((joints[base + off + 1] - target)[0]) / (
                    np.linalg.norm(nextP - start) * size
                )
            armMap[base + off] = (dest + target, R)
    # Diffuse weights on the welded surface, independent of the normal/UV seams.
    L = sp.diags(1 / np.maximum(1, A.sum(axis=1).A1)) @ A
    for _ in range(5 if name != "Nyra" else 2):
        weights = weights * 0.48 + (L @ weights) * 0.52
    order = np.argsort(-weights, axis=1)[:, :4]
    w = np.take_along_axis(weights, order, axis=1)
    w /= w.sum(axis=1, keepdims=True)
    weights[:] = 0
    np.put_along_axis(weights, order, w, axis=1)
    norms = n.copy()
    for k, (dest, R) in armMap.items():
        factor = weights[:, k, None]
        pos += factor * (dest - body)
        norms += factor[rev] * (n @ R.T - n)
    return pos[rev], unit(norms), order[rev], w[rev]


def process(i, source, reduced, dest):
    name = list(profiles)[i]
    j, g, b = read(reduced)
    skeleton, data, _ = read(MODELS / "Kesara.glb")
    ib = data(skeleton["skins"][0]["inverseBindMatrices"])
    joints = np.linalg.inv(ib.reshape(-1, 4, 4).transpose(0, 2, 1))[:, :3, 3]
    out = {k: skeleton[k] for k in ["scene", "scenes", "nodes", "skins"]}
    out.update({k: j[k] for k in ["textures", "materials", "samplers"] if k in j})
    out.update(
        asset=read(source)[0]["asset"],
        bufferViews=[],
        accessors=[],
        images=[],
        meshes=[dict(name=name, primitives=[])],
    )
    out["asset"]["generator"] = "Orun / cast binding"
    out["nodes"][65]["name"] = name + "Body"
    binary = bytearray()

    def view(a):
        out["bufferViews"].append(dict(buffer=0, byteOffset=len(binary), byteLength=len(a)))
        binary.extend(a)
        binary.extend(bytes(-len(binary) % 4))
        return len(out["bufferViews"]) - 1

    def put(values, dtype="f4"):
        rows = values.astype(dtype)
        assert np.isfinite(rows).all()
        w = rows.shape[1]
        acc = dict(
            bufferView=view(rows.tobytes()),
            componentType={"f4": 5126, "u4": 5125, "u2": 5123, "u1": 5121}[dtype],
            count=len(rows),
            type={1: "SCALAR", 2: "VEC2", 3: "VEC3", 4: "VEC4", 16: "MAT4"}[w],
        )
        if w == 3:
            acc.update(min=rows.min(0).tolist(), max=rows.max(0).tolist())
        out["accessors"].append(acc)
        return len(out["accessors"]) - 1

    out["skins"][0]["inverseBindMatrices"] = put(ib)
    chunks = list(parts(j))
    raw = [g(p["attributes"]["POSITION"]) @ m[:3, :3].T + m[:3, 3] for m, p in chunks]
    full = np.vstack(raw)
    center = (full.min(0) + full.max(0)) / 2
    for part, ((m, p), xyz) in enumerate(zip(chunks, raw)):
        a = p["attributes"]
        v = (xyz - center) * 420 / np.ptp(full[:, 1])
        v[:, 1] = 210 - v[:, 1]
        n = unit(g(a["NORMAL"]) @ np.linalg.inv(m[:3, :3]))
        f = g(p["indices"]).reshape(-1, 3)
        # The source mesh comes with a fixed sword, scabbard and sash.
        # Leave the hands free for the equipment attached in Actor.equip.
        if name == "Nyra" and part in (14, 15, 18):
            continue
        pos, norm, order, weights = bind(name, v, n, f, joints, part)
        attributes = dict(
            POSITION=put(pos), NORMAL=put(norm), JOINTS_0=put(order, "u1"), WEIGHTS_0=put(weights)
        )
        for key, idx in a.items():
            if key.startswith("TEXCOORD"):
                attributes[key] = put(g(idx))
        out["meshes"][0]["primitives"].append(
            dict(attributes=attributes, indices=put(f.reshape(-1, 1), "u4"), material=p["material"])
        )
    if name == "Rhaum":
        out["materials"][0]["pbrMetallicRoughness"]["metallicFactor"] = 0.54
    color = {
        j["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
        for m in j["materials"]
    }
    for k, t in enumerate(j["images"]):
        im = Image.open(io.BytesIO(b(t["bufferView"])))
        cap = (2048 if name in ["Kesara", "Behemoth", "Krovath"] else 1536) if k in color else 1024
        if im.mode == "RGBA":
            cap = 512
        im.thumbnail((cap, cap), Image.Resampling.LANCZOS)
        fmt = "PNG" if im.mode == "RGBA" else "JPEG"
        stream = io.BytesIO()
        im.save(stream, fmt, quality=91, subsampling=0)
        out["images"].append(dict(mimeType="image/" + fmt.lower(), bufferView=view(stream.getvalue())))
    out["buffers"] = [dict(byteLength=len(binary))]
    head = json.dumps(out, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    dest.write_bytes(
        struct.pack("<4sIII4s", b"glTF", 2, len(head) + len(binary) + 28, len(head), b"JSON")
        + head
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("collection", type=Path, help="Local checkout of kasunchamara-git/3d-models")
    parser.add_argument("--gltfpack", default="gltfpack", help="gltfpack 1.3 executable")
    parser.add_argument("--only", choices=list(profiles))
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent / "built/cast")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for i, (name, (filename, blob)) in enumerate(zip(profiles, SOURCES, strict=True)):
        if args.only and args.only != name:
            continue
        source = args.collection / filename
        git_id = hashlib.sha1(f"blob {source.stat().st_size}\0".encode())
        with source.open("rb") as f:
            for chunk in iter(lambda: f.read(1048576), b""):
                git_id.update(chunk)
        if git_id.hexdigest() != blob:
            raise ValueError(f"Unexpected source revision: {source}")
        with tempfile.TemporaryDirectory() as tmp:
            bound = Path(tmp) / "bound.glb"
            reduced = source
            if name != "Nyra":
                reduced = Path(tmp) / "reduced.glb"
                ratio = "0.043" if name == "Kesara" else ("0.062" if i >= 8 else "0.032")
                subprocess.run(
                    [
                        args.gltfpack,
                        "-i",
                        source,
                        "-o",
                        reduced,
                        "-noq",
                        "-si",
                        ratio,
                        "-se",
                        "0.03",
                        "-sp",
                    ],
                    check=True,
                )
            process(i, source, reduced, bound)
            target = args.output / (name + ".glb")
            subprocess.run(
                [
                    args.gltfpack,
                    "-i",
                    bound,
                    "-o",
                    target,
                    "-cc",
                    "-ce",
                    "ext",
                    "-kn",
                    "-ke",
                    "-vpf",
                    "-vp",
                    "16",
                    "-vt",
                    "14",
                ],
                check=True,
            )
            print(name, target.stat().st_size)


if __name__ == "__main__":
    main()
