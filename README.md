# Ishuuu’s Universe · Director’s Cut 2027

A static GitHub Pages site. Open index.html in a modern browser or run a static server in this directory. There is no build, dependency install or external runtime service. The original site is preserved at c45c3f8 on main. All the original photos and kitty.gif remain in place.

## Editing the gift

- Edit config.js to change the birth year, month, day, first countdown year and optional 24-hour birth time. A null time uses approximate midnight in India. Birthday celebrations always run midnight to midnight IST. The calendar calculations in time.js target April 3. Run `node time.test.cjs` to check boundaries.
- The portrait, birthdayPhoto and numeric surprises refer to the number inside `photo (2).jpeg`, for example. Use the exact existing filenames or add local files and use a relative path string. Keep the originals. The ₹20 sequence, rotating daily notes, letter, portrait selection and photo sky live in cinema.js. The photo sky orders all 76 files in four reels of 19. The envelope opens #post. Date-specific notes override the 31-note rotation at midnight in India.
- Edit birthdayWish, surprises, postcards and flowers in config.js. Chapter titles and short scene copy are in script.js. The opening and navigation are in index.html. The new scene styles are in cinema.css.
- Optional birthday recording: place an authorized MP3 in the site folder and set voice in config.js to its filename. It adds a separate player to the birthday keepsake. Anyone can access files in a public repository, even outside the birthday. Never commit a private recording.
- The palette and typography live at the top of style.css. The painted scenes in art/ are original generated illustrations. Keep both lake.webp and mobile.webp for the opening. Cormorant Garamond is bundled under art/OFL.txt.
- atmosphere.js creates filtered wind, rain-like noise, swells and brief chimes using Web Audio. Sound begins muted. cinema.js mixes the original Sound instrumental art/firstlight.mp3 through the volume control. The two silent video loops art/moon.mp4 and art/flight.mp4 stop when hidden or reduced motion is enabled.
- The atlas and arrow keys switch chapters. Direct links include #time, #birthday, #station, #room, #sky, #garden and #coast. Tap the crescent at moonrise. Open #origin to replay the ₹20 story or #cinema to browse the four reels. Swipe an enlarged photo or use the arrow keys.

Only intro status, volume and the last 24 flower positions and colours persist locally. The lantern never reads its text for processing. It clears the input on release or page exit. There are no trackers.

## Release

Review the branch before merging. The existing site is served from the repository path. All new URLs are relative. No deployment workflow is added. Verify the Pages source in GitHub settings before publishing. A draft pull request does not replace the existing Pages site.
