# Scott / Stezi

Personal portfolio for Scott Ho-Dente. Static HTML, CSS and JavaScript, with no build step.

## Preview

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000.

## Tests

Requires a current Node.js version.

```sh
node --test tests/*.test.mjs
```

## Files

- `dist/`: website pages, scripts, styles, artwork, fonts and downloadable CV.
- `tests/`: tests for the interactive examples, banner, theme and arcade.

Hosting is managed separately. This repository contains no automatic public deployment workflow.
