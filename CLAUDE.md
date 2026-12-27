# Our Little Island

- `main` is the live website (GitHub Pages). Merging a pull request puts it on the players' phones about a minute later.
- Before merging, the "Every button works" check on the pull request must be green. If it cannot run, run `cd tests && npm install && node static.js && node buttons.js && node world.js` yourself. Do not merge over a failure.
- Test a new or changed button by tapping the real button in a browser, never only by calling the function behind it.
- A new window or place needs a line in `tests/screens.js` or `tests/world.js`. See `tests/README.md`.
