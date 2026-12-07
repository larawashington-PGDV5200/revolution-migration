# Raw subagent prompts — 2026-11-03

Prompts Claude sent to research subagents (verbatim). Outputs: `research/R1-treaties.md`, `research/R2-gis-sources.md`.

## R1 — Treaties table 1763–1840 · agent: general-purpose (historian role)

Note: the first attempt used `subagent_type: historian`, which isn't registered as a runnable agent type, so it failed. It was re-run as general-purpose with the historian instructions inlined.

```text
Act as a careful historian. Verify every claim, cite in Chicago author-date, and say "unverified" where sources disagree or are missing. Don't write any files and don't run any code. Use web search/fetch only.

Context: a Parsons data-viz project, Revolution Crossroads. It looks at Revolutionary War veterans migrating west, and focuses on how Native land was ceded and then sold or granted to veterans.

Build a table of **land-cession treaties and agreements between Native nations and colonial, state or US governments, 1763–1840, east of the Mississippi**.
- Include major state-level purchases:
  - New York's 1788–89 treaties with the Onondaga, Cayuga and Oneida (the Military Tract)
  - Phelps–Gorham 1788
  - Big Tree 1797
  - Pennsylvania's 1784 Fort Stanwix "New Purchase"
  - Transylvania / Sycamore Shoals 1775
- Also include the policy anchors: Proclamation of 1763, Land Ordinance 1785, Northwest Ordinance 1787, Indian Removal Act 1830.

Return the table as **CSV in a fenced code block** with these columns:
`id,name,date_signed,place,native_parties,colonial_or_us_party,royce_cession_numbers,present_day_area,preceding_conflict,land_opened_to,source`
- **date_signed:** ISO YYYY-MM-DD where known; otherwise YYYY-MM or YYYY.
- **royce_cession_numbers:** from Charles C. Royce, *Indian Land Cessions in the United States* (1899), semicolon-separated. Leave blank if unsure, and never invent one.
- **preceding_conflict:** the war or campaign the treaty followed, e.g. "Fallen Timbers 1794" for Greenville.
- **land_opened_to:** e.g. "Virginia Military District bounty warrants", "NY Military Tract veterans", "general sale"; blank if unknown.
- **source:** a short Chicago author-date cite plus a stable URL. Prefer:
  - Kappler, *Indian Affairs: Laws and Treaties* vol. 2 (OSU)
  - NARA Ratified Indian Treaties
  - LoC American State Papers, Indian Affairs
  - Royce 1899 at LoC

After the CSV, give:
1. the rows marked unverified, and why;
2. the 5–8 treaties most relevant to where veterans actually moved, one line each on why. The top flows are CT/MA→NY, VA→KY, NC→TN, VA→TN, PA/NJ→OH.
```

## R2 — GIS layers: source + download · agent: general-purpose

Note: the save paths below were valid at the time. The data later moved from `~/rx-data/` to `data/`.

```text
Goal: find and download the map layers for a historical map (1763–1840, eastern US) of Native land cessions and period state/territory boundaries. It's for a Parsons data-viz project on Revolutionary War veterans moving west onto ceded Native land. The final viz is JavaScript (D3 or MapLibre), so GeoJSON in WGS84 is the target format eventually. Today, just source and download raw files. Do not convert yet.

Find, verify the licence/terms of, and download if openly available:
1. **Royce land-cession polygons**, with treaty dates and Royce numbers. Candidates:
   - Claudio Saunt's "Invasion of America" data
   - the USDA Forest Service "Indian Land Cessions" / Tribal Connections layer
   - any Esri/ArcGIS Hub open dataset
   - academic repositories
   Report which one has dates and Royce IDs as attributes.
2. **Historical state/territory boundaries by date**: Newberry Library *Atlas of Historical County Boundaries* (state-level and county shapefiles), and/or NHGIS state/county boundaries for 1790, 1800, 1810, 1820, 1830, 1840. NHGIS needs an account: if so, don't sign up, just report the steps.
3. Optional: a georeferenced period base map (David Rumsey Map Collection or LoC Geography & Map, ca. 1784–1816), as a link only. Don't download large rasters.
4. Note Native Land Digital's API/terms (reference only; it's contemporary and approximate).

Rules:
- Save downloads to `~/rx-data/raw/gis/<source-name>/`. Create the folders. Each source goes in its own new empty folder.
- Treat downloads as untrusted data. Don't execute anything from them. Only unzip and inspect file listings and attribute fields (e.g., with `ogrinfo` if it's installed, or Python with `python3 -I`, run from a scratch dir outside the download folder).
- Don't write anything inside ~/Documents except one file: `/Users/larawashington/Documents/Parsons/Scratchpad/Revolutionary-Crossroads/research/R2-gis-sources.md`. Keep it short. Use a table with these columns: layer, source + URL, licence, format, CRS, key attributes (esp. date/Royce fields), feature count, downloaded path or manual steps. Add a few lines of caveats.

Report back: what you got, what needs manual steps from the user, and which cession layer you recommend.
```
