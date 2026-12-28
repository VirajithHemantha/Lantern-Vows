# Lantern Vows

*The Midnight Lantern Journey: Two Hearts, One Light, One Forever.* An interactive wedding invitation (React, Vite, GSAP).

- `npm run dev` opens it on http://localhost:3000. RSVP replies made there are saved to `rsvp-local.json`.
- **Details** (names, date, venue, events): `src/lib/wedding.ts`
- **Photographs**: `groom`, `bride` and `gallery-1` … `gallery-7` in `public/media` are made from the originals in `public/pre`. Running `scripts/build_assets.py` recreates them, so do not run it after replacing any by hand.
- **RSVP storage**: follow the steps at the top of `google-apps-script/Code.gs`, then set `VITE_RSVP_ENDPOINT`.
- **Personal links**: `/admin` creates a link per guest that shows their name on the card.
- **Opening film, heart lantern, sky and lake**: `scripts/build_sky_assets.py` rebuilds them from `public/new`.
- `_garden-version/` holds the first, garden-based design. `_concert-archive/` holds the previous site from this folder.
- **Music**: `public/media/song.m4a` is “Stay (for this Moment)” by unreal_dm feat. Snowflake (https://ccmixter.org/files/unreal_dm/30909), CC BY 3.0, trimmed and made quieter. To use another song, replace the file and `songCredit` in `src/lib/wedding.ts`.
- The original artwork and the older designs named above are kept on the owner's computer, not in this repository. The asset scripts need the artwork; the site does not.
