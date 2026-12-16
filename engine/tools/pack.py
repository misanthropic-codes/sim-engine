"""Load a story and fill in its characters and backgrounds from the engine library.

A story's cast lists characters by id ("tara") or as {"id": "tara", ...fields to change for this story}.
Each id is looked up in engine/characters/<id>/character.json (art paths relative to that folder). Every room a scene uses is looked up in
engine/backgrounds/<room>/background.json; rooms with no folder use the built-in drawings.
Art paths in the result are absolute, so build.py and validate.py don't care where they came from."""
import json, os

ENGINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORIES, BUILDS = os.path.join(ENGINE, 'stories'), os.path.join(ENGINE, 'builds')
CHARACTERS, BACKGROUNDS = os.path.join(ENGINE, 'characters'), os.path.join(ENGINE, 'backgrounds')


def story_path(name):
    """'pehli_kamaai' or a path to a .json file."""
    return name if name.endswith('.json') else os.path.join(STORIES, name + '.json')


def _abs(files, folder):
    return {k: os.path.join(folder, v) for k, v in files.items()}


def load(name):
    path = story_path(name)
    if not os.path.isfile(path):
        have = ', '.join(sorted(f[:-5] for f in os.listdir(STORIES) if f.endswith('.json')))
        raise SystemExit(f"no story '{name}' (stories: {have})")
    p = json.load(open(path))
    cast = []
    for entry in p['cast']:
        own = {'id': entry} if isinstance(entry, str) else dict(entry)
        lib = os.path.join(CHARACTERS, own['id'], 'character.json')
        if os.path.isfile(lib):
            base = json.load(open(lib))
            for k in ('art', 'art_f'):
                if base.get(k): base[k] = _abs(base[k], os.path.dirname(lib))
        elif isinstance(entry, str):
            raise SystemExit(f"{os.path.basename(path)}: no character '{own['id']}' (expected {lib})")
        else:
            base = {}
        for k in ('art', 'art_f'):  # art written in the story itself is relative to the story
            if own.get(k): own[k] = _abs(own[k], os.path.dirname(os.path.abspath(path)))
        cast.append({**base, **own})
    p['cast'] = cast
    p['room_art'] = {}
    for room in sorted({sc['room'] for sc in p['scenes'].values() if sc.get('room')}):
        lib = os.path.join(BACKGROUNDS, room, 'background.json')
        if os.path.isfile(lib):
            ra = json.load(open(lib))
            if 'image' in ra:
                img = ra['image'] if isinstance(ra['image'], dict) else {'day': ra['image']}
                ra['image'] = _abs(img, os.path.dirname(lib))
            p['room_art'][room] = ra
    return p
