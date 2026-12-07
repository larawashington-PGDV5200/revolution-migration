"""W02 land-ad gallery per place (T-035, brief B-056).

Picks up to 6 illustrative land ads per map place from data/interim/ads.parquet,
with a LoC IIIF crop region and a selling-language excerpt (fixed keyword rule, no model).

Writes web/data/ad_gallery.json. Rerunnable: page sizes are cached in
data/interim/w02_page_sizes.json, so a rerun only fetches pages it has not seen.

Run from the repo root:  .venv/bin/python rx-pipeline/scripts/W02_ad_gallery.py
Needs internet on the first run (HF bucket RevolutionCrossroads_VLM_OCR + tile.loc.gov info.json).
"""
import json
import re
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import duckdb
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import config  # noqa: E402

ADS = config.INTERIM_DIR / "ads.parquet"
PLACES = config.PROJECT_DIR / "web" / "data" / "ads" / "ads_counties.json"
OUT = config.PROJECT_DIR / "web" / "data" / "ads" / "ad_gallery.json"
CACHE = config.INTERIM_DIR / "w02_page_sizes.json"
BUCKET = "RevolutionCrossroads/RevolutionCrossroads_VLM_OCR"
UA = {"User-Agent": "rx-pipeline/0.1 (academic research script)"}

N_PER_PLACE = 6
# The same tract re-advertised in new wording: keep only the most recent (Lara, 2026-12-03). Older ads, and
# any reprint of them, are dropped and the slot refills from the next candidate.
SAME_TRACT_OLDER = {
    "sn84024736_1808-09-20_ed1_p3_2-Text-28",  # vas_kingwilliam, William Brooke estate; kept 1810-03-16
    "sn84024011_1803-09-03_ed1_p1_0-Text-14",  # vas_westmoreland, Henry Lee deed of trust; kept 1805-11-19
}
PAD_X, PAD_Y = 80, 40  # IIIF full-size px added left/right and top/bottom (OCR boxes can clip italic line ends)
EXCERPT_MAX = 240   # characters, before the ellipses
LEN_CAP = 1500      # text length counts for rank only up to this (very long blocks are multi-notice)

# Selling words. Tier 1 describe the land itself; tier 2 is generic praise; tier 3 is "situated".
# The excerpt window starts at the first hit of the best tier present.
SELL_TIERS = [
    ["fertile", "well watered", "well-watered", "timber", "timbered", "meadow", "meadows",
     "mill seat", "mill-seat", "healthy situation", "healthy country", "healthy neighbourhood", "healthy neighborhood", "rich", "excellent", "orchard", "good soil"],
    ["valuable"],
    ["situated", "situate"],
]
SELL_RE = [re.compile(r"(?<![a-z])(" + "|".join(re.escape(w).replace(r"\ ", r"\s+") for w in t) + r")(?![a-z])", re.I)
           for t in SELL_TIERS]
SELL_ANY = re.compile("|".join(r.pattern for r in SELL_RE), re.I)
LAND_RE = re.compile(r"(?<![a-z])(?:land|lands|acres?|plantation|farm|tract|lot|lots)(?![a-z])", re.I)
LEGAL_RE = re.compile(r"(?<![a-z])(?:complainants?|defendants?|bill\s+in\s+chancery|in\s+chancery|decree|sheriff'?s?)(?![a-z])", re.I)


def collapse(s: str) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def excerpt(text: str):
    """Fixed keyword window: from the start of the sentence holding the first best-tier hit, ≤ EXCERPT_MAX chars."""
    t = collapse(text)
    hit, pos = None, 0
    for rx in SELL_RE:
        m = rx.search(t)
        if m:
            hit, pos = collapse(m.group(1)).lower(), m.start()
            break
    start = 0
    if hit:
        # back up to the sentence start (after . ; : or !), at most 100 chars before the hit
        lo = max(0, pos - 100)
        cut = max(t.rfind(c, lo, pos) for c in ".;:!")
        start = cut + 1 if cut >= 0 else (lo if lo > 0 else 0)
        if start > 0 and cut < 0:  # no sentence break: start at a word boundary
            sp = t.find(" ", start)
            start = sp + 1 if 0 <= sp < pos else start
    s = t[start:].lstrip(" ,")
    out = s
    if len(s) > EXCERPT_MAX:
        cut = s.rfind(" ", 0, EXCERPT_MAX)
        out = s[: cut if cut > EXCERPT_MAX // 2 else EXCERPT_MAX].rstrip(" ,;:") + " …"
    if start > 0:
        out = "… " + out
    return out, hit


# ---------- page sizes (chunk render vs IIIF full size) ----------

def load_cache():
    return json.loads(CACHE.read_text()) if CACHE.exists() else {"chunk": {}, "iiif": {}}


def save_cache(c):
    CACHE.write_text(json.dumps(c))


def chunk_size(cache, lccn, date, ed, page):
    """Width/height of the OCR render of this page, from the bucket's .chunks.json (one file per issue)."""
    stem = f"{lccn}_{date}_{ed}.pdf"
    if stem not in cache["chunk"]:
        from huggingface_hub import download_bucket_files
        rp = f"chronicling_america/{lccn}_parsed/{stem}/{stem}.chunks.json"
        with tempfile.TemporaryDirectory() as td:
            lp = Path(td) / "c.json"
            try:
                download_bucket_files(BUCKET, [(rp, str(lp))])
            except Exception as e:  # network or missing
                print("  bucket error", stem, e)
            cache["chunk"][stem] = ({str(p["page_number"]): [p["width"], p["height"]] for p in json.loads(lp.read_text())["pages"]}
                                    if lp.exists() else None)
    pages = cache["chunk"][stem]
    return None if pages is None else pages.get(str(page - 1))  # chunks count pages from 0


def iiif_size(cache, iiif):
    if not isinstance(iiif, str):
        return None
    if not cache["iiif"].get(iiif):  # failures (timeouts) are not cached: a rerun retries them
        try:
            with urllib.request.urlopen(urllib.request.Request(iiif + "/info.json", headers=UA), timeout=60) as r:
                info = json.load(r)
            cache["iiif"][iiif] = [info["width"], info["height"]]
        except Exception as e:
            print("  iiif error", iiif, e)
            return None
        finally:
            time.sleep(0.25)  # polite to tile.loc.gov
    return cache["iiif"][iiif]


def region(cache, ad):
    """Returns (region, (sx, sy)). Scale per page = IIIF full size / chunk render size, per axis.
    No fallback: a paper-wide constant (tried) put 2 of 2 checked crops in the wrong place."""
    cs = chunk_size(cache, ad.lccn, ad.date, ad.edition_order, ad.page)
    fs = iiif_size(cache, ad.iiif_service)
    if not fs:
        return None, None
    x0, y0, x1, y1 = json.loads(ad.block_bbox)
    if not cs:
        return None, None
    sx, sy = fs[0] / cs[0], fs[1] / cs[1]
    X0, Y0 = max(0, round(x0 * sx) - PAD_X), max(0, round(y0 * sy) - PAD_Y)
    X1, Y1 = min(fs[0], round(x1 * sx) + PAD_X), min(fs[1], round(y1 * sy) + PAD_Y)
    if X1 <= X0 or Y1 <= Y0:
        return None, None
    return f"{X0},{Y0},{X1 - X0},{Y1 - Y0}", (round(sx, 4), round(sy, 4))


# ---------- selection ----------

def candidates():
    # First usable printing of each run: earliest printing with date_ok and not is_fallback
    # (= is_run_first unless the run's first printing failed date_ok).
    df = duckdb.sql(f"""
        select * from (
          select *, row_number() over (partition by run_id order by issue_date, lccn, page, block_id) rn
          from '{ADS}' where date_ok and not is_fallback)
        where rn = 1""").df()
    df["text"] = df.block_text.map(collapse)
    df["n_sell"] = df.text.map(lambda t: len(SELL_ANY.findall(t)))
    df["legal"] = df.text.str.contains(LEGAL_RE)
    df["landish"] = df.text.str.contains(LAND_RE)
    df["is_text"] = df.block_type.eq("Text")  # headers' boxes often cover only the heading
    df["single"] = df.text.str.len() <= LEN_CAP  # longer blocks are usually several notices merged (a whole column)
    df["stated"] = df.acres.notna().astype(int) + df.price_as_stated.notna().astype(int)
    df["len_rank"] = df.text.str.len().clip(upper=LEN_CAP)
    df["date"] = df.issue_date.dt.strftime("%Y-%m-%d")
    df["dupkey"] = df.text.str.lower().str.replace(r"[^a-z]", "", regex=True).str[:150]
    df["shingles"] = df.text.map(shingles)
    return df.sort_values(["legal", "landish", "is_text", "single", "n_sell", "stated", "len_rank"],
                          ascending=[True, False, False, False, False, False, False])


def shingles(text: str, k: int = 3) -> frozenset:
    """Word 3-grams of the lower-cased, letters-only text (5-grams break too often on OCR noise)."""
    w = re.sub(r"[^a-z ]", " ", text.lower()).split()
    return frozenset(" ".join(w[i:i + k]) for i in range(max(1, len(w) - k + 1)))


def same_ad(a, b) -> bool:
    """Reprints that the B01 run grouping didn't merge: same first 150 letters, word-3-gram Jaccard >= 0.45,
    or >= 0.6 of the shorter text's 3-grams inside the longer one (OCR cut one printing short)."""
    if a.dupkey == b.dupkey:
        return True
    inter = len(a.shingles & b.shingles)
    if not inter:
        return False
    small = min(len(a.shingles), len(b.shingles))
    return inter / len(a.shingles | b.shingles) >= 0.45 or (small >= 10 and inter / small >= 0.6)


def pick(group: pd.DataFrame, cache, log):
    """Round-robin across decades (non-legal first), best rank first; skip ads whose crop can't be scaled."""
    chosen = []
    dropped = [ad for ad in group.itertuples() if ad.ad_id in SAME_TRACT_OLDER]
    for legal in (False, True):
        pool = group[group.legal == legal]
        queues = {d: list(g.itertuples()) for d, g in pool.groupby("decade", sort=False)}  # keeps rank order
        while len(chosen) < N_PER_PLACE and any(queues.values()):
            for d in list(queues):
                q = queues[d]
                while q:
                    ad = q.pop(0)
                    if ad.ad_id in SAME_TRACT_OLDER or any(same_ad(ad, x) for x in dropped):
                        log["same_tract"] = log.get("same_tract", 0) + 1
                        continue
                    if any(same_ad(ad, c[0]) for c in chosen):  # a reprint of an ad already picked
                        log["dupes"] += 1
                        continue
                    reg, scale = region(cache, ad)
                    if reg is None:
                        log["no_scale"].append(ad.ad_id)
                        continue
                    chosen.append((ad, reg, scale))
                    break
                if len(chosen) >= N_PER_PLACE:
                    break
    return chosen


def num(x):
    if x is None or pd.isna(x):
        return None
    return int(x) if float(x).is_integer() else float(x)


def build(cand, cache):
    log = {"no_scale": [], "scales": [], "dupes": 0}
    out = {}
    try:
        for i, (pid, g) in enumerate(cand.groupby("place_id", sort=True)):
            sel = pick(g, cache, log)
            if i % 20 == 0:
                save_cache(cache)
                print(f"{i} places, {sum(len(v) for v in out.values())} ads", flush=True)
            if not sel:
                continue
            rows = []
            for ad, reg, scale in sorted(sel, key=lambda s: (s[0].date, s[0].ad_id)):
                ex, hit = excerpt(ad.block_text)
                log["scales"].append(scale)
                rows.append({
                    "id": ad.ad_id, "paper": ad.paper_title, "date": ad.date, "page": int(ad.page),
                    "acres": num(ad.acres), "price": ad.price_as_stated if isinstance(ad.price_as_stated, str) else None,
                    "usd_acre": num(ad.usd_per_acre), "printings": int(ad.run_printings),
                    "iiif": ad.iiif_service, "region": reg, "excerpt": ex, "hit": hit, "issue": ad.issue_url,
                    **({"legal": True} if ad.legal else {}),
                })
            out[pid] = rows
    finally:
        save_cache(cache)
    return out, log


def main():
    place_ids = [p["place_id"] for p in json.loads(PLACES.read_text())]
    all_ids = sorted(set(duckdb.sql(f"select distinct place_id from '{ADS}'").df().place_id))
    cand = candidates()
    cache = load_cache()
    out, log = build(cand, cache)

    out = {k: out[k] for k in sorted(out)}
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))

    n_ads = sum(len(v) for v in out.values())
    print(f"\nwrote {OUT} ({OUT.stat().st_size / 1024:.0f} KB)")
    print(f"places with >=1 ad: {len(out)} / {len(all_ids)} in ads.parquet; "
          f"{len(set(out) & set(place_ids))} / {len(place_ids)} in ads_counties.json")
    print(f"ads: {n_ads}; with a selling word: {sum(1 for v in out.values() for a in v if a['hit'])}; "
          f"legal-notice fill-ins: {sum(1 for v in out.values() for a in v if a.get('legal'))}")
    print(f"candidates skipped for no page size: {len(log['no_scale'])}; skipped as reprints: {log['dupes']}")
    print("places with < 6 ads:", sum(len(v) < N_PER_PLACE for v in out.values()))
    sx = pd.Series([s[0] for s in log["scales"]])
    asp = pd.Series([s[0] / s[1] for s in log["scales"]])
    print("scale x (IIIF / chunk width) quantiles:", sx.quantile([0, .1, .5, .9, 1]).round(3).tolist(),
          "| share within 1.300-1.304:", round(sx.between(1.300, 1.304).mean(), 3),
          "| sx/sy range:", round(asp.min(), 3), round(asp.max(), 3))
    missing = sorted(set(all_ids) - set(out))
    print("places with no usable ad:", missing)
    print("ads_counties places with no ad:", sorted(set(place_ids) - set(out)))


if __name__ == "__main__":
    main()
