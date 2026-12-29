# Adding a city or a monster

## The three rules

These come before everything else. If one is broken, fix it before showing the work to anyone.

### 1. Nothing looks like a basic shape
No plain boxes, cones or cylinders standing in for real things, and no shape with just one flat colour. Before you build an object, write down two or three features you would notice on the real one, then build those. A box is fine only when the real thing is a box, and even then it needs seams, doors or grain.

### 2. Nothing passes through anything else
Bodies, arms, tails, debris, vehicles and picture panels must not sink into buildings, the ground or each other. Nothing floats either. **A giant standing inside a building is the most common mistake in this game**, so check it every time:

- **Start positions.** Put `hero`, `kai`, `street` and `crowd` in `src/story.js` on open ground such as a plaza or a wide road. Leave more room than the body radius (`r` in `KINDS`).
- **Walking.** `move()` in `src/game.js` handles the body: buildings under 30 m collapse on contact, buildings under 70 m hold briefly and then fall, and taller ones push the body out. Send all ground movement through it. Do not set `x` and `z` directly.
- **Arms, tail, head and weapon.** `touch()` checks every bone. A building under 52 m collapses, and a taller one takes damage and pushes the body out. A weapon has no bones, so give it points of its own, as `blade()` does for the sword of Nox.
- **Scripted scenes.** `touch()` also runs during entrances and cutscenes, but not during the flight between districts, nor above 60 m unless the body was thrown. Clear the spot with `DS.blast()` first, as `enterKaiju()` in `src/main.js` does, or choose an empty one.
- **Traffic and trains.** Lanes that cross a building are left unused, people walk around walls, and stations on the tracks get a tunnel mouth or a platform roof. Look at the stations of a new city closely.
- **Measure it.** Run `npm run test:clip`. In Akeboshi the hero, Garmus and cars are at 0%, trains, people and Shiorag stay under 1%, and Nox is around 1% because of the sword.
- **Two giants.** `separate()` keeps them apart using `r`. Set `r` to the real width of the body.
- **Look at it.** Take pictures at the start, while pressed against a tall building, during every attack at full reach, at the landing and at the defeat. A script reporting zero problems is not enough.

### 3. The screen survives every size and language
Text must not leave its box and buttons must not cover each other on phone or PC, in landscape, in all four languages. Portrait shows a "turn your device" screen. Let boxes grow with their text, and try the longest language first. Shorten the sentence before you shrink the letters. Check with `npm run test:ui`.

## A new city

1. **Area.** In `tools/fetch_overture.py` set `B` (west, south, east, north) and `REL`. Overture removes old releases, so use a current one. Then, inside `tools/`:
   ```sh
   python fetch_overture.py building theme=buildings/type=building id,geometry,height,num_floors,subtype,class,names,roof_shape,sources
   python fetch_overture.py part     theme=buildings/type=building_part id,geometry,height,min_height,num_floors,building_id
   python fetch_overture.py segment  theme=transportation/type=segment id,geometry,subtype,class,subclass,names,width_rules,level_rules,road_flags,rail_flags
   python fetch_overture.py landuse  theme=base/type=land_use id,geometry,subtype,class,names
   python fetch_overture.py land     theme=base/type=land id,geometry,subtype,class
   python fetch_overture.py water    theme=base/type=water id,geometry,subtype,class,names
   ```
   Keep the area near 7.8 km by 5.8 km. The game's grid is that size.
2. **City.** In `tools/build_city.py` set the centre `LON, LAT`, the metre scale `KX, KZ` for that latitude, the district centres `C` and their size and busyness `CR`, and the landmarks `LM`. Run it. Metre positions of the districts are written to `data/places.json`.
3. **Story.** Add an act to `src/story.js` with place, time of day, positions and lines. Looks for each time of day are in `src/env.js`. `campaign()` in `src/main.js` expects three acts, so change its counts if you add more.
4. **Words.** Add every new Korean sentence to `src/i18n.js` with its three translations, then run `npm run build:assets`.
5. **Credit.** Check the `sources` column of your building data and update `CREDITS.md`. Sources differ by country.

## A new monster

1. **Body.** Write a function in `tools/sculpt_kaiju.py` next to `garmus`. Run it, then `pack_char.py`. The preview picture goes to `/tmp/<name>.jpg` (this path assumes macOS or Linux).
2. **Load it.** Import the new `.bin` in `src/main.js` and pass it to `initGame`.
3. **Behaviour.** Add an entry to `KINDS` in `src/game.js`: height `h`, radius `r`, health, speed and attacks. Some effects are chosen by monster name, so search for `'nox'` to see where.
4. **Moves.** To use new human motion, put the BVH file in `mocap/` and add a line in `tools/pack_clips.py`. `python strip.py out.jpg 14_02:5:7` draws a filmstrip to help you find the right moment.
5. **Story and words.** As for a city.

Please make original characters. Do not copy existing heroes, monsters, actors or shop brands.

## Before you send a pull request

- [ ] Rule 1: close-up pictures of every new object
- [ ] Rule 2: `npm run test:clip` output, and pictures of the moments listed above, with nothing inside a building
- [ ] Rule 3: `npm run test:ui` output for each language you touched
- [ ] `npm run test:full` reaches the ending
- [ ] Credits updated
