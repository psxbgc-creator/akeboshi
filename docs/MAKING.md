# How Akeboshi was made

A person set the direction and played every version. Claude wrote the code, looked at screenshots of the result and fixed what was wrong. The first playable version and several rounds of changes were made on 29 December 2026.

## From map to game

| Step | Tool | Output |
|---|---|---|
| 1. Download the area | `tools/fetch_overture.py` | `data/*.parquet` |
| 2. Turn it into a city | `tools/build_city.py` | `src/assets/city.bin` (1.4 MB) |
| 3. Sculpt the bodies | `tools/sculpt_hero.py`, `tools/sculpt_kaiju.py` | `data/*.npz` |
| 4. Reduce, add bones and colours | `tools/pack_char.py` | `src/assets/<name>.bin` |
| 5. Cut human motion into moves | `tools/pack_clips.py` | `src/assets/clips.bin` |
| 6. Draw shop signs | `tools/signs.py` | `src/assets/signs.webp` |
| 7. Keep only the letters in use | `tools/fonts.py` | `src/assets/fonts.js` |
| 8. Shrink the portraits | `tools/faces.py` | `src/assets/faces.js` |
| 9. Pack one file | `build.mjs` | `dist/index.html` |

All outputs are already in the repository, so you only need these steps when you change something. They need Python 3 and `pip install -r tools/requirements.txt`. Run steps 1 to 6 from inside `tools/`. Steps 7 and 8 run with `npm run build:assets`.

```sh
cd tools
python build_city.py
python sculpt_hero.py .005         && python pack_char.py hero 84000
python sculpt_kaiju.py garmus .0062  && python pack_char.py garmus 60000
python sculpt_kaiju.py shiorag .0062 && python pack_char.py shiorag 60000
python sculpt_kaiju.py nox .006      && python pack_char.py nox 60000
python pack_clips.py
python signs.py
```

With the library versions in `tools/requirements.txt`, these commands reproduced the shipped files exactly, apart from the timestamp gzip adds.

## Ideas worth borrowing

- **City.** Open map data often has no building height. `build_city.py` estimates the missing ones from nearby known heights, footprint size, distance to main roads and how central the district is. Walls, windows and signs are drawn by shader, so no photos of real buildings are used.
- **Bodies.** The hero and monsters are sculpted as distance fields (`tools/sdf.py`), turned into a mesh, then reduced. Changing a number changes the body.
- **Portraits.** The pictures of Mio, Kuze and Nox were generated with an OpenAI image tool from written prompts. They show no real person. The originals are in `portraits/`.
- **Motion.** Punches, kicks and walks are real human recordings. Flying, beams and throws are poses written in `src/poses.js`.
- **Destruction** (`src/destroy.js`). A hit opens a hole. When a building runs out of strength it either drops floor by floor or snaps and topples.
- **Camera.** It looks down from far away and never turns, which keeps the giants readable and the city large.
- **Languages** (`src/i18n.js`). The Korean sentence is the key, with the other three languages beside it.

## Checking

The scripts in `test/` open the built game in a headless browser (`npx playwright install chromium` first).

| Command | What it checks |
|---|---|
| `npm run test:ui` | nine screens for text that overlaps, overflows or is cut off |
| `node test/ui.mjs 780 360 "touch&lang=ja" ja` | the same in one language (`ko`, `en`, `ja`, `zh`) |
| `npm run test:full` | the autopilot plays to the ending on easy |
| `npm run test:clip` | plays to the ending and measures how often bodies, vehicles, trains and people are inside a standing building |
| `npm run test:fly` | how long each frame takes to compute during the flight |
| `npm run test:real` | starts, pauses and resumes with all network access blocked |

`test:ui` compares text boxes, so it can report the empty margins of large letters, or the corners of the round Attack and Guard buttons, as an overlap. Open the screenshot in `/tmp` before you change anything.

## Known limits

- Automated tests ran without a graphics card, so frame rate on real devices was not measured there.
- Difficulty was tuned with an autopilot.
- Japanese, English and Chinese text has not been reviewed by native speakers. Corrections are welcome.
