"""W01 declaration scans (T-034): NARA page image paths for every mapped veteran.

For each NAID in journeys_county.json: the declaration page (first `declaration` key page in
pages_decl, else the `fallback` key page, else the page of the first quoted stop) plus every
page the card cites (stops, reasons[].page). Image paths come from one remote DuckDB query of
the pension dataset (`pageImageURL`, rev pinned in config.py), stored without SCAN_PREFIX.
NARA serves these pages under two roots, `medialive/` and `medialz/` (about half each), so
SCAN_PREFIX is the host and the stored path keeps its root folder.

Output: {out}/{last digit of NAID}.json = {NAID: {"decl": p, "top": 0.0, "pages": {"p": path}[, "who": "widow"]}}

The printed "Regulations under the Act of June 7, 1832" form also matches the declaration test; it is
skipped as a banner (next key page, else the first quoted stop). In W files, "who": "widow" marks a
declaration page that reads as the widow's (WIDOW pattern below); otherwise it is left out.

Usage (from the repo root):
    .venv/bin/python rx-pipeline/scripts/W01_scans.py --src <web/data with journeys_county.json
        + veterans/> --out web/data/scans
"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import config  # noqa: E402
from rx import remote  # noqa: E402

SCAN_PREFIX = "https://catalog.archives.gov/"
ROOTS = ("medialive/", "medialz/")
TOP = 0.0  # banner crop start; no per-veteran rule (see web/data/scans/SOURCES.md)
REGULATIONS = r"(?i)^.{0,40}regulations? (under|adopted)"  # printed form, not a declaration
WIDOW = (r"(?i)\bwidow|\brelict\b|\bher (late )?husband\b|\bwife of\b"
         r"|act of (congress )?(passed )?(the )?(july|4th|fourth) .{0,20}18(36|38)|18(36|38|48)\b.{0,40}\bwidow")


def load_cards(src: Path) -> dict:
    cards = {}
    for f in sorted((src / "veterans").glob("*.json")):
        cards.update(json.loads(f.read_text()))
    return cards


def cited_pages(card: dict) -> list[int]:
    pages = [s[0] for s in card.get("stops") or [] if s and s[0] is not None]
    pages += [r["page"] for r in card.get("reasons") or [] if r.get("page") is not None]
    return [int(p) for p in pages]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--residents", action="store_true",
                    help="T-047: also scan the one-place veterans of residents.json (j = 0); existing entries in --out are kept as they are")
    a = ap.parse_args()

    journeys = json.loads((a.src / "journeys_county.json").read_text())["journeys"]
    naids = sorted({str(j["id"]) for j in journeys})
    claim = {str(j["id"]): j.get("claim") for j in journeys}
    cards = load_cards(a.src)
    old = {}
    if a.residents:
        for f in sorted(a.out.glob("[0-9].json")):
            old.update(json.loads(f.read_text()))
        extra = sorted({r[0] for v in json.loads((a.src / "residents.json").read_text()).values() for r in v if not r[2]})
        naids = sorted((set(naids) | set(extra)) - set(old))   # only the NAIDs not scanned yet
        claim.update({n: cards[n]["claim"] for n in extra if n in cards})
        print(f"residents: {len(extra)} one-place NAIDs; already scanned {len(old)}; to scan {len(naids)}")
    print(f"NAIDs in journeys: {len(naids)}; with a card: {sum(n in cards for n in naids)}")

    con = remote.connect()
    con.execute("create temp table want_naid as select unnest(?::varchar[]) as NAID", [naids])

    # Declaration key page per file: offs = 0 rows are the key pages; declaration beats fallback;
    # the printed regulations form is skipped. `widow` = the page reads as the widow's declaration.
    decl, widow = {}, set()
    for n, p, w in con.execute(f"""
        with k as (
            select NAID, pageNumber, kind, regexp_replace(left(text, 2500), '\\s+', ' ', 'g') as t
            from '{config.INTERIM_DIR / "pages_decl.parquet"}'
            where offs = 0 and NAID in (select NAID from want_naid)
        )
        select NAID, arg_min(pageNumber, (kind <> 'declaration', pageNumber)),
               arg_min(regexp_matches(t, ?), (kind <> 'declaration', pageNumber))
        from k where not regexp_matches(t, ?)
        group by 1
    """, [WIDOW, REGULATIONS]).fetchall():
        decl[n] = p
        if w:
            widow.add(n)
    want, decl_src = {}, Counter()
    for n in naids:
        cited = cited_pages(cards.get(n, {}))
        d = decl.get(n)
        if d is not None:
            decl_src["pages_decl"] += 1
        elif cited:
            d = cited[0]
            decl_src["first_stop"] += 1
        else:
            decl_src["none"] += 1
            continue
        want[n] = (int(d), sorted(set(cited) | {int(d)}))
    print("decl page from:", dict(decl_src))

    pairs = [(n, p) for n, (_, ps) in want.items() for p in ps]
    con.execute("create temp table want_page (NAID varchar, pageNumber bigint)")
    con.executemany("insert into want_page values (?, ?)", pairs)

    # One remote query: image URL for the wanted (NAID, page) pairs only.
    rows = con.execute(f"""
        select p.NAID::varchar, p.pageNumber::bigint, p.pageImageURL
        from '{remote.hf_url("pension")}' p
        join want_page w on p.NAID::varchar = w.NAID and p.pageNumber::bigint = w.pageNumber
    """).fetchall()
    urls, bad_prefix = {}, 0
    for n, p, u in rows:
        if not u or not u.startswith(tuple(SCAN_PREFIX + r for r in ROOTS)):
            bad_prefix += 1
            continue
        urls[(n, int(p))] = u[len(SCAN_PREFIX):]
    print("roots:", dict(Counter(v.split("/", 1)[0] for v in urls.values())))
    print(f"pages wanted {len(pairs)}, rows back {len(rows)}, bad/blank URL {bad_prefix}")

    parts = {str(i): {} for i in range(10)}
    for n, v in old.items():
        parts[n[-1]][n] = v
    miss = Counter()
    miss["no_decl_page"] = decl_src["none"]
    miss["not_in_cards"] = sum(n not in cards for n in naids if n not in want)
    for n, (d, ps) in want.items():
        pages = {str(p): urls[(n, p)] for p in ps if (n, p) in urls}
        if str(d) not in pages:
            miss["decl_image_missing"] += 1
            continue
        miss["cited_page_image_missing"] += len(ps) - len(pages)
        entry = {"decl": d, "top": TOP, "pages": pages}
        if claim.get(n) == "W" and n in widow and d == decl.get(n):
            entry["who"] = "widow"
        parts[n[-1]][n] = entry

    a.out.mkdir(parents=True, exist_ok=True)
    covered = 0
    for k, part in parts.items():
        f = a.out / f"{k}.json"
        f.write_text(json.dumps(dict(sorted(part.items())), separators=(",", ":")))
        covered += len(part)
        print(f"{f.name}: {len(part)} veterans, {f.stat().st_size / 1e6:.3f} MB")
    npages = sorted(len(v["pages"]) for p in parts.values() for v in p.values())
    print(f"covered {covered} in total, {covered - len(old)}/{len(naids)} of those scanned now; misses: {dict(miss)}")
    nw = sum("who" in v for p in parts.values() for v in p.values())
    print(f"widow declarations: {nw} of {sum(v == 'W' for v in claim.values())} W files")
    print(f"pages per veteran: median {npages[len(npages) // 2]}, max {npages[-1]}")


if __name__ == "__main__":
    main()
