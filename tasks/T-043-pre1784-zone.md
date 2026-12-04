# T-043 Native land: show the east as taken before 1784

Written 2026-12-04 from Lara's ask: the unshaded east reads as missing data; it was ceded before 1784, and the rest
is out of the time frame or has no data. Her message is the approval. The orchestrator wrote it.

## Goal
In the Native land view, shade the land taken before 1784 dark. Explain the unshaded areas in the legend and tooltips.

## Changes
1. Reuse the T-022 zone (D-030; colonial treaty lines 1763–1777, traced from R11; already excludes every Royce
   area): `before_1784` (16 pieces) and `before_1784_open` (northern NY, Maine, Vermont). Extract them from
   `archive/v2-exploded/data/native_land.topojson` into `web/data/before_1784.topojson` (297 KB; only their arcs are
   kept, plus slim properties).
2. Draw the zone dark neutral (beyond the ramp's darkest, earliest end) and the open areas faintly, under the cessions.
3. Tooltips:
   - Zone: "Taken before 1784", "Colonial treaties and purchases, not mapped by Royce", then the edge treaty and its
     uncertainty in km (or "Edge assumed", or "Inside the colonial treaty lines").
   - Open areas: their T-022 label; Maine and Vermont also say "Not yet researched".
4. Legend: add swatches "taken before 1784" and "not mapped: northern NY, VT, ME", plus the note "Unshaded: not yet
   ceded by 1840, or outside the United States." Update the Methodology text to match.

## Files
`web/data/before_1784.topojson` (new), `web/src/{config.js, data.js, main.js, panel.js, layers/native.js}`.

## Done when
The build passes, and a headless hover shows every new tooltip with no console errors.

## Why an agent
The orchestrator made the small wiring change directly. It reuses sourced data, so there are no new historical claims.

## Result (2026-12-04)
The build passes. A headless sweep of the Native land view showed the zone tooltips (inside, Fort Stanwix ±3 and
±15 km, Augusta 1763 ±30 km) and the three open areas, with no console errors. The Maine and Vermont notes are still
unverified, as in T-022. The extraction script was a one-off run kept in the session scratch folder; to rebuild,
re-extract from C01's output.

## Follow-up (Lara, 2026-12-04)
The legend lists reserves first, under the colour scale. The open areas share one fill with the zone (light grey, Lara), so the
legend has one swatch, "taken before 1784, or not mapped". The tooltips still tell the two apart.
Upstate New York (Lara): the land between the 1768 line and the Royce areas was unshaded. It is now a fourth open area,
`open:central_ny`: New York in 1840, minus the Royce cessions, the zone and the other open areas. That is 36,106 km²
after simplifying 0.003°; the slivers (418 km² or less, along Lake Champlain and the zone edges) were dropped. Its label:
"Central and western New York: taken by New York State treaties and private purchases from 1785, not mapped by Royce".
This follows the R1 state-cession rows: Fort Herkimer 1785, Phelps–Gorham 1788, and the Onondaga, Oneida and Cayuga
treaties of 1788–89. It was added with `.venv` shapely, using a one-off script in the session scratch folder.
