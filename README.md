# Tiny free games

**Play: https://qwertycode.github.io/games/**

- [Pug Walks Human](https://qwertycode.github.io/games/pug-walks-human/)
- [Wobbly Penguin](https://qwertycode.github.io/games/wobbly-penguin/)
- [Last Car Running](https://qwertycode.github.io/games/last-car-running/)

Plain HTML and JavaScript, no build. Each game is a folder in `public/`, installs to the home screen on its own, runs full screen and works offline.

On iPhone: open the game in Safari, tap Share, then Add to Home Screen. Safari gives full screen only to home screen apps.

## Change

```bash
npm run stamp     # after any change in public/, or phones will keep the old game
npm test
npm run itch      # ZIP files for itch.io in workspace/, upload them there by hand
```

A push to `main` runs the tests and publishes `public/` to GitHub Pages. An installed game downloads an update in the background and shows it on the next launch.

A new game: a folder in `public/` with `index.html` (`data-game` set to the folder name, `../shell.js` at the end), `manifest.webmanifest`, icons and `og.png`, plus a card in `public/index.html`.

`public/shell.js` counts visits with GoatCounter, without cookies, and handles full screen, install and offline.

Includes [three.js](https://threejs.org) (MIT) and the [Baloo 2](https://github.com/EkType/Baloo2) font (SIL OFL 1.1).
