# Revolution Migration

> [!IMPORTANT]
> ### [↗ Launch Live Interactive Visualization](https://larawashington-pgdv5200.github.io/revolution-migration/)
> **Live site:** https://larawashington-pgdv5200.github.io/revolution-migration/

Where did Revolutionary War veterans go after the war, and on whose land did they settle?  
An interactive cartographic narrative and exploratory map showing post-war veteran journeys onto ceded Native land, 1763–1840, alongside the newspaper land ads and the treaties that opened the frontier.

Created by Lara Washington for Major Studio 1, MS Data Visualization at Parsons School of Design. 

## Abstract

*Revolution Migration* maps Revolutionary War veterans’ journeys as told from their pension declarations, revealing the westward expansion of the 19th century.

**Methodology** 
Primary records were queried remotely with DuckDB from two CC0 corpora published by [Revolution Crossroads](https://huggingface.co/RevolutionCrossroads) on Hugging Face: 78,745 National Archives Revolutionary War pension and bounty-land warrant files (76,076 claim files across S, W, R, and BLWT series) and 1770–1810 issues of Library of Congress *Chronicling America* newspapers with block-level OCR. 

[`rx-pipeline/`](rx-pipeline/) uses text-matching to pull locations from pension file declarations and newspaper land ads against Newberry Library *Atlas of Historical County Boundaries* shapes and pre-1850 US post offices (Blevins and Helbock 2021). 

To provide wider historical context for this project, data is used from 1840 census county densities (Forstall 1996) and Native treaty cessions and reserves (Royce 1899 via USDA Forest Service; Kappler 1904). 

Comparing every recorded interstate move in declarations with state-only stops (`18,990` moves) against the mapped county- and town-level dataset (`12,558` moves) confirms that omitting state-only records lowers headcount without distorting migration structure: `11,691` (`61.6%`) moves match the exact veteran and corridor, all `10` of the top `10` corridors match (`8` in the same rank), and overall corridor shares align at `90.3%` overlap (*r* = `0.992`).

**Results** 
The final deck.gl web application starts with a guided narrative following veteran Gurdin Burnham's journey, then ties to the wider project and historical context. It ends on an Explore mode with `13,469` multi-stop veteran journeys (`32,828` stops across `1,103` counties), `42,797` last known veteran residences (`1,165` counties), `6,336` county-level land-sale ads (`255` counties), `1,276` matched 1840 county population densities, and `257` Native treaty cessions (`1784–1840`) with `59` mapped reserves—backed by inline declaration transcripts, National Archives page scans, and Library of Congress newspaper crops.

## Final visualization

[Live interface](https://larawashington-pgdv5200.github.io/revolution-migration/) (source in [`web/`](web/), deployed via [`.github/workflows/pages.yml`](.github/workflows/pages.yml)).  
**Animation:** [All veteran journeys video (`prototypes/final/all-journeys.mov`)](prototypes/final/all-journeys.mov)

| Guided story: opening | Land for sale context | Stated reasons for moving |
|---|---|---|
| ![Title view](prototypes/final/title.png) | ![Land ad frame](prototypes/final/land-ad.png) | ![Move reason frame](prototypes/final/move-reason.png) |

| 1840 county settlement | Native land cessions (1784–1840) | Explore: map & veteran card |
|---|---|---|
| ![Settlements frame](prototypes/final/settlements.png) | ![Native land frame](prototypes/final/native-land.png) | ![Explore mode](prototypes/final/explore.png) |

![Explore veteran declaration drawer](prototypes/final/explore-veteran.png)

## Data sources & processing

### Core corpora: Revolution Crossroads (CC0)
Queried remotely with DuckDB from [Revolution Crossroads](https://huggingface.co/RevolutionCrossroads); no raw Hugging Face archives are stored locally ([`ai-log/DECISIONS.md`](ai-log/DECISIONS.md)).

| Dataset | Scope in pipeline | Used for |
|---|---|---|
| [NARA Revolutionary War Pension Files](https://huggingface.co/datasets/RevolutionCrossroads/nara_revolutionary_war_pension_files) | 78,745 files (76,076 claim files) | Veteran journeys (`13,469` journeys, `32,828` stops), last known residences (`42,797` veterans), move reasons, awards, and NARA page scan links |
| [LoC *Chronicling America*, 1770–1810](https://huggingface.co/datasets/RevolutionCrossroads/loc_chronicling_america_1770-1810) & [RevX OCR](https://huggingface.co/datasets/RevolutionCrossroads/RevX_OCR_results) | 1770–1810 newspapers | County-level land-sale ads (`6,336` ads across `255` counties) and Library of Congress IIIF crop gallery |

### Historical gazetteers & context layers

| Layer / Reference | Source | Notes |
|---|---|---|
| Historical boundaries | Newberry Library, [*Atlas of Historical County Boundaries*](https://digital.newberry.org/ahcb/downloads/united_states.html) | Historical county gazetteer (`1763–1870`) and 1840 US state/county borders |
| Post offices | Blevins & Helbock (2021), [*US Post Offices*](https://doi.org/10.7910/DVN/NUKCNA) | Town-to-county matching for pre-1850 veteran declaration places |
| Native land cessions & reserves | Royce (1899) via [USDA Forest Service Tribal Ceded Lands](https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer); Kappler (1904) via [OSU](https://treaties.okstate.edu/) | 257 treaty cessions (`1784–1840`), pre-1784 colonial lines (`1763–1777`), and 59 mapped reserves ([`R1`](research/R1-treaties.md), [`R4`](research/R4-reservations.md), [`R11`](research/R11-pre1784-lines.md)) |
| 1840 county population | Forstall (1996), *Population of States and Counties of the United States: 1790 to 1990* ([archived Part III](https://web.archive.org/web/2013/http://www.census.gov/population/www/censusdata/Population_PartIII.txt)) | 1840 people per square mile across 1,276 matched historical counties ([`R12`](research/R12-county-population.md)) |

Active pipeline scripts and notebooks are documented in [`rx-pipeline/README.md`](rx-pipeline/README.md) and export directly into [`web/data/`](web/data/README.md).

## Process log (Prototypes)

### Sketches
Early exploratory sketches used to test questions across the pension files and newspaper corpus. Code lives in [`prototypes/sketches/code/`](prototypes/sketches/code/).

| How reprinted news spread | Veterans vs. land for sale | Weather in print vs. memory |
|---|---|---|
| ![Reprints](prototypes/sketches/01a-reprints-overview%20copy.png) | ![Migration and land](prototypes/sketches/02-migration-all-layers-min200.png) | ![Weather](prototypes/sketches/03weather-overview.png) |

### v1 web viz
First deck.gl prototype (commit `aaa1b12`): flat map, six stacked layers, Pension Act cohort filter, and decade slider.

| 1790, flat | 1840, flat | 1840, exploded |
|---|---|---|
| ![v1 1790](prototypes/v1/v1-1790-flat.png) | ![v1 1840](prototypes/v1/v1-1840-flat.png) | ![v1 1840 exploded](prototypes/v1/v1-1840-exploded.png) |

### v2 web viz
Exploded isometric stack prototype (commit tag `v2-exploded`, commit `826d1dd`): numbered planes, state-level flows colored by origin state, pre-1784 treaty zone, settlements, and decade timeline with Pension Act markers.

| 1790, exploded | 1840, exploded | 1840, collapsed |
|---|---|---|
| ![v2 1790](prototypes/v2/v2-1790-exploded.png) | ![v2 1840](prototypes/v2/v2-1840-exploded.png) | ![v2 1840 collapsed](prototypes/v2/v2-1840-collapsed.png) |

## AI use

Orchestration workflow, agent roles, and model approvals are documented in [`AI-USE.md`](AI-USE.md).  
Decisions: [`ai-log/DECISIONS.md`](ai-log/DECISIONS.md) · Prompts and agent briefs: [`ai-log/PROMPTS.md`](ai-log/PROMPTS.md) · Task specs: [`ai-log/agent-tasks/`](ai-log/agent-tasks/) · Decision map: [`diagram/decisions.mmd`](diagram/decisions.mmd)

## Structure

```text
web/                  deck.gl web application (src/, public data/ in context, veterans, ads, story)
rx-pipeline/          DuckDB extraction, gazetteer, context, and export notebooks/scripts (with archive/)
docs/                 project plan, codebook, data notes, schema diagrams, and story script
research/             primary-source research logs and override/treaty CSVs
prototypes/           process log: sketches/, v1/, v2/, and final/ screenshots & video
ai-log/               DECISIONS.md, PROMPTS.md, and agent-tasks/ specs (raw/ git-ignored)
diagram/              decision input/output diagram
archive/              superseded v2-exploded pipeline artifacts
.github/              GitHub Pages deployment workflow
.claude/              agent definitions and project config
data/                 local raw/interim/processed parquet cache (git-ignored)
```
