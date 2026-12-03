"""Render storyboard still frames for the v3 story (docs/STORY.md, Gurdin Burnham opening).

Run from the repo root:  .venv/bin/python docs/storyboard/render_frames.py
Writes docs/storyboard/frames/*.png from the exported web data. Rough stills to agree on what each
screen shows, not the final design. The v2 frames and script are in git history (before 2026-12-03).
"""
import json
import textwrap
from pathlib import Path

import geopandas as gpd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import FancyBboxPatch
from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "web" / "data"
CROPS = Path(__file__).resolve().parent / "burnham"
OUT = Path(__file__).resolve().parent / "frames"
OUT.mkdir(exist_ok=True)
for old in OUT.glob("*.png"):
    old.unlink()

# Palette from web/src/config.js
PAPER, INK, MUTED = "#f4efe4", "#2a1d14", "#6d5d4d"
LAND, STATE = "#ece4d4", "#968676"
STOPS = {2: "#e2a982", 3: "#c97543", 4: "#a24620", 5: "#5e220c"}
HERO = "#8a2c0c"
COUNTY_RAMP = ["#efe3c0", "#e8d39f", "#dfbf7c", "#d3a85b", "#c38f3f", "#ad7629"]
CESSION = LinearSegmentedColormap.from_list("ces", ["#efe6ec", "#d6bccf", "#b58cac", "#8a5e84", "#5a3352"])
RESERVE, TOWN = "#3a1f36", "#4a4038"
plt.rcParams["text.parse_math"] = False
plt.rcParams["font.family"] = ["Helvetica Neue", "Helvetica", "DejaVu Sans"]

AEA = "+proj=aea +lat_1=29.5 +lat_2=45.5 +lat_0=37 +lon_0=-82 +datum=WGS84"
proj = Transformer.from_crs("EPSG:4326", AEA, always_xy=True)


def P(lon, lat):
    return proj.transform(np.asarray(lon), np.asarray(lat))


# ---------- data ----------
states = gpd.read_file(DATA / "borders.topojson", layer="states")
states = states[states["years"].astype(str).str.contains("1840")].set_crs("EPSG:4326").to_crs(AEA)
counties = gpd.read_file(DATA / "counties_1840.topojson").set_crs("EPSG:4326", allow_override=True).to_crs(AEA)
cessions = gpd.read_file(DATA / "cessions.topojson").set_crs("EPSG:4326", allow_override=True).to_crs(AEA)
stats = json.loads((DATA / "story_stats.json").read_text())
towns = json.loads((DATA / "urban_places.json").read_text())
reserves = json.loads((DATA / "reserves.json").read_text())
last = json.loads((DATA / "last_residence.json").read_text())

J = json.loads((DATA / "journeys_county.json").read_text())["journeys"]
for j in J:
    xs, ys = P([s[0] for s in j["stops"]], [s[1] for s in j["stops"]])
    j["xy"] = np.column_stack([xs, ys])
    j["cls"] = min(j["n_stops"], 5)

# Burnham's 15 hand-checked stops (STORY.md table), snapped to county centres (places.parquet;
# Charleston District approximate). NC is a label on the line, not a stop.
B = [
    ("East Hartford, CT", -72.70, 41.78, "1756"),
    ("Charleston, SC", -80.05, 32.90, "~1784"),
    ("Powhatan Co., VA", -77.91, 37.54, "~1789"),
    ("East Hartford, CT", -72.70, 41.78, "~1792"),
    ("Powhatan Co., VA", -77.91, 37.54, "~1794"),
    ("Buckingham Co., VA", -78.57, 37.57, "~1795"),
    ("Campbell Courthouse", -79.10, 37.18, "~1798"),
    ("Fincastle", -79.83, 37.55, "~1799"),
    ("Preston's Ironworks", -81.09, 36.94, "~1801"),
    ("Wayne Co., KY", -84.79, 36.79, "~1806"),
    ("Knox Co., TN", -83.86, 36.01, "~1817"),
    ("Vigo Co., IN", -87.39, 39.45, "~1821"),
    ("Edgar Co., IL", -87.75, 39.72, "May 1832"),
    ("Vigo Co., IN", -87.39, 39.45, "by 1835"),
]
bx, by = P([b[1] for b in B], [b[2] for b in B])
BXY = np.column_stack([bx, by])

LABEL_AT = {"Powhatan Co., VA": (8, -12, "left"), "Buckingham Co., VA": (-8, 6, "right"),
            "Campbell Courthouse": (-8, -12, "right"), "Fincastle": (-8, 6, "right"), "Edgar Co., IL": (-8, 6, "right")}
FULL = P([-94, -66.9], [29.5, 47.6])


# ---------- drawing helpers ----------
def curve(a, b, bend=0.2, n=24):
    d = b - a
    mid = (a + b) / 2 + bend * np.array([-d[1], d[0]])
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * mid + t**2 * b


def segs(js):
    out = []
    for j in js:
        xy = j["xy"]
        out += [curve(xy[i], xy[i + 1]) for i in range(len(xy) - 1)]
    return out


def frame(num, label, lon=(-94, -66.9), lat=(29.5, 47.6)):
    fig = plt.figure(figsize=(16, 9), dpi=100, facecolor=PAPER)
    ax = fig.add_axes([0.28, 0.02, 0.71, 0.96])
    ax.set_facecolor(PAPER)
    (x0, x1), (y0, y1) = P(lon, lat)
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_aspect("equal", adjustable="datalim")
    ax.axis("off")
    fig.text(0.015, 0.965, f"FRAME {num}", fontsize=11, color=MUTED, weight="bold")
    fig.text(0.075, 0.965, label.upper(), fontsize=11, color=MUTED)
    return fig, ax


def base(ax, alpha=1.0):
    states.plot(ax=ax, color=LAND, edgecolor=STATE, linewidth=0.6, alpha=alpha, zorder=0)


def outline(ax, z=3):
    states.plot(ax=ax, facecolor="none", edgecolor=STATE, linewidth=0.5, zorder=z)


def card(fig, heading, body, y=0.86, width=36):
    fig.patches.append(FancyBboxPatch((0.015, 0.06), 0.26, 0.86, boxstyle="round,pad=0,rounding_size=0.006",
                                      transform=fig.transFigure, fc="#fcf9f2", ec="#ddd2bf", lw=1, zorder=5))
    h = textwrap.fill(heading, 22)
    fig.text(0.03, y, h, fontsize=22, color=INK, weight="bold", va="top", zorder=6, linespacing=1.15)
    yb = y - 0.052 * (h.count("\n") + 1) - 0.02
    b = textwrap.fill(body, width)
    fig.text(0.03, yb, b, fontsize=12.5, color=INK, va="top", zorder=6, linespacing=1.45)
    return yb - 0.031 * (b.count("\n") + 1) - 0.02


def crop(fig, name, y_top, typed, h=0.16, caption=""):
    """Scan crop on top, typed transcription under it (STORY.md: making the handwriting legible)."""
    img = plt.imread(CROPS / name)
    ih, iw = img.shape[:2]
    w = min(0.23, h * iw / ih * 9 / 16)
    a = fig.add_axes([0.03, y_top - h, w, h], zorder=7)
    a.imshow(img, cmap="gray")
    a.axis("off")
    t = textwrap.fill(typed, 44)
    fig.text(0.03, y_top - h - 0.012, t, fontsize=10.5, family="serif", color="#3a2a1c", va="top", zorder=7, linespacing=1.35)
    yy = y_top - h - 0.012 - 0.026 * (t.count("\n") + 1)
    if caption:
        fig.text(0.03, yy, caption, fontsize=9, color=MUTED, va="top", zorder=7)
    return yy - 0.03


def note(fig, text):
    fig.text(0.03, 0.075, textwrap.fill(text, 56), fontsize=9.5, color=MUTED, va="bottom", zorder=6, style="italic")


def save(fig, name):
    fig.savefig(OUT / f"{name}.png", facecolor=PAPER)
    plt.close(fig)
    print("wrote", name)


def journeys_layer(ax, js, alpha=0.3, lw=0.6, z=4):
    for cls in (2, 3, 4, 5):
        sel = [j for j in js if j["cls"] == cls]
        ax.add_collection(LineCollection(segs(sel), colors=STOPS[cls], linewidths=lw, alpha=alpha, zorder=z + cls * 0.1))


def burnham(ax, upto, faded_before=0, labels=True, lw=2.4, alpha=1.0, z=8):
    """Draw his route through stop index `upto`; stops before `faded_before` drawn thin."""
    for i in range(min(upto, len(B) - 1)):
        c = curve(BXY[i], BXY[i + 1], bend=0.12)
        thin = i < faded_before
        ax.plot(c[:, 0], c[:, 1], color=HERO, lw=1.0 if thin else lw, alpha=(0.35 if thin else 1) * alpha, zorder=z,
                solid_capstyle="round")
    pts = BXY[: upto + 1]
    ax.scatter(pts[:, 0], pts[:, 1], s=26, color=HERO, edgecolor=PAPER, lw=1, zorder=z + 1, alpha=alpha)
    if labels:
        seen = set()
        for i in range(upto + 1):
            name = B[i][0]
            if name in seen or i < faded_before:
                continue
            seen.add(name)
            dx, dy, ha = LABEL_AT.get(name, (7, 5, "left"))
            txt = "Vigo Co., IN  ~1821, again by 1835" if name == "Vigo Co., IN" and upto == len(B) - 1 else f"{name}  {B[i][3]}"
            ax.annotate(txt, BXY[i], xytext=(dx, dy), textcoords="offset points", fontsize=9.5, ha=ha,
                        color=INK, zorder=z + 2, weight="bold" if i == upto else "normal")


def nc_label(ax):
    m = curve(BXY[1], BXY[2], bend=0.12)[12]
    ax.annotate("North Carolina  ~1787", m, xytext=(8, -2), textcoords="offset points", fontsize=9.5, style="italic",
                color=MUTED, zorder=10)


def county_class(d, breaks=(2, 6, 18, 45, 90)):
    return int(np.searchsorted(breaks, d, side="right"))


counties["cls"] = [county_class(d) if m and d == d else -1 for d, m in zip(counties["density"], counties["matched"])]


def choropleth(ax, max_cls=5):
    for c in range(6):
        sel = counties[counties["cls"] == c]
        color = COUNTY_RAMP[min(c, max_cls)] if c <= max_cls else COUNTY_RAMP[max_cls]
        sel.plot(ax=ax, color=color, edgecolor="#fcf9f2", linewidth=0.15, zorder=1)
    counties[counties["cls"] == -1].plot(ax=ax, color="#fcf9f2", edgecolor="#e6dccb", linewidth=0.15, zorder=1)


def town_pop(t):
    return t["pop"][max(t["pop"], key=int)]


def towns_layer(ax, scale=1.0, labels=True):
    tx, ty = P([t["lon"] for t in towns], [t["lat"] for t in towns])
    s = np.array([np.sqrt(town_pop(t)) for t in towns]) * 0.9 * scale
    ax.scatter(tx, ty, s=s, color=TOWN, edgecolor=PAPER, lw=0.8, zorder=9)
    if labels:
        for t, x, y in zip(towns, tx, ty):
            if town_pop(t) > 40000:
                ax.annotate(t["name"], (x, y), xytext=(6, 4), textcoords="offset points", fontsize=9, color=INK, zorder=10)


def legend_ramp(fig, colors, labels, y, title):
    fig.text(0.03, y, title, fontsize=10, color=MUTED, zorder=6)
    for i, (c, l) in enumerate(zip(colors, labels)):
        fig.patches.append(plt.Rectangle((0.03 + i * 0.037, y - 0.035), 0.035, 0.018, transform=fig.transFigure, fc=c,
                                         ec="none", zorder=6))
        fig.text(0.03 + i * 0.037, y - 0.04, l, fontsize=8.5, color=INK, va="top", zorder=6)


js = stats["journeys"]
lr = stats["last_residence"]
EAST = ((-84.0, -60.0), (31.0, 43.5))
WEST = ((-91.0, -75.0), (34.0, 41.5))
HOME = ((-74.2, -71.2), (40.9, 42.4))

# ---------- 1 Born ----------
fig, ax = frame("1", "born", *HOME)
base(ax)
burnham(ax, 0)
y = card(fig, "Born in East Hartford, 1756", "Gurdin Burnham told the court where he was born, from the family register kept by his father.")
y = crop(fig, "54114332_p6_birth.jpg", y, "He states that he was born in East Hartford in the State of Connecticut on the 13. day of "
         "February 1756. this his age he gives from the family register kept by his father.", caption="from his declaration, p. 6")
note(fig, "Close on Hartford Co., CT. Point at the county centre (snapped). Crop above, typed text below, quoted words highlighted in both.")
save(fig, "f01-born")

# ---------- 2 Enlisted ----------
fig, ax = frame("2", "enlisted at home", (-76.5, -67.5), (40.2, 43.2))
base(ax)
burnham(ax, 0)
ax.annotate("enlisted here, May 1775", BXY[0], xytext=(8, -16), textcoords="offset points", fontsize=11, color=HERO, zorder=10)
y = card(fig, "Enlisted at home, May 1775", "A drummer at 19, he enlisted where he was born. He served on land and at sea until 1779.")
fig.text(0.03, y, "Side panel: his service story", fontsize=10, color=MUTED, zorder=6)
side = fig.add_axes([0.72, 0.1, 0.26, 0.8], zorder=7)
side.axis("off")
side.add_patch(FancyBboxPatch((0, 0), 1, 1, boxstyle="round,pad=0,rounding_size=0.01", transform=side.transAxes,
                              fc="#fffdf8", ec="#ddd2bf"))
side.text(0.06, 0.95, "His service, as he told it", fontsize=14, weight="bold", color=INK, va="top", transform=side.transAxes)
items = ["1775 · drummer, Capt. Pitkin; Roxbury, Cohasset", "1776 · fireship against the Phoenix and Rose",
         "1777–78 · Continental ship Alfred; jailed at Barbados, exchanged at Martinique", "1779 · brig Nancy; New York prison ship"]
for i, t in enumerate(items):
    side.text(0.06, 0.86 - i * 0.075, textwrap.fill(t, 42), fontsize=10, color=INK, va="top", transform=side.transAxes)
img = plt.imread(CROPS / "54114332_p7_fireship.jpg")
ia = fig.add_axes([0.735, 0.33, 0.23, 0.09], zorder=8)
ia.imshow(img, cmap="gray")
ia.axis("off")
side.text(0.06, 0.27, textwrap.fill("“…left him naked & severely & powerfully burnt by the flash of powder in the explosion "
                                    "to swim to shore a distance of two miles.”", 44), fontsize=10, family="serif",
          color="#3a2a1c", va="top", transform=side.transAxes)
side.text(0.06, 0.06, "from his declaration, p. 7 · “he said”: only his file supports the swim", fontsize=8.5, color=MUTED,
          transform=side.transAxes)
note(fig, "Camera stays on East Hartford. No service route drawn. Side panel scrolls with the card.")
save(fig, "f02-enlisted")

# ---------- 3 Buckingham ----------
fig, ax = frame("3", "to buckingham", *EAST)
base(ax)
burnham(ax, 5, labels=True)
nc_label(ax)
y = card(fig, "To Buckingham County, where he married",
         "After the war: Charleston, North Carolina, Powhatan, home, Powhatan again; then Buckingham, “there married”.")
y = crop(fig, "54114332_p8_postwar.jpg", y, "…In about a year moved to Buckingham county in said State there married and "
         "staid about 3 years.", h=0.12, caption="from his declaration, p. 8")
ad = plt.imread(CROPS / "sn84024742_1777-08-08_ed1_p6_54114332_ad.jpg")
aa = fig.add_axes([0.80, 0.30, 0.16, 0.56], zorder=9)
aa.imshow(ad, cmap="gray")
aa.axis("off")
aa.set_title("Land for sale here, 1777", fontsize=10, color=INK, loc="left")
fig.text(0.80, 0.28, textwrap.fill("“about 1200 acres of very rich TOBACCO LAND … I believe no place in Virginia is "
                                   "healthier than hereabouts.” Virginia Gazette, 8 Aug 1777, placed by Anthony Winston.", 34),
         fontsize=9.5, family="serif", color="#3a2a1c", va="top", zorder=9)
note(fig, "Line runs fast through stops 2–6 (names flash), lands on Buckingham. Ad pinned there: it is for the place, ~20 years before he married.")
save(fig, "f03-buckingham")

# ---------- 4 West ----------
fig, ax = frame("4", "west, and back", *WEST)
base(ax)
burnham(ax, len(B) - 1, faded_before=5)
y = card(fig, "West, and back to his children",
         "Campbell, Fincastle, the ironworks, the Holston; Kentucky, Tennessee, Indiana; Illinois in May 1832. Then back to Vigo:")
y = crop(fig, "54114332_p4_reason.jpg", y, "“Having three sons and one daughter living in Indiana, only five miles from his former "
         "residence in Illinois he moved with his wife, (both being old and infirm) so as to have the comfort and assistance "
         "of their Children", h=0.2, caption="from his transfer, p. 4 (1835)")
note(fig, "Camera follows the line west; the short hop back to Vigo lands with the quote. Years marked ~ are worked out from durations.")
save(fig, "f04-west")

# ---------- 5 Zoom out ----------
fig, ax = frame("5", "zoom out: all journeys")
base(ax)
journeys_layer(ax, J, alpha=0.28)
burnham(ax, len(B) - 1, labels=False, lw=2.2)
y = card(fig, f"{js['veterans']:,} journeys",
         f"Burnham is one of {js['veterans']:,} veterans in these files whose moves we can draw. Most name 2 places "
         f"({js['by_n_stops']['2']:,}); {js['by_n_stops']['5+']:,} name 5 or more. He names 15.")
for i, k in enumerate(["2", "3", "4", "5+"]):
    yy = y - i * 0.032
    fig.lines.append(plt.Line2D([0.03, 0.05], [yy, yy], color=STOPS[min(int(k[0]), 5) if k != "5+" else 5], lw=3,
                                transform=fig.transFigure, zorder=6))
    fig.text(0.058, yy, f"{k} places  {js['by_n_stops'][k]:,}", fontsize=11, color=INK, va="center", zorder=6)
note(fig, "Camera pulls back from Vigo; lines draw in. Stop order is the order told; extracted by rule, not hand-checked.")
save(fig, "f05-all-journeys")

# ---------- 6 Settlement ----------
dens_labels = ["<2", "2–6", "6–18", "18–45", "45–90", "90+"]
for step, (max_cls, show_towns, tag) in enumerate([(2, False, "a-filling"), (5, True, "b-towns")]):
    fig, ax = frame(f"6{'ab'[step]}", "settlement")
    choropleth(ax, max_cls)
    outline(ax)
    journeys_layer(ax, J, alpha=0.06, lw=0.5, z=5)
    if show_towns:
        towns_layer(ax)
    y = card(fig, "Settlement", "The counties fill in: people per square mile in 1840. The circles are the largest towns: "
             "about one American in twenty lived in an urban place in 1790, about one in ten in 1840.")
    legend_ramp(fig, COUNTY_RAMP, dens_labels, y - 0.02, "people per sq mi, 1840")
    if show_towns:
        fig.lines.append(plt.Line2D([0.04], [y - 0.12], marker="o", ms=10, color=TOWN, transform=fig.transFigure, zorder=6))
        fig.text(0.058, y - 0.12, f"largest towns ({len(towns)})", fontsize=11, color=INK, va="center", zorder=6)
    note(fig, "6a: mid-reveal, counties filling light → dark toward their 1840 class (not a timeline). 6b: full 1840 fill; "
         "journeys stay on top, faded; town circles grow in and take priority. VERIFY the urban %.")
    save(fig, f"f06{tag}")

# ---------- 7 Native land ceded ----------
for step, (yr, show_res, tag) in enumerate([(1810, False, "a-1810"), (1840, True, "b-1840")]):
    fig, ax = frame(f"7{'ab'[step]}", "native land ceded")
    base(ax)
    sel = cessions[cessions["year"] <= yr]
    sel.plot(ax=ax, color=[CESSION((y_ - 1784) / 56) for y_ in sel["year"]], edgecolor="#fcf9f2", linewidth=0.3,
             alpha=0.85, zorder=2)
    outline(ax)
    journeys_layer(ax, J, alpha=0.1, lw=0.5, z=5)
    if show_res:
        rx, ry = P([r["lon"] for r in reserves], [r["lat"] for r in reserves])
        ax.scatter(rx, ry, s=18, color=RESERVE, edgecolor=PAPER, lw=0.8, zorder=9)
    ax.text(0.97, 0.05, str(yr), transform=ax.transAxes, ha="right", fontsize=40, weight="bold", color="#8a5e84", alpha=0.8)
    y = card(fig, "At the same time, Native land was being ceded",
             "Each shaded area is land that a treaty ceded to the United States, coloured by the year of the treaty, "
             "1784 to 1840. The dots are reserves that Native communities kept inside ceded land.")
    legend_ramp(fig, [CESSION(i / 4) for i in range(5)], ["1784", "", "1812", "", "1840"], y, "year ceded")
    note(fig, f"{len(sel)} of 260 areas by {yr}. Settlement dims, journeys stay faded. Co-location, not cause. "
         "Leaves out land taken before 1784 or by the states.")
    save(fig, f"f07{tag}")

# ---------- 8 Where they ended up ----------
fig, ax = frame("8", "where they ended up")
base(ax)
lx, ly = P([r["lon"] for r in last], [r["lat"] for r in last])
n = np.array([r["n_veterans"] for r in last])
o = np.argsort(-n)
ax.scatter(lx[o], ly[o], s=n[o] * 1.1, color=STOPS[3], alpha=0.55, edgecolor=STOPS[5], lw=0.5, zorder=4)
vigo = next(r for r in last if r["place_id"] == "ins_vigo")
vx, vy = P(vigo["lon"], vigo["lat"])
ax.scatter([vx], [vy], s=vigo["n_veterans"] * 1.1 + 30, facecolor="none", edgecolor=HERO, lw=2, zorder=6)
ax.annotate(f"Burnham, Vigo Co. ({vigo['n_veterans']})", (vx, vy), xytext=(10, -14), textcoords="offset points",
            fontsize=10, color=HERO, zorder=7)
for r in sorted(last, key=lambda r: -r["n_veterans"])[:3]:
    x_, y_ = P(r["lon"], r["lat"])
    ax.annotate(f"{r['label']} {r['n_veterans']}", (x_, y_), xytext=(12, 6), textcoords="offset points", fontsize=9, color=INK, zorder=7)
y = card(fig, "Where they ended up",
         f"Every veteran in these files whose last known home we can place to a county, including the "
         f"{lr['veterans_single_place']:,} who named only one place: {lr['veterans']:,} veterans in {lr['places']:,} counties. "
         f"Circle size = number of veterans.")
for i, k in enumerate([500, 100, 10]):
    yy = y - 0.03 - i * 0.05
    fig.lines.append(plt.Line2D([0.045], [yy], marker="o", ms=np.sqrt(k * 1.1), color=STOPS[3], alpha=0.55,
                                transform=fig.transFigure, zorder=6))
    fig.text(0.075, yy, f"{k} veterans", fontsize=10.5, color=INK, va="center", zorder=6)
note(fig, "Towns rolled up into counties (B-059). Most veterans name 1–2 places; Burnham names 15.")
save(fig, "f08-last-residence")

# ---------- 9 Explore ----------
fig, ax = frame("9", "explore")
base(ax)
journeys_layer(ax, J, alpha=0.25)
y = card(fig, "Explore", "Turn layers on and off. Click a county for its veterans.")
rows = [("Veterans", ["Last known residence", "Moves (journeys)"]),
        ("Context", ["Land ads", "County population", "Largest towns", "Native land ceded", "Reserves"])]
yy = y
for head, chips in rows:
    fig.text(0.03, yy, head, fontsize=10, color=MUTED, zorder=6)
    yy -= 0.035
    for c in chips:
        fig.text(0.04, yy, f"▢  {c}", fontsize=11.5, color=INK, zorder=6)
        yy -= 0.032
    yy -= 0.015
note(fig, "Layer design for Explore: later.")
save(fig, "f09-explore")
