# [sdragonex.github.io](https://sdragonex.github.io/)

[![Deploy Website](https://github.com/SDragonex/sdragonex.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/SDragonex/sdragonex.github.io/actions/workflows/deploy.yml)

Personal website, project showcase, and bilingual (**EN / CS**) technical blog of **Dany Chaker**, built with a custom Node.js static site generator and the [Duckquill](https://duckquill.daudix.one/) Sass design system.

## Stack & Features

- **Custom Node.js SSG (`scripts/build.mjs`):** Compiles Duckquill SCSS, Markdown (`marked` + `highlight.js`), and custom shortcodes (`{% crt() %}`, `{% alert() %}`) into static HTML in `public/`.
- **Bilingual (`EN` / `CS`):** Root routes serve English (`/`), `/cs/` serves Czech, with `hreflang` alternates, localized Atom/RSS feeds, search indexes, and localized `404.html` pages.
- **Generated OG Cards:** Renders 1200×630 CRT-styled OpenGraph PNG cards for sections, blog posts, and project pages using `@resvg/resvg-js`, cached by SVG hash in `.cache/og-cards/`.
- **Search & Discovery:** Client-side Fuse.js search (`search_index.en.json`, `search_index.cs.json`), structured JSON-LD (`@graph`), `sitemap.xml`, `llms.txt`, and `llms-full.txt`.
- **Automated Deployment:** Pushes to `main` trigger `.github/workflows/deploy.yml` (`npm run build` on Node 22) and deploy to GitHub Pages.

## Local Development

Requires **Node.js 22+**.

```bash
npm install
npm run dev
```

This builds the static site into `public/` and starts the local Express server at `http://localhost:3000/`.

On Windows, you can also run:

```powershell
.\serve.ps1
```

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Build static site into `public/` and start local server on port `3000` |
| `npm run build` | Production static build into `public/` (excludes `draft = true` pages) |
| `BUILD_DRAFTS=true npm run build` | Build including pages marked `draft = true` |
| `npm run lint` | Syntax-check `scripts/build.mjs` and `server.js` |

## Repository Structure

```text
.
├── .github/workflows/deploy.yml  # GitHub Pages build & deploy workflow
├── config.toml                   # Site config, navigation, footer, socials
├── i18n/cs.toml                  # Czech UI translations
├── content/
│   ├── _index.md / _index.cs.md  # Homepage (featured projects + latest notes)
│   ├── about/                    # Profile, stack, experience, certs
│   ├── blog/                     # Articles and essays
│   ├── projects/                 # Project write-ups
│   ├── interests/                # "What I'm Into" / "Co mě baví"
│   └── interesting/              # Saved talks, podcasts & links
├── scripts/build.mjs             # Static site generator & OG PNG builder
├── server.js                     # Express static server for local preview
├── static/                       # Site CSS/JS overrides, images, badges, icons
├── themes/duckquill/             # Base Duckquill Sass theme & frontend JS
└── serve.ps1                     # Windows convenience launcher
```

## Adding Content

Every page is maintained as an English (`index.md`) and Czech (`index.cs.md`) Markdown pair:

- **New blog post:** Create `content/blog/<slug>/index.md` and `index.cs.md` with TOML (`+++`) or YAML (`---`) frontmatter (`title`, `description`, `date`, `authors`, optional `updated`, `draft`, `insert_anchor_links = "heading"`).
- **New project page:** Create `content/projects/<slug>/index.md` and `index.cs.md` with `weight` controlling sort order, and place any screenshots under `static/images/projects/`.
