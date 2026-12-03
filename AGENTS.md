# MyWebpage — Agent Instructions

Personal portfolio and Pokédex tracker built with **Jekyll + Markdown**, hosted natively on GitHub Pages at `https://andreasaar.github.io/MyWebpage/`.

## Before Making Changes

- Read [docs/CODEMAP.md](docs/CODEMAP.md) first to locate layouts, styles, project pages, and Pokédex data.
- Keep the overall aesthetic **crisp, clean, and modern** (light/dark theme via CSS variables in `assets/css/style.css`).

## Key Conventions

- **Adding a project subpage:** Drop a `.md` file into `_projects/` with YAML frontmatter (`title`, `category`, `status`, `order`, `date`, `summary`, `tags`, optional `repo` / `demo` / `article`). For private projects, set `status: Private` and omit `repo`.
- **Unfinished drafts / old pages:** Put in `old_stubs/` (excluded from Jekyll builds in `_config.yml`). Do not surface empty/unfinished pages in site navigation.
- **Personal Pokédex (`_data/pokedex.yml`):**
  - Categories: `project`, `book`, `certification`.
  - Use `locked: true` for in-progress goals (renders as a CSS silhouette and stays excluded from the "Total Caught" count). Remove `locked: true` to unlock in full color.
- **GitHub Pages `baseurl`:** Always use Jekyll's `| relative_url` filter in templates (or `/MyWebpage/...` in Markdown/YAML links) because the site is served under `/MyWebpage`.
- **Keep `docs/CODEMAP.md` updated** whenever you add/move/remove pages, layouts, data files, or assets — and validate YAML frontmatter / `_data/pokedex.yml` before committing.
- **Internal docs:** `AGENTS.md`, `docs/`, `README.md`, and `old_stubs/` are excluded from Jekyll output in `_config.yml`.
