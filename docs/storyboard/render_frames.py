"""Render storyboard still frames from the exported web data (T-024 / V01).

Run from the repo root:  .venv/bin/python docs/storyboard/render_frames.py
Writes docs/storyboard/frames/*.png. Rough stills to agree on what each screen shows, not the final design.
"""
import json
import textwrap
from collections import Counter
from pathlib import Path

import geopandas as gpd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection
from matplotlib.patches import FancyBboxPatch, Rectangle
from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "web" / "data"
OUT = Path(__file__).resolve().parent / "frames"
OUT.mkdir(exist_ok=True)

# Palette from web/src/config.js
PAPER, INK, MUTED = "#f4efe4", "#2a1d14", "#6d5d4d"
LAND, STATE = "#ece4d4", "#968676"
STOPS = {2: "#e2a982", 3: "#c97543", 4: "#a24620", 5: "#5e220c"}
TEAL = "#266880"
WIDOW = "#8b7aa8"
REJECT = "#3b2a5c"
plt.rcParams["text.parse_math"] = False
plt.rcParams["font.family"] = ["Helvetica Neue", "Helvetica", "DejaVu Sans"]

# ---------- data ----------
proj = Transformer.from_crs("EPSG:4326", "+proj=aea +lat_1=29.5 +lat_2=45.5 +lat_0=37 +lon_0=-82 +datum=WGS84", always_xy=True)


def P(lon, lat):
    return proj.transform(np.asarray(lon), np.asarray(lat))


states = gpd.read_file(DATA / "borders.topojson", layer="states")
states = states[states["years"].astype(str).str.contains("1840")].set_crs("EPSG:4326")
states = states.to_crs(proj.target_crs)

stats = json.loads((DATA / "story_stats.json").read_text())
applied = json.loads((DATA / "applied.json").read_text())
ax_, ay_ = P(applied["lon"], applied["lat"])
a_widow = np.array(applied["declarant"]) == 1
a_born = np.array(applied["has_born"]) == 1

J = json.loads((DATA / "journeys_county.json").read_text())["journeys"]
for j in J:
    xs, ys = P([s[0] for s in j["stops"]], [s[1] for s in j["stops"]])
    j["xy"] = np.column_stack([xs, ys])
    j["cls"] = min(j["n_stops"], 5)

ads = json.loads((DATA / "ads.json").read_text())
vets = {}
for i in range(10):
    vets.update(json.loads((DATA / "veterans" / f"{i}.json").read_text()))

EXTENT = P([-94, -66.9], [29.5, 47.6])
xmin, xmax = EXTENT[0]
ymin, ymax = EXTENT[1]


# ---------- drawing helpers ----------
def curve(a, b, bend=0.2, n=16):
    """Quadratic curve from a to b, bending left of travel (as in the app)."""
    d = b - a
    mid = (a + b) / 2 + bend * np.array([-d[1], d[0]])
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * mid + t**2 * b


def segs(journeys, upto=None):
    out = []
    for j in journeys:
        xy = j["xy"][: (upto + 1) if upto else None]
        out += [curve(xy[i], xy[i + 1]) for i in range(len(xy) - 1)]
    return out


def frame(num, label):
    fig = plt.figure(figsize=(16, 9), dpi=100, facecolor=PAPER)
    ax = fig.add_axes([0.28, 0.02, 0.71, 0.96])
    ax.set_facecolor(PAPER)
    ax.set_xlim(xmin, xmax)
    ax.set_ylim(ymin, ymax)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.text(0.015, 0.965, f"FRAME {num}", fontsize=11, color=MUTED, weight="bold")
    fig.text(0.075, 0.965, label.upper(), fontsize=11, color=MUTED)
    return fig, ax


def base(ax, alpha=1.0):
    states.plot(ax=ax, color=LAND, edgecolor=STATE, linewidth=0.6, alpha=alpha, zorder=0)


def card(fig, heading, body, y=0.86, extra=None, width=34):
    fig.patches.append(FancyBboxPatch((0.015, 0.06), 0.26, 0.86, boxstyle="round,pad=0,rounding_size=0.006",
                                      transform=fig.transFigure, fc="#fcf9f2", ec="#ddd2bf", lw=1, zorder=5))
    h = textwrap.fill(heading, 20)
    fig.text(0.03, y, h, fontsize=25, color=INK, weight="bold", va="top", zorder=6, linespacing=1.15)
    nlines = h.count("\n") + 1
    yb = y - 0.06 * nlines - 0.02
    fig.text(0.03, yb, textwrap.fill(body, width), fontsize=13.5, color=INK, va="top", zorder=6, linespacing=1.45)
    return yb - 0.035 * (textwrap.fill(body, width).count("\n") + 1) - 0.03


def note(fig, text):
    fig.text(0.03, 0.08, textwrap.fill(text, 52), fontsize=9.5, color=MUTED, va="bottom", zorder=6, style="italic")


def legend(fig, items, y):
    for i, (c, t, kind) in enumerate(items):
        yy = y - i * 0.032
        if kind == "line":
            fig.lines.append(plt.Line2D([0.03, 0.05], [yy, yy], color=c, lw=3, transform=fig.transFigure, zorder=6))
        else:
            fig.lines.append(plt.Line2D([0.04], [yy], marker="o", ms=10, mfc="none" if kind == "ring" else c, mec=c,
                                        mew=2 if kind == "ring" else 0, transform=fig.transFigure, zorder=6))
        fig.text(0.058, yy, t, fontsize=11, color=INK, va="center", zorder=6)


def save(fig, name):
    fig.savefig(OUT / f"{name}.png", facecolor=PAPER)
    plt.close(fig)
    print("wrote", name)


def journeys_layer(ax, journeys, alpha=0.3, lw=0.7, color=None, z=2, upto=None, dots=True):
    order = sorted(journeys, key=lambda j: j["cls"])  # many-stop journeys on top
    for cls in (2, 3, 4, 5):
        js = [j for j in order if j["cls"] == cls]
        if not js:
            continue
        c = color or STOPS[cls]
        ax.add_collection(LineCollection(segs(js, upto), colors=c, linewidths=lw, alpha=alpha, zorder=z + cls * 0.1))
        if dots:
            pts = np.vstack([j["xy"][: (upto + 1) if upto else None] for j in js])
            ax.scatter(pts[:, 0], pts[:, 1], s=1.2, color=c, alpha=min(1, alpha * 1.5), lw=0, zorder=z + cls * 0.1)


f = stats["files"]["by_claim_type"]
main4 = ["S", "W", "R", "BLWT"]
other = stats["files"]["total"] - sum(f[k] for k in main4)

# ---------- Frame 0 ----------
fig, ax = frame("0", "title")
base(ax)
card(fig, "Where did the soldiers of the Revolution go?", "Pension files, 1818–1850s, tell where veterans and their widows lived, and where they had moved from.\n\nScroll ↓")
save(fig, "f00-title")

# ---------- Frame 1 ----------
fig, ax = frame("1", "how many served")
base(ax, 0.25)
y = card(fig, "Who served?", "Americans who served as Continental soldiers or militia, 1775–1783. No one knows exactly: men re-enlisted and were counted twice.")
ax.text(0.5, 0.52, "175,000–250,000", transform=ax.transAxes, ha="center", fontsize=64, weight="bold", color=INK)
ax.text(0.5, 0.43, "served, 1775–1783 (estimate)", transform=ax.transAxes, ha="center", fontsize=18, color=MUTED)
note(fig, "VERIFY with historian. Source: American Battlefield Trust (cite range).")
save(fig, "f01-served")

# ---------- Frame 2 ----------
fig, ax = frame("2", "what survives")
base(ax, 0.12)
card(fig, f"{stats['files']['total']:,} files survive",
     f"{f['S']:,} veterans' claims · {f['W']:,} widows' · {f['R']:,} rejected · {f['BLWT']:,} bounty land only · {other:,} other sheets.")
cols = {"S": STOPS[4], "W": WIDOW, "R": REJECT, "BLWT": "#b8a27a", "other": "#cfc5b3"}
names = {"S": "veterans' claims", "W": "widows' claims", "R": "rejected", "BLWT": "bounty land only", "other": "other sheets"}
units = []
for k in main4 + ["other"]:
    n = f.get(k, other) if k != "other" else other
    units += [k] * round(n / 100)
per_row = 40
w = (xmax - xmin) * 0.8 / per_row
x0 = xmin + (xmax - xmin) * 0.1
y0 = ymax - (ymax - ymin) * 0.15
for i, k in enumerate(units):
    r, c = divmod(i, per_row)
    ax.add_patch(Rectangle((x0 + c * w, y0 - r * w), w * 0.85, w * 0.85, fc=cols[k], ec="none", zorder=3))
legend(fig, [(cols[k], f"{names[k]}", "dot") for k in main4 + ["other"]], 0.5)
ax.text(x0, y0 - (len(units) // per_row + 2) * w, "1 square = 100 files", fontsize=11, color=MUTED, zorder=3)
save(fig, "f02-files")

# ---------- Frame 3 ----------
fig, ax = frame("3", "where they lived")
base(ax)
ax.scatter(ax_[~a_widow], ay_[~a_widow], s=2.6, color=STOPS[4], alpha=0.45, lw=0, zorder=2)
ax.scatter(ax_[a_widow], ay_[a_widow], s=2.6, color=WIDOW, alpha=0.5, lw=0, zorder=2)
y = card(fig, "Most said where they lived", f"When they applied, {stats['applied']['points']:,} claimants named a town or county.")
legend(fig, [(STOPS[4], f"veteran's home  {stats['applied']['by_declarant']['veteran']:,}", "dot"),
             (WIDOW, f"widow's home  {stats['applied']['by_declarant']['widow']:,}", "dot")], y)
note(fig, "Not drawn: ~20,300 claims that name only a state; ~16,200 with no place. Option: one ring per state.")
save(fig, "f03-applied")

# ---------- Frame 4 ----------
fig, ax = frame("4", "where he was born")
base(ax)
ax.scatter(ax_[~a_born], ay_[~a_born], s=1.2, color=STOPS[4], alpha=0.06, lw=0, zorder=1)
born_j = [j for j in J if j["stops"][0][3] == 0]
ax.add_collection(LineCollection([curve(j["xy"][-1], j["xy"][0]) for j in born_j], colors=STOPS[3], linewidths=0.6, alpha=0.25, zorder=2))
ax.scatter(ax_[a_born], ay_[a_born], s=3, color=STOPS[4], alpha=0.7, lw=0, zorder=3)
bx = np.array([j["xy"][0] for j in born_j])
ax.scatter(bx[:, 0], bx[:, 1], s=6, facecolor="none", edgecolor=INK, lw=0.4, alpha=0.5, zorder=3)
y = card(fig, "Some said where he was born", f"{stats['applied']['has_born']:,} homes connect back to a birthplace. The line grows from home to birthplace.")
legend(fig, [(STOPS[4], "home when he applied", "dot"), (INK, "birthplace", "ring"), (STOPS[3], "home → birthplace", "line")], y)
note(fig, "Fades: the 36,000 homes with no located birthplace drop to ~10%.")
save(fig, "f04-born")

# ---------- Frame 5.1–5.4 ----------
counts = stats["journeys"]["by_n_stops"]
for k in (2, 3, 4, 5):
    fig, ax = frame(f"5.{k-1}", "every move between")
    base(ax)
    on = [j for j in J if j["n_stops"] >= k]
    off = [j for j in J if j["n_stops"] < k]
    journeys_layer(ax, off, alpha=0.05, dots=False)
    journeys_layer(ax, on, alpha=0.45 if k < 4 else 0.8, lw=0.7 if k < 4 else 1.1, upto=None if k == 5 else k - 1)
    n_on = len(on)
    lbl = f"{k}+" if k == 5 else str(k)
    y = card(fig, "Some told every move", f"Counter: {lbl} places.\n{n_on:,} veterans named at least {k} places. The line redraws one stop at a time.")
    for i, tok in enumerate(["2", "3", "4", "5+"]):
        on_tok = tok == lbl
        fig.text(0.03 + i * 0.055, y - 0.02, tok, fontsize=24 if on_tok else 20, color=STOPS[5] if on_tok else "#b9ab98",
                 weight="bold" if on_tok else "normal", zorder=6, va="top")
        if i < 3:
            fig.text(0.03 + i * 0.055 + 0.028, y - 0.024, "→", fontsize=16, color="#b9ab98", zorder=6, va="top")
    legend(fig, [(STOPS[c], f"{'5+' if c == 5 else c} places  {counts['5+' if c == 5 else str(c)]:,}", "line") for c in (2, 3, 4, 5)], y - 0.1)
    save(fig, f"f05-{k-1}-moves-{lbl.replace('+', 'plus')}")

# ---------- Frame 5a ----------
fig, ax = frame("5a", "land ads interlude")
base(ax)
journeys_layer(ax, J, alpha=0.08, dots=False)
adx, ady = P(ads["lon"], ads["lat"])
for scope, style in ((0, "fill"), (1, "ring")):
    m = np.array(ads["scope"]) == scope
    cnt = Counter(zip(np.round(adx[m], -3), np.round(ady[m], -3)))
    xy = np.array(list(cnt.keys()))
    s = np.array(list(cnt.values())) * 6
    if style == "fill":
        ax.scatter(xy[:, 0], xy[:, 1], s=s, color=TEAL, alpha=0.22, lw=0, zorder=4)
    else:
        ax.scatter(xy[:, 0], xy[:, 1], s=s, facecolor="none", edgecolor=TEAL, lw=1.4, alpha=0.95, zorder=5)
a = stats["ads"]
y = card(fig, "Land for sale", "While they moved, newspapers advertised land: mostly local, but also in Kentucky, New York and Maine.")
legend(fig, [(TEAL, f"out-of-state land  {a['out_of_state']:,}", "ring"), (TEAL, f"in-state land  {a['in_state']:,}", "dot"),
             (STOPS[3], "journeys (faded)", "line")], y)
dec = a["by_decade"]
for i, d in enumerate(sorted(dec)):
    tot = dec[d]["in_state"] + dec[d]["out_of_state"]
    bx_ = 0.03 + i * 0.045
    hh = tot / 3652 * 0.12
    fig.patches.append(Rectangle((bx_, 0.2), 0.03, hh, transform=fig.transFigure, fc=TEAL, alpha=0.5, zorder=6))
    fig.text(bx_ + 0.015, 0.185, f"{d}s", fontsize=9, ha="center", va="top", color=MUTED, zorder=6)
fig.text(0.03, 0.34, "Ad runs by decade (peak 1800s)", fontsize=10, color=MUTED, zorder=6)
note(fig, "Papers skew to VA, PA, DC. Co-location, not cause.")
save(fig, "f05a-ads")

# ---------- Frame 6.1–6.4 ----------
themes = [("family", "Family"), ("age_health", "Age and health"), ("poverty", "Poverty"), ("land_work", "Land and work")]
by_id = {j["id"]: j for j in J}
for i, (t, tl) in enumerate(themes, 1):
    fig, ax = frame(f"6.{i}", f"why: {tl.lower()}")
    base(ax)
    on = [by_id[k] for k, v in vets.items() if any(r["theme"] == t for r in v["reasons"]) and k in by_id]
    journeys_layer(ax, J, alpha=0.04, dots=False)
    journeys_layer(ax, on, alpha=0.9, lw=1.3, color=STOPS[5])
    # one real quote: the shortest statement of this theme between 90 and 260 characters
    cands = [(v["name"], r) for k, v in vets.items() for r in v["reasons"] if r["theme"] == t and 90 < len(r["quote"]) < 260]
    name, r = min(cands, key=lambda c: len(c[1]["quote"])) if cands else ("—", {"quote": "", "page": ""})
    n_all = stats["reasons"]["by_theme"][t]
    y = card(fig, "Why did they move?", f"{tl}: {n_all:,} files give this reason; {len(on)} have a journey on the map.")
    q = textwrap.fill("“" + r["quote"].strip().capitalize() + "”", 40)
    fig.text(0.03, y - 0.02, q, fontsize=12, style="italic", color="#4a3a2c", va="top", zorder=6, linespacing=1.4)
    fig.text(0.03, y - 0.04 - 0.028 * (q.count("\n") + 1), f"— {name}, page {r['page']}", fontsize=11, color=MUTED, va="top", zorder=6)
    note(fig, "Quote picked automatically (shortest); read the page before it goes on the site.")
    save(fig, f"f06-{i}-why-{t}")

# ---------- Frame 7 ----------
fig, ax = frame("7", "harder to prove")
base(ax)
succ = [j for j in J if j["outcome"] == 0]
rej = [j for j in J if j["outcome"] == 1]
ax.add_collection(LineCollection(segs(succ), colors=STOPS[3], linewidths=0.7, alpha=0.3, zorder=2))
ax.add_collection(LineCollection(segs(rej), colors=REJECT, linewidths=0.7, alpha=0.3, zorder=3))
y = card(fig, "The more they moved, the harder it was to prove",
         "Among veterans who described their lives, 1 in 8 who named one place was rejected; 1 in 4 who named five or more.")
rb = stats["rejection_by_places"]
for i, k in enumerate(["1", "2", "3", "4", "5+"]):
    pct = rb[k]["pct"]
    yy = y - 0.03 - i * 0.04
    fig.patches.append(Rectangle((0.06, yy - 0.012), pct / 25 * 0.16, 0.024, transform=fig.transFigure, fc=REJECT, zorder=6))
    fig.text(0.03, yy, k, fontsize=11, va="center", color=INK, zorder=6)
    fig.text(0.065 + pct / 25 * 0.16, yy, f"{pct:.0f}%", fontsize=11, va="center", color=INK, zorder=6)
fig.text(0.03, y - 0.03 - 5 * 0.04, "places named → % rejected", fontsize=10, color=MUTED, zorder=6)
legend(fig, [(STOPS[3], "successful", "line"), (REJECT, "rejected", "line")], y - 0.29)
note(fig, f"Within {sum(rb[k]['files'] for k in ['1','2','3','4','5+']):,} S+R files with a readable declaration. Overall S+R {rb['all_s_r_pct']}%. VERIFY the explanation.")
save(fig, "f07-rejected")

# ---------- Frame 8 ----------
fig, ax = frame("8", "what a pension was worth")
base(ax, 0.15)
journeys_layer(ax, J, alpha=0.04, dots=False)
aw = stats["awards_v0"]
card(fig, "What a pension was worth",
     f"Typical award: ${aw['s_median_usd_year']:.0f} a year. Most common: ${aw['s_most_common_usd_year']:.0f} ($8 a month). Bounty land was paid in acres, not money.")
pick = []
for want in [("S", 96), ("S", 80), ("S", 240), ("W", 80)]:
    for k, v in vets.items():
        if v["claim"] == want[0] and v["award_usd_year"] and (want[1] is None or v["award_usd_year"] == want[1]) and k not in [p[0] for p in pick]:
            pick.append((k, v))
            break
acre = next(((k, v) for k, v in vets.items() if v["blw_acres"]), None)
cards = pick + ([acre] if acre else [])
for i, (k, v) in enumerate(cards):
    cx, cy = 0.33 + (i % 3) * 0.22, 0.55 - (i // 3) * 0.36
    fig.patches.append(FancyBboxPatch((cx, cy), 0.2, 0.3, boxstyle="round,pad=0,rounding_size=0.006", transform=fig.transFigure,
                                      fc="#fffdf8", ec="#ddd2bf", zorder=6))
    big = f"{v['blw_acres']:.0f} acres" if (acre and k == acre[0]) else f"${v['award_usd_year']:.0f} / yr"
    fig.text(cx + 0.012, cy + 0.27, big, fontsize=24, weight="bold", color=INK, va="top", zorder=7)
    fig.text(cx + 0.012, cy + 0.2, f"{v['name']}\n{v['claim']} · served {v['served']}", fontsize=11, color=MUTED, va="top", zorder=7)
    qt = v["award_quote"] if not (acre and k == acre[0]) else "bounty-land warrant"
    fig.text(cx + 0.012, cy + 0.12, textwrap.fill(f"“{qt}”", 30) + f"\npage {v['award_page'] or '—'}", fontsize=10.5, style="italic",
             color="#4a3a2c", va="top", zorder=7)
note(fig, f"Examples picked automatically from regex v0 ({aw['s_files_with_amount']:,} S files with a rate). Swap for checked examples: a private, a sergeant, an officer, a widow.")
save(fig, "f08-pension")

# ---------- Frame 9 ----------
fig, ax = frame("9", "explore")
base(ax)
journeys_layer(ax, J, alpha=0.3)
ends = Counter((round(j["xy"][-1][0], -3), round(j["xy"][-1][1], -3)) for j in J)
exy = np.array(list(ends.keys()))
ax.scatter(exy[:, 0], exy[:, 1], s=np.array(list(ends.values())) * 2.2, facecolor="none", edgecolor="#34241a", lw=0.6, alpha=0.7, zorder=6)
y = card(fig, "Explore", "Each line is one veteran's journey, stop by stop. Pick a veteran below or click a county.")
featured = ["111753435", "144222899", "54226180", "196101173", "54410312"]
for i, fid in enumerate(featured):
    v = vets.get(fid, {"name": fid, "n_stops": "?"})
    fig.text(0.03, y - i * 0.05, f"{v['name']}", fontsize=13, color="#8a3b17", va="top", zorder=6)
    fig.text(0.03, y - i * 0.05 - 0.022, f"{v['n_stops']} stops · {v.get('claim', '')}", fontsize=10, color=MUTED, va="top", zorder=6)
fig.text(0.03, 0.2, "Stops:  All · 2 · 3 · 4 · 5+        Ads:  in · out · both", fontsize=11, color=INK, zorder=6)
note(fig, "T-024 explore map: endpoint circles sized by journeys ending there.")
save(fig, "f09-explore")
