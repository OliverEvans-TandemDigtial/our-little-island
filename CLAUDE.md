# Our Little Island

- `main` is the live website (GitHub Pages). Merging a pull request puts it on the players' phones about a minute later.
- Before merging, only the "code" check has to pass (about 15 seconds). Do not run or wait for the full button check on an update: it runs by itself every night ("Nightly button check").
- When you start work on the game, look at the latest nightly run: `gh api "repos/{owner}/{repo}/actions/workflows/nightly.yml/runs?per_page=1"`. If it failed, find out why, fix it and say so.
- Test a new or changed button by tapping the real button in a browser, never only by calling the function behind it. One tap on that button is enough. Leave the rest of the game to the nightly check.
- A new window or place needs a line in `tests/screens.js` or `tests/world.js`. See `tests/README.md`.
