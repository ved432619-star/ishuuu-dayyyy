# Ishuuu’s Universe · 2027

A static GitHub Pages site. Open index.html in a modern browser or run a static server in this directory. There is no build, dependency install or external runtime service. The original site is preserved at c45c3f8 on main. All the original photos and kitty.gif remain in place.

## Editing the gift

- Edit config.js to change the birth year, month, day, first countdown year and optional 24-hour birth time. A null time uses approximate midnight in India. Birthday celebrations always run midnight to midnight IST. The calendar calculations in time.js target April 3. Run `node time.test.cjs` to check boundaries.
- The portrait, birthdayPhoto and numeric surprises refer to the number inside `photo (2).jpeg`, for example. Use the exact existing filenames or add local files and use a relative path string. Keep the originals. The moon photo and ticket inscription live in lake() and station() in script.js.
- Edit birthdayWish, surprises, postcards and flowers in config.js. Chapter titles and short scene copy are in script.js. The opening and navigation are in index.html.
- Optional birthday recording: place an authorized MP3 in the site folder and set voice in config.js to its filename. It adds a separate player to the birthday keepsake. Anyone can access files in a public repository, even outside the birthday. Never commit a private recording.
- The palette and typography live at the top of style.css. The painted scenes in art/ are original generated illustrations. Keep both lake.webp and mobile.webp for the opening. Cormorant Garamond is bundled under art/OFL.txt.
- atmosphere.js creates filtered wind, rain-like noise, swells and brief chimes using Web Audio. It starts muted on each load. Edit air for scene frequencies and levels.
- The atlas and arrow keys switch chapters. Direct links include #time, #birthday, #station, #room, #sky, #garden and #coast. Tap the crescent at moonrise. Return to the ticket office to read the inscription again.

Only intro status, volume and the last 24 flower positions and colours persist locally. The lantern never reads its text for processing. It clears the input on release or page exit. There are no trackers.

## Release

Review the branch before merging. The existing site is served from the repository path. All new URLs are relative. No deployment workflow is added. Verify the Pages source in GitHub settings before publishing. A draft pull request does not replace the existing Pages site.
