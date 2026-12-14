# DEANSand

The source repository for **[DEANSand](https://dmatcha.github.io/)**, a personal website and collection of browser-based projects, references, and interactive tools.

The site is published as a static website through GitHub Pages. Most pages are built with HTML, CSS, and JavaScript and can be maintained directly in the repository without a frontend build system.

## What's here?

### Project 986 — World Walker

A browser-based companion toolkit for a tabletop role-playing game. The project is accessible from the site's **Project 986** section and includes several tools for use by players and the narrator.

| Tool | Page | Purpose |
| --- | --- | --- |
| Player tracker | [P986/player.html](P986/player.html) | Player-facing character sheet and resource tracker. |
| Narrator / Host tracker | [P986/host.html](P986/host.html) | Game-running interface for tracking encounters, characters, and game state. |
| World Walker | [P986/walker.html](P986/walker.html) | World and game reference interface. |
| Game Guider | [P986/guider.html](P986/guider.html) | Quick gameplay guidance, action suggestions, and card references. |
| Card Gallery | [P986/gallery.html](P986/gallery.html) | Browse the card artwork by category. |

The player and narrator tools include Firebase Realtime Database integration for shared game data. The pages load Firebase's compat SDK from Google's CDN; a working Firebase project and correctly configured database access are required for connected functionality.

### Card assets and data

Project 986's card artwork is stored under `P986/cards/`, organized by card category. The gallery uses category folders and front/back images to display the collection. The repository also contains Python utilities under `P986/tools/` for preparing card data and gallery manifests from the card workbook and exported images.

Relevant utilities:

- `P986/tools/build_card_data.py` — prepares the card text database and gallery manifest from the source workbook and exported artwork.
- `P986/tools/build_card_manifest.py` — creates a gallery manifest and consolidates shared card backs from the legacy numbered image set.

These scripts are maintenance tools; the published website itself is static.

### Other site sections

- **Home / Japanese home:** `index.html` and `jp.html`
- **Project navigation:** `projecty.html`
- **reMEMORY:** `memory/` — a long-form technology and computer reference guide.
- **Dreamer:** `dreamer/` — supporting world, rules, and character/lore pages.

## Running locally

No Node.js installation, package manager, or compilation step is required for the static pages.

1. Clone the repository:
   ```bash
   git clone https://github.com/Dmatcha/Dmatcha.github.io.git
   cd Dmatcha.github.io
   ```
2. Open `index.html` in a browser, or serve the repository through a local HTTP server.

For example, with Python:
```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000/>.

**Use a local HTTP server for pages that fetch files or use browser APIs that are restricted on `file://` URLs.** Some connected features also require network access and Firebase configuration.

## Deployment

The repository is configured as a GitHub Pages site. Changes pushed to the publishing branch are served by GitHub Pages at:

<https://dmatcha.github.io/>

Relative paths are used throughout the site, so keep linked assets and pages in their expected repository locations when moving or renaming files.

## Development notes

- This is a collection of standalone pages rather than a single bundled application.
- HTML files may contain their own page-specific CSS and JavaScript; shared site styling and scripts are kept alongside the pages where applicable.
- Preserve existing asset paths when editing pages, especially the media and Project 986 card directories.
- The repository contains historical/versioned page files. Check the links from the active navigation before assuming an older version is the published entry point.

## License

No explicit open-source license is currently documented in this repository. Unless a license is added, the source and artwork should be treated as all rights reserved; do not assume they may be reused or redistributed.
