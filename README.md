# MyWebpage

Personal portfolio, project subpages, and Pokédex milestone tracker — built with **Jekyll + Markdown** for native GitHub Pages hosting at `https://andreasaar.github.io/MyWebpage/`.

## Structure

- `_config.yml` — Jekyll configuration and `_projects` collection setup
- `_layouts/` — shared page chrome (`default.html`) and project subpage layout (`project.html`)
- `_projects/` — Markdown subpages for portfolio projects (auto-listed on `/` and `/projects/`)
- `_data/pokedex.yml` — data file driving the `/pokedex/` page
- `assets/css/style.css` & `assets/js/main.js` — crisp light/dark theme + Pokédex category filters
- `old_stubs/` — unfinished or older draft pages (excluded from Jekyll builds)
- `Laylas Advent Calendar.html`, `index.css`, `audio/`, `images/` — kept in the repo (not linked in navigation)

## Adding a New Project Subpage

Create a new Markdown file in `_projects/`, e.g. `_projects/my-new-project.md`:

```markdown
---
title: My New Project
category: Data Engineering
status: Active
order: 4
date: 2026-12-10
summary: One-sentence description shown on the Home and Projects cards.
tags:
  - Python
  - SQL
repo: https://github.com/AndreasAAR/my-new-project
demo: https://optional-live-url.example.com
article: https://medium.com/@optional-writeup
---

## Overview

Write your project notes, architecture, or takeaways here in standard Markdown.
```

Push to `main` and GitHub Pages will automatically build `/MyWebpage/projects/my-new-project/` and add its card to the Home and Projects pages.

## Catching a New Pokémon (`/pokedex/`)

Append an entry to `_data/pokedex.yml`:

```yaml
- id: 133
  pokemon: Eevee
  category: book          # project | book | certification
  title: Designing Data-Intensive Applications
  date: 2026-12-20
  notes: Key takeaways on replication, partitioning, and stream processing.
  url: https://medium.com/@your-article-link
  link_label: Read takeaway
```

The official Pokémon artwork is fetched automatically from PokéAPI sprites using the National Pokédex `id`.
