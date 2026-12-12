# Idyll

*Sørlandsidyll* on the surface: white houses, red roofs, gulls over the guest harbour. Underneath: stolen outboards, emptied lobster pots, contraband from Denmark and men who would sell their mothers for a good catch.

A steampunk game of smuggling, seafaring and petty crime, set in an alternate 1889 Kristiansand
and its archipelago. You start as a young nobody, scrape a living from odd jobs, get your hands on a boat,
and from there: fishing, trade, smuggling runs past the customs cutters, or piracy.

Play: open `dist/index.html` in a browser (one self-contained file, no network needed).

## Layout
- `src/NN_*.js`: game code, concatenated in numeric order
  - `01_world` map data, water raster, sea and street pathfinding, forest
  - `02_economy` goods, markets, places, boats, businesses
  - `03_town` townsfolk, traffic, passers-by
  - `04_boats` boats, routines, encounters, the clock
  - `05_draw` rendering
  - `06_ui` panels, ledger, tutorial
  - `07_player` you: jobs, skills, events, study
  - `08_crime` constables, heat, loot, fence, the Lodge
  - `09_stealth` vision cones, sneaking, lockpicking
  - `10_smuggling` night runs, customs cutters
  - `11_audio` synthesised sound
  - `99_main` input, save/load, boot
- `src/shell.html`: page shell and CSS
- `data/world.json`: the game map (built by `tools/`)
- `data/source/kristiansand_map.json`: source map data (from Skjærgård Sailing, Kartverket/OSM based)
- `tools/`: map pipeline: `extract2.py` → `graph.py` → `fixbld.py` → `prune.py`

## Build
```
python3 build.py        # writes dist/index.html
```
Rebuild the map (needs numpy, scipy, Pillow):
```
python3 tools/extract2.py && python3 tools/graph.py && python3 tools/fixbld.py && python3 tools/prune.py
```

See `ROADMAP.md` for what's next.
