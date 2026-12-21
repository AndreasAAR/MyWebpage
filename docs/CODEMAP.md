# MyWebpage — Code Map

> Keep this map updated whenever files, layouts, projects, or data structures are added, moved, or removed.

## Directory Overview

| Path | Responsibility |
|---|---|
| `_config.yml` | Jekyll config (`baseurl: "/MyWebpage"`, `_projects` collection, `exclude` list) |
| `_layouts/default.html` | Shared page chrome: sticky header, nav (`Home`, `Projects`, `Pokédex`), theme toggle, footer |
| `_layouts/project.html` | Project subpage template: back link, category/status pills, tags, GitHub/Demo/Article buttons, optional full-width `embed_url` iframe showcase, Markdown prose |
| `_projects/` | Live portfolio subpages (each `.md` auto-builds to `/MyWebpage/projects/<name>/`) |
| `_data/pokedex.yml` | YAML data source for `/pokedex/` (supports `locked: true` silhouette goals, `faded: true` opacity in-progress cards, and optional `sprite_id` for regional variants) |
| `assets/css/style.css` | Main light/dark stylesheet, cards, prose, Pokédex grid & silhouette filters |
| `assets/js/main.js` | Theme toggle (`localStorage`) and Pokédex category filter buttons |
| `assets/js/pagecast-playground.js` | 100% client-side PageCast Live Playground (PDF/EPUB cleaner + Kokoro-82M WebAssembly TTS) |
| `old_stubs/` | Excluded draft/legacy pages (`Bioinformatics.html`, `bioinformatics.md`, `pharma-data.md`) |
| `audio/`, `images/`, `index.css`, `Laylas Advent Calendar.html` | Preserved legacy holiday page (not linked in main navigation) |

## Entry Points & Pages

- `index.html` — Home page (hero, auto-sorted `_projects/` cards, caught Pokédex count)
- `projects.html` — `/projects/` index listing all live `_projects/*.md`
- `pokedex.html` — `/pokedex/` stats bar, category filters, caught cards, `is-locked` silhouette cards, `is-faded` (`faded: true`) opacity in-progress cards, and optional `sprite_id` regional variants

## Live Project Subpages (`_projects/`)

- `_projects/advent-of-code.md` — Advent of Code (`Active`, links to `AndreasAAR-AdventOfCode` + Raichu goal)
- `_projects/pagecast.md` — PageCast EPUB & PDF to Audiobook Pipeline (`Active`, links to `PageCast` + embedded public-domain MP3 demo at `assets/audio/pagecast-time-machine-demo.mp3`)
- `_projects/cross-marketplace-sync.md` — Cross-Marketplace Listing Sync & Pricing Engine (`Private` architecture case study, no repo link)
- `_projects/studyhub.md` — StudyHub Mobile-First Study & Workout PWA (`Private` case study, linked from Psyduck #054 in Pokédex)
- `_projects/traffic-accident-predictor.md` — Swedish Regional Traffic Incident Predictor (`Work in Progress`, embeds live GitHub Pages map via `?embed=1`, linked from Alolan Sandshrew #027 in Pokédex)

## Validation

Validate `_config.yml`, `_data/pokedex.yml`, and `_projects/*.md` frontmatter with PyYAML before committing:
```powershell
python -c "import yaml, pathlib; yaml.safe_load(pathlib.Path('_config.yml').read_text()); yaml.safe_load(pathlib.Path('_data/pokedex.yml').read_text()); print('OK')"
```
