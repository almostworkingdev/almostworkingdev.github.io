# Scott / Stezi

Personal portfolio for Scott Ho-Dente. Static HTML, CSS and JavaScript, with no build step.

## Preview

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Tests

Requires a current Node.js version.

```sh
node --test tests/*.test.mjs
```

## Files

- Repository root: website pages, scripts, styles, artwork (`assets/`), fonts and downloadable CV.
- `tests/`: tests for the interactive examples, banner, theme and arcade.

The site is served from the repository root on GitHub Pages. Pushes to `main` redeploy it.
