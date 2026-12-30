# DEANSand

Source repo for **[DEANSand](https://dmatcha.github.io/)**, personal website and collection of browser-based projects and interactive tools.

The site is published as a static website through GitHub Pages. Most pages are built with HTML, CSS, and JavaScript and can be maintained directly in the repository without a frontend build system. *Future: set up Github repo as fallback, then keep server as main.*

# FUTURESCAPE

### ALPHA
- [x] Implement new iconz.
- [x] Consolidate phrasing.
- [x] Cross reference all spelling, effects, character stories.
- [x] Finish World Map.
- [x] Intro story tutorial.
- [x] Gameplay mat/board.
- [x] Send cards to print shop.
- [x] Receive cards.
- [ ] Run ALPHA test.
- [ ] Feedback forms, what physical cards are favourite/needed.
- [ ] One hundred revisions.
- [ ] Three villians complete.
- [ ] What cards can be strictly digital VS physical.


### BETA
- [ ] Migrate site to server, show icon in corner for github or site version.
- [ ] Migrate from firebase to PocketBase.
- [ ] Hire 3 artists.
- [ ] Revise all cards once.
- [x] Website interactive World Map.
- [ ] Website interactive lorebook.
- [ ] Story up to first arc complete.
- [ ] Gameplay mat/board revision.
- [ ] Send cards to print shop.
- [ ] Receive cards.
- [ ] Run BETA test.
- [ ] What cards can be strictly digital VS physical.


# Details 

### Project 986 [ALPHA]

A browser-based companion toolkit for a tabletop role-playing game I am making. The cards are expensive, so I want to reduce cost to players as much as possible, hence why web tools should be used as much as possible (ideally the entire game can be played physically). The project is accessible from the site's **Project 986** section and includes several tools for use by players and the narrator (AKA 'host').

| Tool | Page | Purpose |
| --- | --- | --- |
| Player Tracker | [P986/player.html](P986/player.html) | Player Character stats sheet and resource tracker. |
| Narrator / Host | [P986/host.html](P986/host.html) | Hosts master game session, interface for encounters, characters, and game state. |
| World Walker | [P986/walker.html](P986/walker.html) | Gameplay supplemental step-by-step turn based page, has additional spicy difficulty curve built in (no longer necessary, disconnected until further notice). |
| Game Guider | [P986/guider.html](P986/guider.html) | UNFINISHED should give icons and explanations, how to play, etc. |
| Card Gallery | [P986/gallery.html](P986/gallery.html) | Browse the cards (AI art are placehodlers! they must be replaced in BETA! all text is mine, with icons from free resources and others granted free use by their makers), now you can browse by category (may remove later). |

The player and narrator tools include Firebase Realtime Database integration for shared game data. The pages load Firebase's compat SDK from Google's CDN; a working Firebase project and correctly configured database access are required for connected functionality. FUTURE: migrate off of firebase and use PocketBase on server or other service.

### Card assets and data

Project 986's card artwork is currently AI (the upper half art portrait). This is for ALPHA only and must be replaced by human art. The icons are free from game-icons, and other icons were granted free use by their makers (link here when I can figure out their best SNS). Ideally, icons will be rebuilt to be simpler and more unified.

ARTWORK PLAN: Ideally I want 3~7 artists hired, each with a unique style and will be in charge of X amount of cards per each category. This way, players may want to collect asethetically similar cards instead of min-max. Additionally, one other artist will be in charge of all the backs of the cards, while another will be in charge of the scene/maps cards. These can come later, as I have a concept artist working on backs already as well as just using free textures/patters available online then throwing a filter over them.

Relevant utilities:

- `P986/tools/build_card_data.py` — prepares the card text database and gallery manifest from the source workbook and exported artwork.
- `P986/tools/build_card_manifest.py` — creates a gallery manifest and consolidates shared card backs from the legacy numbered image set.

These scripts are maintenance tools; the published website itself is static.

### Other site sections

- **Home / Japanese home:** `index.html` and `jp.html`
- **Project navigation:** `projecty.html`
- **reMEMORY:** `memory/` — a long-form technology and computer reference guide. As I get older, I don't want to die and waste all the life spent acquiring useful information about PC stuff.
- **Dreamer:** `dreamer/` — supporting world, rules, and character/lore pages. Ideally there is a random element to it, encouraging readers to come back often for more lore snippets.

## Running locally

Ideally the user can clone and host the entire game locally, offline even. 

For example, with Python:
```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000/>.

**Use a local HTTP server for pages that fetch files or use browser APIs that are restricted on `file://` URLs.** Some connected features also require network access and Firebase configuration, or later your own PocketBase setup. Perhaps an actual application/program would enable running this all offline...

## Deployment

The repo is a GitHub Pages site. Changes pushed often because I have no clue how to properly use Github. Site is served by GitHub Pages at:

<https://dmatcha.github.io/>

Relative paths are used throughout the site, so keep linked assets and pages in their *expected* repository locations when moving or renaming files. The database needs to be improved, I currently just don't know enough and have no time in my job and life to figure out what I need to do to make the type of DB I envision, stemming from my gigantic excel files.

## Development notes

- This is a work in progress, things will change.
- HTML files may contain their own page-specific CSS and JavaScript; this was simplest for me when trying to figure out mobile scaling. Now it is a nightmare.
- Media locations need to be shuffled often.
- Because I am dumb (and need to hire an actual professional) I keep the older test variants as YYYYvN just in case I want to go back and see what it was like before major revisions. In the future, only one or two major revisions will be kept per year.

## License

I'm working on getting the full write up from the makers for what else can be used (definitvely commercial or non-commercial use). My suggestion is look and help edit, find typos and come up with balance or design changes. Don't print the cards unless you're getting a great deal like $1USD per ten cards!!).
