#!/usr/bin/env python3
"""Helper for adding a project to Studio Peter Wedell's site (Sanity w5arpvh7/production).

The Sanity write token is NOT read here: the session's network proxy injects it
into requests to w5arpvh7.api.sanity.io. All HTTP goes through curl for that reason.

Manifest = TSV, one image per line, in display order:
    <path>\t<kind>\t<asset_id>
kind: cover | house | garden | skip      asset_id: filled in by `upload`

Commands:
  collect <out_dir> <src...>     copy images, numbered, skipping duplicates; writes <out_dir>/manifest.tsv
  sheet   <manifest> <out.jpg>   contact sheet with numbers and kinds (send it to the user)
  upload  <manifest>             upload rows without asset_id; writes ids back into the manifest
  create  <manifest> --title T --year Y --location L [--slug s] [--type residential]
          [--short-da ..] [--short-en ..] [--area ..] [--photographer ..] [--publish] [--update DOC_ID]
  fetch   <slug> <dir>           pull an existing project's images (thumbnails) into a manifest, to re-order
  check                          verify the write token works (dry run)
"""
import argparse, json, warnings, os, re, shutil, subprocess, sys, unicodedata, urllib.parse

PROJECT, DATASET = "w5arpvh7", "production"
API = f"https://{PROJECT}.api.sanity.io/v2024-10-01"
warnings.filterwarnings("ignore", category=DeprecationWarning)
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic")


def curl(args, data=None):
    cmd = ["curl", "-sS", "-m", "180"] + args
    out = subprocess.run(cmd, input=data, capture_output=True)
    if out.returncode:
        sys.exit(f"curl failed: {out.stderr.decode()}")
    try:
        return json.loads(out.stdout)
    except ValueError:
        sys.exit(f"Unexpected answer: {out.stdout[:300]!r}")


def query(groq, drafts=False):
    url = f"{API}/data/query/{DATASET}?query={urllib.parse.quote(groq)}"
    if drafts:
        url += "&perspective=raw"
    r = curl([url])
    if "result" not in r:
        sys.exit(f"Query failed: {r}")
    return r["result"]


def mutate(mutations, dry=False):
    url = f"{API}/data/mutate/{DATASET}" + ("?dryRun=true" if dry else "")
    r = curl(["-X", "POST", url, "-H", "Content-Type: application/json", "--data-binary", "@-"],
             json.dumps({"mutations": mutations}).encode())
    if "results" not in r:
        sys.exit(f"Mutation failed: {r}")
    return r


def read_manifest(p):
    rows = []
    for line in open(p, encoding="utf-8"):
        if line.strip():
            parts = line.rstrip("\n").split("\t") + ["", ""]
            rows.append([parts[0], parts[1] or "house", parts[2]])
    return rows


def write_manifest(p, rows):
    with open(p, "w", encoding="utf-8") as f:
        for r in rows:
            f.write("\t".join(r) + "\n")


def ahash(path):
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(path)).convert("L").resize((16, 16))
    px = list(im.getdata()); m = sum(px) / len(px)
    return [p > m for p in px]


def slugify(s):
    s = s.lower().replace("æ", "ae").replace("ø", "oe").replace("å", "aa")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def cmd_collect(a):
    os.makedirs(a.out, exist_ok=True)
    files = []
    for src in a.src:
        if os.path.isdir(src):
            for root, _, names in os.walk(src):
                files += [os.path.join(root, n) for n in sorted(names) if n.lower().endswith(IMG_EXT)]
        elif src.lower().endswith(IMG_EXT):
            files.append(src)
    kept, rows = [], []
    for f in files:
        try:
            h = ahash(f)
        except Exception as e:
            print(f"SKIP (cannot read) {f}: {e}"); continue
        best = min(((sum(x != y for x, y in zip(h, kh)), kf) for kh, kf in kept), default=(999, None))
        if best[0] <= 10:
            print(f"DUBLET  {f}  = {best[1]}"); continue
        dst = os.path.join(a.out, f"{len(kept)+1:03d}{os.path.splitext(f)[1].lower()}")
        shutil.copy(f, dst)
        if best[0] <= 30:
            print(f"MULIG DUBLET (tjek selv) {dst}  ~ {best[1]}  afstand {best[0]}")
        kept.append((h, dst)); rows.append([dst, "house", ""])
    write_manifest(os.path.join(a.out, "manifest.tsv"), rows)
    print(f"{len(rows)} unikke billeder -> {a.out}/manifest.tsv (alle sat til 'house'; ret kind + rækkefølge)")


def cmd_sheet(a):
    from PIL import Image, ImageDraw, ImageOps
    rows = [r for r in read_manifest(a.manifest) if r[1] != "skip"]
    W, H, cols = 300, 220, 6
    sheet = Image.new("RGB", (cols * W, ((len(rows) + cols - 1) // cols) * (H + 30)), (244, 239, 228))
    d = ImageDraw.Draw(sheet)
    lab = {"cover": "FORSIDE", "house": "hus", "garden": "have"}
    for i, (p, kind, _) in enumerate(rows):
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB"); im.thumbnail((W - 10, H - 10))
        x, y = (i % cols) * W, (i // cols) * (H + 30)
        sheet.paste(im, (x + (W - im.width) // 2, y + 5))
        d.text((x + 8, y + H + 5), f"{i:02d}  {lab.get(kind, kind)}", fill=(58, 57, 55))
    sheet.save(a.out, quality=85); print(a.out)


def cmd_upload(a):
    rows = read_manifest(a.manifest)
    for r in rows:
        if r[1] == "skip" or r[2]:
            continue
        name = slugify(os.path.splitext(os.path.basename(r[0]))[0]) + os.path.splitext(r[0])[1].lower()
        for attempt in range(3):
            ext = os.path.splitext(r[0])[1].lower().lstrip(".")
            mime = {"jpg": "jpeg", "tif": "tiff"}.get(ext, ext)
            res = curl(["-X", "POST", f"{API}/assets/images/{DATASET}?filename={urllib.parse.quote(name)}",
                        "-H", f"Content-Type: image/{mime}", "--data-binary", f"@{r[0]}"])
            if res.get("document", {}).get("_id"):
                r[2] = res["document"]["_id"]; break
        else:
            sys.exit(f"Upload failed for {r[0]}: {res}")
        write_manifest(a.manifest, rows)
        print("OK", r[0], r[2])
    print("Alle billeder har asset-id.")


def image(ref, key=None, garden=None):
    d = {"_type": "image", "asset": {"_type": "reference", "_ref": ref}}
    if key: d["_key"] = key
    if garden is not None: d["garden"] = garden
    return d


def cmd_create(a):
    rows = [r for r in read_manifest(a.manifest) if r[1] != "skip"]
    if any(not r[2] for r in rows):
        sys.exit("Kør `upload` først: nogle rækker mangler asset-id.")
    covers = [r for r in rows if r[1] == "cover"]
    if len(covers) != 1:
        sys.exit("Præcis én række skal have kind=cover.")
    gallery = [image(r[2], f"img-{i}", r[1] == "garden") for i, r in enumerate(x for x in rows if x[1] != "cover")]
    fields = {"cover": image(covers[0][2]), "gallery": gallery}
    if a.update:
        base = a.update.removeprefix("drafts.")
        pub = query(f'*[_id=="{base}"][0]', drafts=True)
        if not pub:
            sys.exit(f"Fandt ikke {base}")
        pub["_id"] = "drafts." + base
        target = base if a.publish else "drafts." + base
        muts = [] if a.publish else [{"createIfNotExists": pub}]
        muts.append({"patch": {"id": target, "set": fields}})
        mutate(muts, a.dry_run); print(f"Opdateret {target}" + (" (dry run)" if a.dry_run else "")); return
    slug = a.slug or slugify(a.title)
    if query(f'count(*[_type=="project" && slug.current=="{slug}"])', drafts=True):
        sys.exit(f"Slug '{slug}' findes allerede: vælg --slug eller brug --update.")
    doc = {"_id": ("" if a.publish else "drafts.") + slug, "_type": "project",
           "title": {"_type": "localizedString", "da": a.title, "en": a.title_en or a.title},
           "slug": {"_type": "slug", "current": slug}, "type": a.type, **fields}
    if a.short_da or a.short_en:
        doc["shortDescription"] = {"_type": "localizedText", "da": a.short_da or "", "en": a.short_en or a.short_da or ""}
    for k in ("year", "location", "area", "photographer"):
        if getattr(a, k):
            doc[k] = getattr(a, k)
    mutate([{"createOrReplace": doc}], a.dry_run)
    print(("DRY RUN: " if a.dry_run else "") + f"Oprettet {doc['_id']} med forside + {len(gallery)} billeder ({sum(g['garden'] for g in gallery)} have).")


def cmd_fetch(a):
    p = query(f'*[_type=="project" && slug.current=="{a.slug}"]|order(_updatedAt desc)[0]'
              '{_id,"cover":cover.asset._ref,"gallery":gallery[]{"ref":asset._ref,garden}}', drafts=True)
    if not p:
        sys.exit("Fandt ikke projektet.")
    os.makedirs(a.dir, exist_ok=True)
    items = [(p["cover"], "cover")] + [(g["ref"], "garden" if g.get("garden") else "house") for g in p.get("gallery") or []]
    rows = []
    for i, (ref, kind) in enumerate(items):
        _, h, dims, ext = ref.split("-")
        url = f"https://cdn.sanity.io/images/{PROJECT}/{DATASET}/{h}-{dims}.{ext}?w=900"
        dst = os.path.join(a.dir, f"{i:03d}.{ext}")
        subprocess.run(["curl", "-sS", "-m", "60", "-o", dst, url], check=True)
        rows.append([dst, kind, ref])
    write_manifest(os.path.join(a.dir, "manifest.tsv"), rows)
    print(f"{p['_id']}: {len(rows)} billeder -> {a.dir}/manifest.tsv")


def cmd_check(a):
    r = mutate([{"create": {"_id": "drafts.claude-check", "_type": "project", "title": {"da": "x"}}}], dry=True)
    print("Skriveadgang OK", r.get("transactionId"))


ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sp = ap.add_subparsers(dest="cmd", required=True)
p = sp.add_parser("collect"); p.add_argument("out"); p.add_argument("src", nargs="+"); p.set_defaults(f=cmd_collect)
p = sp.add_parser("sheet"); p.add_argument("manifest"); p.add_argument("out"); p.set_defaults(f=cmd_sheet)
p = sp.add_parser("upload"); p.add_argument("manifest"); p.set_defaults(f=cmd_upload)
p = sp.add_parser("create"); p.add_argument("manifest")
p.add_argument("--title"); p.add_argument("--title-en"); p.add_argument("--slug")
p.add_argument("--year", type=int); p.add_argument("--location"); p.add_argument("--area"); p.add_argument("--photographer")
p.add_argument("--type", default="residential", choices=["residential", "interior", "renovation"])
p.add_argument("--short-da"); p.add_argument("--short-en")
p.add_argument("--publish", action="store_true"); p.add_argument("--update"); p.add_argument("--dry-run", action="store_true"); p.set_defaults(f=cmd_create)
p = sp.add_parser("fetch"); p.add_argument("slug"); p.add_argument("dir"); p.set_defaults(f=cmd_fetch)
p = sp.add_parser("check"); p.set_defaults(f=cmd_check)
a = ap.parse_args()
if a.cmd == "create" and not a.update and not a.title:
    ap.error("--title kræves (undtagen med --update)")
a.f(a)
