# AlphaPE sim engine (demo)

Built and tested in a Claude session, December 2026. Not production code yet; see the engine doc
("AlphaPE Sim Engine: how it works and how we integrate it") for the developer guide.

One story JSON in, one playable sim (a single HTML file) out. Characters and backgrounds live in a shared
library, so any story can use them by name.

```
engine/
  characters/<id>/        character.json (+ art files)     who people are and how they look
  backgrounds/<room>/     background.json (+ image files)  custom rooms; built-in rooms need no folder
  stories/<name>.json     the story: scenes, choices, money, endings
  builds/<name>.html      generated sims, one per story (don't edit; rebuild)
  core/                   the game itself: runtime.js, emotion.js, world/ (side-scroll UI and art)
  tools/                  build.py, validate.py, score.py, pack.py (loads a story + its library)
  tests/                  Playwright playthroughs of builds/pehli_kamaai.html
archive/                  older variants, kept but not part of the engine: Ghar Wapsi (side-scroll,
                          chibi), the top-down world and its story copy, their tests
```

## Everyday commands (from the repo root)

```bash
python3 engine/tools/validate.py                 # check every story (or: validate.py pehli_kamaai)
python3 engine/tools/build.py                    # build every story into engine/builds/
python3 engine/tools/build.py laptop_refund      # build one
python3 engine/tools/score.py engine/stories/pehli_kamaai.json run.json   # score an exported run
```

## Add a story

Create `engine/stories/<name>.json` (copy an existing one to start). Its `cast` lists characters by id:

```json
"cast": ["you", "tara", {"id": "dev", "bio": "In this story, Dev is your manager."}]
```

A plain id uses the character as the library defines it; an object changes fields for this story only.
`you` is the player (the look comes from the avatar choice unless the player has `art`).

## Add a character

Make a folder `engine/characters/<id>/` with a `character.json`. Either draw them from colours (`look`), or use your own art (`art`):

```json
{"speaker": "RAVI", "name": "Ravi", "color": "#3a6ea5", "bio": "Classmate. Always between jobs.",
 "poke": "Bro, one chai?",
 "art": {"neutral": "neutral.svg", "happy": "happy.svg", "worried": "worried.svg",
         "surprised": "surprised.svg", "annoyed": "annoyed.svg"}}
```

- Art: SVG or PNG in the character's own folder, frame 240 × 612, feet at the bottom. `neutral` is required; a missing
  feeling shows `neutral`. The player can add `art_f` for the female avatar.
- `look` instead of `art`: see `engine/characters/tara/character.json`. Hair styles: long, bun, spiky, swoop,
  bob, pigtails, curly.
- `"remote": true`: only ever on the phone (like Mom). `speaker` is the name used in scene lines.

## Add a background

Make `engine/backgrounds/<room>/background.json`, then set `"room": "<room>"` on a scene. Using a built-in
name (bedroom, kitchen, living, rooftop, balcony, street, cafe, shop, home) replaces that room's drawing.

```json
{"image": {"day": "day.png", "eve": "eve.png", "night": "night.png"},
 "objects": {"laptop": [40, 60]},
 "spots": {"Notice board": [20, 40]}}
```

- Images: 1600 × 900, cropped to fit the screen, so keep key things near the middle. `"image": "room.png"`
  (one picture for all times of day) works too.
- `objects`: where decisions happen, `[x%, y%]` of the image; a scene uses one with
  `"gate": {"type": "object", "object": "laptop"}`.
- `spots`: tappable things. Their words are per story, in the story's `rooms.<room>`; a spot without words is hidden.

Images are baked into the built HTML, so a build is one file you can send or host anywhere.

## Notes

- `core/world/` files were run through a code formatter; `build.py` patches them by matching code while
  ignoring whitespace, so formatting again is safe. If a patch stops fitting, the build stops and names it.
- Tests: `pip install playwright`, then `python3 engine/tests/paths_pack.py careful` (also `risky`, `middle`).
