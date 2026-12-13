# AFPD League website: Season 20

A plain HTML, CSS and JavaScript site. No build step and nothing to install.
Data is current through **Gameweek 4** of Season 20 (24 of 30 matches played).

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `style.css` | The Figma design (1920px layout, 1080px content column, Montserrat) |
| `app.js` | Pages, standings, Ballon d'Or points and admin tools |
| `data.js` | **Your league data**: players, matches, fixtures, news, Hall of Fame, rules |
| `assets/fonts/` | Montserrat (from your font package, converted to WOFF2) |
| `assets/img/` | Page backgrounds (desktop and `-m` phone versions), header art, logo, icons |
| `manifest.webmanifest` | Lets phones add the site to the home screen with the AFPD icon |

## Run it on your computer

1. Unzip the folder.
2. Double-click `index.html`. It opens in your browser (Chrome or Edge recommended).

You can also open the folder in VS Code and use the **Live Server** extension.

## Update results after each match (admin)

1. Open the site with `#admin` at the end of the address, for example `index.html#admin`.
2. **Admin tab, Generate Fixture:** choose the gameweek and fixture set (A, B or C), then press **Generate**. The six fixtures appear on Home under **Next Fixture**, each with a **Score** button.
3. **Record Match:** choose both teams, set the score, tick the players who played, then press **Add Goal** for each goal and pick the scorer and assist. Press **Save Match**.
   - Every ticked player gets +1 match played (2 points).
   - If a team concedes 0, its ticked goalkeeper gets 6 clean-sheet points, defenders 2 and midfielders 1.
   - Goals add 5 points and assists 3 points.
4. Your changes are saved **in your browser only**. To make them public: Admin tab, **Download data.js**, replace the `data.js` in your project folder with it, then deploy (below).
5. **Discard Local Changes** clears the browser copy and reloads `data.js`.

The `#admin` page has no password. A visitor who opens it can only change their own browser's copy, never the public site. The public site changes only when you upload a new `data.js`.

## Put it online (free)

- **Netlify Drop:** go to app.netlify.com/drop and drag the whole folder in.
- **GitHub Pages:** upload the files to a repository, then Settings → Pages → deploy from the main branch.
- To update later, replace `data.js` and deploy again.

## Edit data by hand

`data.js` is plain text, one row per line:

- Player: `["bk","Name","D",goals,assists,cleanSheetPoints,matchesPlayed]` (teams: `ff`, `vc`, `bk`, `wc`; positions: `GK`, `D`, `M`, `F`)
- Match: `[gameweek,"home","away",homeGoals,awayGoals]`

Ballon d'Or points = goals × 5 + assists × 3 + clean-sheet points + matches × 2.
Team points = win 3, draw 1, loss 0. Ties are split by goal difference, then goals scored.

## Starting a new season

Change `season`, replace `players` (reset goals, assists, clean sheets and matches to 0), empty `matches` and `fx`, and add the finished season to `hof`.

## Notes on the Season 20 data

- Data was transcribed from "Points Table and Match Results" and "Player Rankings after Gameweek 4". Every player's total and the team table (Black Knights 34, Fireflies 25, Coyotes 8) were re-checked against the sheets.
- Clean-sheet points are stored exactly as the sheet shows them, even where a player's listed position differs from the clean-sheet type they earned.
- Gameweek 5 fixtures are not generated yet. Home shows "Gameweek 5 · TBA" until an admin generates them.
- Hall of Fame has only Season 14, taken from your earlier sample. Add other seasons in `hof` in `data.js`.
- The rules list under **More → League System** comes from `rules` in `data.js`. Edit it there.

## Phones, tablets and desktop

- **Desktop (over 900px):** the 1920px Figma layout, scaled to fit. The content column stays 1080px wide.
- **Tablets (601 to 900px):** one fluid column, full team names, fixed background image.
- **Phones (600px and under):** short team names (Fireflies, Coyotes, Knights), compact tables, stacked admin form, full-width buttons and larger tap targets. The 5 menu tabs always fit on one row, even at 320px.
- **Light on data:** phones load small background images (8 to 29 KB each) instead of the desktop ones. The first load is about 200 KB in total.
- **Add to home screen:** on Android (Chrome menu) or iPhone (Share button), choose "Add to Home Screen". The icon and name come from `manifest.webmanifest`. This works once the site is hosted online.
- Keyboard focus outlines, a reduced-motion setting and safe-area padding for phones with a notch are included.

## Design notes

- Fonts are loaded from `assets/fonts`, so the site works offline.
- The big page words (A.F.P.D, STATS, TEAMS, MORE, ADMIN) are part of the background images in `assets/img`. To change one, export a new 1920px-wide image as `bg-home.webp` etc. and a 900px-wide copy as `bg-home-m.webp` for phones.
- The header text, including the season number, is live. Only the red patch art is an image (`assets/img/header.webp`).

## Known limits

- No per-admin logins in this version. Live scores, separate admin accounts and a native app need the database backend.
- Not yet built: fines, DNP and attendance tracking, Wild Card eligibility checks, editing or deleting a saved match.
