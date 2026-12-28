# Illustrated history video engine

The code that drew the visuals for **"Why Did Humanity Leave Home?"**. Every frame is drawn
with code in a headless web browser, then the frames are joined into an MP4 with ffmpeg.
No AI image or video generation is involved.

## What you need

- **Python 3.10+**
- **Playwright** with its Chromium browser:
  ```
  pip install playwright pillow
  playwright install chromium
  ```
- **ffmpeg** (for turning frames into video): https://ffmpeg.org

## Quick start

Run these from this folder.

```bash
# 1. Print the timeline: every scene's start and end time, and the cue times inside it
python3 render.py info

# 2. Render a few still frames (times in seconds) to check a scene
python3 render.py shots out/check 12,45.5,200

# 3. Render every frame (9,913 frames at 30 fps; about 25 minutes on one process)
python3 render.py range frames/all 0 9913

#    ...or split the work across two terminals to go faster:
python3 render.py range frames/all 0 4957
python3 render.py range frames/all 4957 9913

# 4. Join the frames into one high-quality MP4
ffmpeg -framerate 30 -i frames/all/%06d.jpg \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset medium -crf 18 -movflags +faststart -an visuals.mp4

#    ...or make the two smaller clips that line up with the two voiceover files:
./encode_parts.sh
```

The full frame set takes about 5 GB of disk space; delete `frames/` when you're done.

To preview the page interactively, open `index.html` in Chrome and run
`V.render(300)` in the developer console to draw frame 300. Chrome may block the local
fonts when you open the file directly; if so, serve the folder with `python3 -m http.server`
and open `http://localhost:8000`.

## How it's organised

| Path | What it does |
|---|---|
| `index.html` | The page the renderer loads: fonts, data and scripts. |
| `src/core.js` | The engine: parchment and night-sky textures, text, icons, animated ink lines, easing, and the **timeline** that turns narration into scene timings. |
| `src/maps.js` | Draws maps in an old-chart style (Miller projection) from the Natural Earth data. |
| `src/shared.js` | Shared pieces: the maps used by several scenes, migration routes, the campfire, the DNA helix, scrolls and manuscripts. |
| `src/part1.js` | Scenes for voiceover part 1 (hook through the language tree). |
| `src/part2.js` | Scenes for voiceover part 2 (sacred texts, comparison, closing globe). |
| `lib/d3geo.js` | The d3-geo map projection library, bundled. |
| `assets/data.js` | Coastlines, lakes, rivers and city locations (Natural Earth). |
| `assets/icons*.js` | Icon silhouettes (game-icons.net, Phosphor, Fluent Emoji). |
| `assets/fonts/` | Typefaces (all SIL Open Font License). |
| `render.py` | Drives the browser and saves frames or stills. |
| `sheet.py`, `mksheets.py` | Build contact sheets from stills, to review many frames at once. |
| `encode_parts.sh` | Encodes the two part-aligned clips. |
| `thumb/render_thumb.py` | Renders the two thumbnail backgrounds. |

## Changing things

**Timing.** Each scene is declared with `V.scene(id, part, sentences, drawFunction)`. The
`sentences` are the narration lines that scene covers. The engine spreads each voiceover
part's total length (`V.PARTS` in `core.js`, in seconds) across its sentences in proportion
to their length, with extra time for commas, full stops and paragraph breaks. Numbers are
spelled out in these sentences ("three hundred thousand") so they get the time it takes to say them.

- If you re-record the narration, put the new durations in `V.PARTS`.
- Inside a scene, `c[0]`, `c[1]`... are the start times of its sentences, so animations stay
  tied to the words. Nudge a moment by changing an offset such as `c[2] + 0.6`.

**Text and colours.** On-screen text is plain strings in the scene code. The palette is
`V.C` at the top of `core.js`.

**Adding a scene.** Add another `V.scene(...)` in the right place in `part1.js` or
`part2.js`. Scenes crossfade into each other automatically, unless a scene is
marked `{ cut: true }`.

After any change, render a few stills with `render.py shots` to check before rendering the
whole video.

## Credits and licences

- **Map data:** Natural Earth, public domain (`licenses/natural-earth-LICENSE.md`).
- **Icons:** game-icons.net by Lorc, Delapouite & contributors, **CC BY 3.0**. Attribution is
  required wherever the visuals are published; the video's end card already carries it.
  The bundle also includes Phosphor Icons (MIT) and Microsoft Fluent Emoji (MIT).
- **Fonts:** IM Fell English, EB Garamond, Cinzel, Amiri, Frank Ruhl Libre and Uncial Antiqua,
  all SIL Open Font License (`licenses/fonts/`).
- **d3-geo, d3-array, internmap:** ISC licence (`licenses/`).
